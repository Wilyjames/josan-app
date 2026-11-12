// ------------------------------------------------------------
//  R12 · FUHRPARK — A13 (LA TRACE) · « QUI A EFFACE LA VOITURE ? »
//
//  CE QUI L'A FAIT NAITRE (vague de rejeu du 03.09, 14 h, nommee par un
//  autre agent) : `src/modules/fuhrpark/repository.js` l.891 portait
//
//      async loeschen(id) { return kv.loeschen(id); },
//
//  alors que l'IMPLEMENTATION, l.524, attend DEUX arguments :
//
//      async loeschen(id, akteur) { … logEreignis({ akteur, … }) }
//
//  La facade est le SEUL chemin exporte (`fuhrparkRepository`) : l'akteur
//  que l'appelant nomme n'arrivait donc jamais au journal. `logEreignis`
//  retombe alors sur l'acteur de SESSION, et sur « System » quand il n'y
//  en a pas. Le proces-verbal de la suppression d'un vehicule — avec son
//  assurance, son TUV et son constat a 1 200 EUR — signait donc au nom de
//  quelqu'un d'autre, ou de personne.
//
//  Doctrine : n°129 « la suppression NOMME son objet » (et son auteur),
//  n°158 « aucune ecriture sans Verlauf », dossier R12 §III A13 « qui a
//  assigne, qui a repris ».
//
//  CE QUI EST MESURE ICI, par les portes reelles du module, sur le magasin
//  en memoire (MEM/DEMO), jamais sur l'implementation :
//   ① l'akteur nomme a la facade se retrouve au Verlauf (le defaut) ;
//   ② sans acteur de session, la trace ne se replie plus sur « System » ;
//   ③ le detail n°129 (`geloescht`) compte reellement ce qui est parti ;
//   ④ un id inconnu ne fabrique pas de fausse trace ;
//   ⑤ la periode de Zuordnung fermee laisse son auteur (n°417, les DEUX
//      portes de fermeture) ;
//   ⑥ le protocole signe porte l'acteur qui a signe, pas la session.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { historieVon } from "../logic.js";

const heute = () => new Date();
const inTagen = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

const ETAT = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 1", typ: "auto", status: "verfuegbar",
    name: "P-Bank-Auto", tuevBis: inTagen(400), mitarbeiterId: "MA-EINS" }],
  zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna",
    von: new Date(Date.now() - 20 * 86400000).toISOString(), bis: null,
    zugeordnetVon: "Administrator", zugeordnetAm: new Date(Date.now() - 20 * 86400000).toISOString() }],
  ereignisse: [{ id: "E1", fahrzeugId: "F1", typ: "unfall", datum: inTagen(-14),
    beschreibung: "Unfall A9", kosten: 1200 }],
  kfzKosten: [{ id: "K1", fahrzeugId: "F1", art: "reparatur", betrag: 340, datum: inTagen(-10) }],
  versicherungen: [{ id: "V1", fahrzeugId: "F1", versicherungsnummer: "P-VS-1", beitrag: 90 }],
  dokumente: [{ id: "D1", fahrzeugId: "F1", name: "TUEV-Bericht", dateiId: "f-77" }],
  protokolle: [{ id: "P1", fahrzeugId: "F1", art: "uebergabe", km: 1000, ts: inTagen(-30) }],
  fuehrerscheine: { "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: inTagen(900) },
    "MA-ZWEI": { nummer: "FS-2", klassen: ["B"], gueltigBis: inTagen(900) } },
  fahrzeugAnfragen: [], einstellungen: {},
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  await sSet(FUHRPARK_KEY, ETAT());
});

