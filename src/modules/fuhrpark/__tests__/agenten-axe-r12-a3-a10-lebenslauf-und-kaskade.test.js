// ------------------------------------------------------------
//  R12 · FUHRPARK — A3 (LE CYCLE DE VIE), A10 (ORPHELINS ET CASCADES)
//  ET A7 (LA PANNE).
//
//  A3, mot pour mot du DOSSIER R12 §III : « Un vehicule : entre, assigne,
//  rendu, en panne, supprime (cascade l.236 sans orphelins) ; une
//  Zuordnung : posee, vecue, terminee (l.233). » On joue la vie entiere
//  d'UNE voiture par les portes reelles, dans l'ordre, et on relit l'etat
//  a chaque etape.
//
//  A10 a DEUX moities, et le dossier les nomme toutes les deux :
//   · le vehicule supprime et ses protokolle / dokumente / refs — TENUE
//     depuis n°390, re-jouee ici sur les SEPT collections ;
//   · « le conducteur supprime et sa Zuordnung » — laissee « a instruire »
//     par le tick du 02.09 (INSTRUIT/AGENTEN/R12.md §III.1). Mesuree ce
//     jour : `verwaltung/repository.js:353 mitarbeiterEntfernt` archive
//     Dokumente et Nachweise et ne connait PAS le Fuhrpark. Un homme
//     retire laissait une periode OUVERTE et une voiture bloquee a son
//     nom. L'organe manquant est pose ICI (fuhrpark.mitarbeiterEntfernt) ;
//     son CABLAGE au point d'appel (src/legacy/App.jsx l.9527) est hors de
//     ce Revier et part en `offen`.
//
//  A7 : le cycle de la panne — le MA documente, le Fuhrpark estime, la
//  facture part a la Leitung — et ce qu'une panne interrompue laisse.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { historieVon, mitarbeiterFuerFahrzeugAm, PANNE_STATUS } from "../logic.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";   // BA-05 : la fenêtre de minuit

const tag = (t) => berlinTagPlus(berlinTag(new Date()), t);   // BA-05 : jour BERLINOIS, comme le dépôt (rouge chaque nuit 23–24 Z en UTC)

const basis = () => ({
  fahrzeuge: [], zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
  dokumente: [], protokolle: [], fahrzeugAnfragen: [], einstellungen: {},
  fuehrerscheine: { "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) } },
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("R12 · A3 — la vie entiere d'une voiture, etape par etape", () => {
  it("① entre · assignee · rendue · en panne · supprimee — sans un trou", async () => {
    // ENTRE
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 3",
      name: "P-Bank-Auto", typ: "auto", status: "verfuegbar", tuevBis: tag(300) });
    expect(f.mitarbeiterId, "une voiture neuve n'est a personne").toBeNull();

    // ASSIGNEE
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    let S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId).toBe("MA-EINS");
    expect(historieVon(S.zuordnungen, f.id)[0].bis, "la periode est OUVERTE").toBeNull();

    // PRISE puis RENDUE (les deux protocoles signes)
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", art: "uebernahme", km: 1000, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s1", wer: "Anna" });
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", art: "rueckgabe", km: 1400, tank: "1/2", zustand: "gut",
      unterschriftId: "s2", wer: "Anna" });
    S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId, "rendue : la voiture est libre").toBeNull();
    expect(historieVon(S.zuordnungen, f.id).every((z) => z.bis),
      "l.233 — aucune periode ne reste ouverte apres la Rueckgabe").toBe(true);

    // EN PANNE
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", beschreibung: "P-Getriebeschaden" });
    expect(p.panneStatus).toBe("gemeldet");
    expect(PANNE_STATUS[0]).toBe("gemeldet");

    // SUPPRIMEE
    const r = await fuhrparkRepository.loeschen(f.id, "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    expect(r.geloescht.fahrzeuge).toBe(1);
    S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge).toEqual([]);
    expect(S.protokolle, "les deux protocoles partent avec elle").toEqual([]);
    expect(S.ereignisse, "la panne aussi").toEqual([]);
  });

  it("② une Zuordnung TERMINEE ne rend plus personne conducteur (l.233)", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 4", typ: "auto" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    let S = await sGet(FUHRPARK_KEY, null);
    const z = historieVon(S.zuordnungen, f.id)[0];
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, bis: tag(0) });
    S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId, "le conducteur courant tombe").toBeNull();
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, f.id, tag(1)),
      "le lendemain, plus personne").toBeNull();
  });
});