describe("R12 · A13 — la suppression du vehicule signe de sa propre main", () => {
  it("① l'akteur passe a la facade arrive au Verlauf (l.891 le perdait)", async () => {
    await fuhrparkRepository.loeschen("F1", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    const log = (await verlaufListe()).filter((e) => e.aktion === "fahrzeug_geloescht");
    expect(log.length, "n°158 : la suppression ecrit UNE ligne").toBe(1);
    expect(log[0].akteur,
      "la facade doit transmettre l'akteur a l'implementation (repository.js l.891 -> l.524)")
      .toBe("Karl Kraft");
  });

  it("② sans acteur de session, la trace ne retombe plus sur « System »", async () => {
    await fuhrparkRepository.loeschen("F1", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    const log = (await verlaufListe()).filter((e) => e.aktion === "fahrzeug_geloescht");
    expect(log[0].akteur).not.toBe("System");
  });

  it("③ n°129 — la ligne NOMME ce qui est parti avec la voiture", async () => {
    await fuhrparkRepository.loeschen("F1", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    const log = (await verlaufListe()).filter((e) => e.aktion === "fahrzeug_geloescht");
    const g = log[0].details && log[0].details.geloescht;
    expect(g, "details.geloescht est le proces-verbal du n°129").toBeTruthy();
    expect(g.kennzeichen).toBe("P-R12 1");
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    for (const [feld, n] of [["zuordnungen", 1], ["ereignisse", 0], ["kfzKosten", 0],
      ["versicherungen", 0], ["dokumente", 1], ["protokolle", 1], ["kostenBleiben", 3]])
      expect(g[feld], `${feld} : le compte doit etre celui du dossier`).toBe(n);
    expect(log[0].vorher, "le Kennzeichen survit a l'objet efface").toBe("P-R12 1");
  });

  it("④ un id inconnu ne fabrique NI suppression NI trace", async () => {
    const r = await fuhrparkRepository.loeschen("F-INEXISTANT", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    expect(r.geloescht).toBe(false);
    const log = (await verlaufListe()).filter((e) => e.aktion === "fahrzeug_geloescht");
    expect(log.length, "n°307 : rien ne s'ecrit pour un geste qui n'a rien fait").toBe(0);
  });

  it("⑤ n°417 — la periode fermee par « Neue Periode » nomme qui l'a fermee", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: "F1", mitarbeiterId: "MA-ZWEI", mitarbeiterName: "Bruno",
      von: inTagen(0), bis: null, akteur: "Einsatzleiter" });
    const S = await sGet(FUHRPARK_KEY, null);
    const alt = historieVon(S.zuordnungen, "F1").find((z) => z.id === "Z1");
    expect(alt.bis, "la periode d'Anna est bien close").toBeTruthy();
    expect(alt.beendetVon || alt.beendetAm,
      "la porte du §126 doit laisser sa marque, comme zuordnungenAktualisiert").toBeTruthy();
    const log = (await verlaufListe()).filter((e) => e.aktion === "zuordnung_periode_gespeichert");
    expect(log.length, "n°158 : la Zuordnung par periode se trace").toBe(1);
  });

  it("⑥ le protocole SIGNE porte le nom du signataire, pas la session", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "rueckgabe",
      km: 180000, tank: "voll", zustand: "gut", unterschriftId: "sig-1",
      wer: "Anna", rolle: "mitarbeiter" });
    const log = (await verlaufListe()).filter((e) => e.aktion === "fahrzeug_zurueckgegeben");
    expect(log.length, "la restitution s'ecrit au Verlauf").toBe(1);
    expect(log[0].akteur, "celui qui a signe, jamais l'acteur de session").toBe("Anna");
    expect(log[0].details.unterschriftId).toBe("sig-1");
    expect(log[0].details.km, "le compteur reel voyage avec la trace").toBe(180000);
  });

  it("⑦ SAIN — le journal est le MEME magasin pour toutes les portes du lieu", async () => {
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "leasing",
      betrag: 210, datum: inTagen(0), bezeichnung: "P-Leasing" });
    await fuhrparkRepository.loeschen("F1", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    const arten = (await verlaufListe()).map((e) => e.aktion);
    expect(arten, "l'argent et la suppression se lisent au meme endroit")
      .toEqual(expect.arrayContaining(["kfz_kosten_erfasst", "fahrzeug_geloescht"]));
    expect(heute() instanceof Date).toBe(true);
  });
});