describe("R12 · A10 — la cascade, ses deux moities", () => {
  it("③ le vehicule supprime n'abandonne AUCUNE des sept collections (n°390)", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(),
      fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 5", typ: "auto", status: "verfuegbar" },
        { id: "F2", kennzeichen: "P-R12 6", typ: "auto", status: "verfuegbar" }],
      zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-EINS", von: tag(-5) },
        { id: "Z2", fahrzeugId: "F2", mitarbeiterId: "MA-EINS", von: tag(-5) }],
      ereignisse: [{ id: "E1", fahrzeugId: "F1", typ: "unfall", datum: tag(-3), beschreibung: "x" },
        { id: "E2", fahrzeugId: "F2", typ: "wartung", datum: tag(-3), beschreibung: "y" }],
      kfzKosten: [{ id: "K1", fahrzeugId: "F1", art: "leasing", betrag: 10 },
        { id: "K2", fahrzeugId: "F2", art: "leasing", betrag: 20 }],
      versicherungen: [{ id: "V1", fahrzeugId: "F1" }, { id: "V2", fahrzeugId: "F2" }],
      dokumente: [{ id: "D1", fahrzeugId: "F1" }, { id: "D2", fahrzeugId: "F2" }],
      protokolle: [{ id: "P1", fahrzeugId: "F1" }, { id: "P2", fahrzeugId: "F2" }],
      fahrzeugAnfragen: [{ id: "A1", maId: "MA-EINS", grund: "P-Anfrage", status: "offen" }],
    });
    await fuhrparkRepository.loeschen("F1", "Karl Kraft", { grund: "Banc: geprüfte Löschung" });
    const S = await sGet(FUHRPARK_KEY, null);
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    for (const feld of ["kfzKosten", "versicherungen"])
      expect((S[feld] || []).some((x) => x.fahrzeugId === "F1"), `${feld} : l'historique d'argent reste`).toBe(true);
    expect((S.fahrzeugeArchiv || []).map((f) => f.kennzeichen)).toEqual(["P-R12 5"]);
    for (const feld of ["zuordnungen", "ereignisse",
      "dokumente", "protokolle"]) {
      expect((S[feld] || []).some((x) => x.fahrzeugId === "F1"),
        `${feld} : un orphelin de F1 survit`).toBe(false);
      expect((S[feld] || []).some((x) => x.fahrzeugId === "F2"),
        `${feld} : la cascade a mordu sur le VOISIN F2`).toBe(true);
    }
    expect(S.fahrzeugAnfragen.length,
      "une Anfrage ne porte pas de fahrzeugId : rien n'y devient orphelin").toBe(1);
  });

  it("④ le CONDUCTEUR retire : sa periode ouverte se ferme, sa voiture se libere", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(),
      fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 7", typ: "auto", mitarbeiterId: "MA-EINS" }],
      zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
        mitarbeiterName: "Anna", von: new Date(Date.now() - 5 * 86400000).toISOString(), bis: null }],
    });
    const r = await fuhrparkRepository.mitarbeiterEntfernt("MA-EINS", "Verwaltung", null, "Banc: Austritt");
    expect(r).toEqual({ perioden: 1, fahrzeuge: 1 });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId,
      "la voiture ne reste pas bloquee au nom d'un homme qui n'existe plus").toBeNull();
    const z = S.zuordnungen[0];
    expect(z.bis, "la periode est fermee, pas effacee : le passe reste lisible").toBeTruthy();
    expect(z.beendetGrund).toBe("Mitarbeiter entfernt");
    expect(z.beendetVon).toBe("Verwaltung");
    expect(String(z.bis) >= String(z.von),
      "jamais une periode fermee AVANT d'avoir commence").toBe(true);
  });

  it("⑤ ce retrait se LIT au Verlauf, voiture par voiture (n°158)", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(),
      fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 8", typ: "auto", mitarbeiterId: "MA-EINS" }],
      zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
        von: new Date(Date.now() - 5 * 86400000).toISOString(), bis: null }],
    });
    await fuhrparkRepository.mitarbeiterEntfernt("MA-EINS", "Verwaltung", null, "Banc: Austritt");
    const log = await verlaufListe();
    const frei = log.find((e) => e.aktion === "fahrzeug_freigegeben");
    expect(frei, "la voiture liberee se nomme").toBeTruthy();
    expect(frei.details.kennzeichen).toBe("P-R12 8");
    expect(frei.grund).toBe("Mitarbeiter entfernt");
    const bilan = log.find((e) => e.aktion === "fahrzeug_zuordnungen_beendet");
    expect(bilan.details.perioden).toBe(1);
  });

  it("⑥ un homme sans voiture, ou un id vide, ne fabrique NI ecriture NI trace", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(),
      fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 9", typ: "auto", mitarbeiterId: "MA-ZWEI" }] });
    expect(await fuhrparkRepository.mitarbeiterEntfernt("MA-EINS", "Verwaltung", null, "Banc: Austritt"))
      .toEqual({ perioden: 0, fahrzeuge: 0 });
    expect(await fuhrparkRepository.mitarbeiterEntfernt(null, "Verwaltung", null, "Banc: Austritt"))
      .toEqual({ perioden: 0, fahrzeuge: 0 });
    expect((await verlaufListe()).length, "n°307 : rien ne s'ecrit pour rien").toBe(0);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId, "le VOISIN n'est pas touche").toBe("MA-ZWEI");
  });
});

describe("R12 · A7 — la panne, son cycle et ses interruptions", () => {
  it("⑦ le cycle complet : gemeldet → geschaetzt → an_leitung → erledigt", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 10", typ: "bus" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", beschreibung: "P-Kupplung" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 850 });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung",
      rechnungDateiId: "f-99" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "erledigt" });
    const S = await sGet(FUHRPARK_KEY, null);
    const e = S.ereignisse.find((x) => x.id === p.id);
    expect(e.panneStatus).toBe("erledigt");
    expect(e.kosten, "l'estimation survit au cycle").toBe(850);
  });

  it("⑧ une estimation VIDE ou effacee ne passe pas pour zero euro", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 11", typ: "bus" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", beschreibung: "P-Kupplung" });
    for (const k of ["", null, undefined])
      await expect(fuhrparkRepository.panneStatusSetzen(p.id,
        { panneStatus: "geschaetzt", kosten: k })).rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.ereignisse.find((x) => x.id === p.id).panneStatus,
      "le cycle n'a pas avance").toBe("gemeldet");
  });

  it("⑨ une panne sans description est refusee, et le dossier reste vide", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 12", typ: "bus" });
    await expect(fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", beschreibung: "   " })).rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.ereignisse).toEqual([]);
  });

  it("⑩ un statut inconnu ne se glisse pas dans le cycle", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 13", typ: "bus" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "MA-EINS",
      maName: "Anna", beschreibung: "P-Bremse" });
    await expect(fuhrparkRepository.panneStatusSetzen(p.id,
      { panneStatus: "erfunden" })).rejects.toThrow();
  });
});
