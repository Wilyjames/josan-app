// ============================================================
//  T07 (12.11.2026) — Bußgeld + conducteur à la date + retenue sur paie.
//  Concept : coord/bus-1111 travail/concepts/T07.md. Trois bancs exigés :
//   ① le conducteur proposé est juste (protocole à la minute, Zuordnung, Rückgabe) ;
//   ② aucune retenue sans décision du Lohn (la proposition ne touche pas la paie) ;
//   ③ AUS = l'app d'aujourd'hui (type refusé, champs non écrits, portes fermées, paie identique).
//  Magasin en mémoire (MEM/DEMO), portes réelles ; seul l'interrupteur est simulé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuhrparkAbzugTuer, _fpAbzugGlockenRuhe } from "../../modules/fuhrpark/abzugTuer.js";   // NUIT 21.11 (n°91) : les cloches de la porte partent en tâche de fond
import { fahrerZurTatzeit, BUSSGELD_ABZUG_SCHALTER } from "../../modules/fuhrpark/bussgeld.js";
import { ereignisTypLabel, ereignisFehler, EREIGNIS_TYPEN } from "../../modules/fuhrpark/logic.js";
import { fuhrparkAbzugRepository, LOHNABZUG_FUHRPARK_KEY } from "../../modules/lohn/fuhrparkAbzug.js";
import { abzuegeJeMitarbeiter } from "../../modules/lohn/logic.js";

const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const A = { id: "ma-a", name: "Fahrer A" };
const B = { id: "ma-b", name: "Fahrer B" };
const TAG = "2026-11-03";
// Berlin = UTC+1 en novembre
const PROT = [
  { id: "p1", fahrzeugId: FZ.id, art: "uebernahme", maId: A.id, maName: A.name, ts: "2026-11-03T06:00:00.000Z" },   // 07:00 Berlin
  { id: "p2", fahrzeugId: FZ.id, art: "rueckgabe", maId: A.id, maName: A.name, ts: "2026-11-03T11:00:00.000Z" },    // 12:00
  { id: "p3", fahrzeugId: FZ.id, art: "uebernahme", maId: B.id, maName: B.name, ts: "2026-11-03T13:00:00.000Z" },   // 14:00
];
const ZUO = [
  { id: "z1", fahrzeugId: FZ.id, mitarbeiterId: A.id, mitarbeiterName: A.name, von: "2026-10-01T08:00:00.000Z", bis: "2026-11-03T11:00:00.000Z" },
  { id: "z2", fahrzeugId: FZ.id, mitarbeiterId: B.id, mitarbeiterName: B.name, von: "2026-11-03T13:00:00.000Z", bis: null },
];

const an = () => { karte[BUSSGELD_ABZUG_SCHALTER] = "an"; };
const aus = () => { delete karte[BUSSGELD_ABZUG_SCHALTER]; };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  aus();
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: ZUO, protokolle: PROT, ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
});

describe("T07 ① le conducteur proposé est juste", () => {
  const S = { zuordnungen: ZUO, protokolle: PROT };
  it("à 10:00 : A (protocole d'Übernahme de 07:00)", () => {
    const r = fahrerZurTatzeit(S, FZ.id, TAG, "10:00");
    expect(r).toMatchObject({ maId: A.id, quelle: "protokoll", ref: "p1" });
  });
  it("à 15:30 : B (Übernahme de 14:00), pas A dont la Zuordnung couvre aussi le jour", () => {
    expect(fahrerZurTatzeit(S, FZ.id, TAG, "15:30")).toMatchObject({ maId: B.id, quelle: "protokoll", ref: "p3" });
  });
  it("à 13:00 : personne — le véhicule était rendu (Rückgabe de 12:00)", () => {
    const r = fahrerZurTatzeit(S, FZ.id, TAG, "13:00");
    expect(r.maId).toBeNull();
    expect(r.hinweis).toMatch(/zurückgegeben/);
  });
  it("le lendemain sans protocole : la Zuordnung ouverte (B)", () => {
    expect(fahrerZurTatzeit({ zuordnungen: ZUO, protokolle: [] }, FZ.id, "2026-11-04", "09:00")).toMatchObject({ maId: B.id, quelle: "zuordnung" });
  });
  it("EIN : l'heure DÉCLARÉE du protocole (zeitpunkt, T08) prime sur l'heure de saisie", () => {
    an();
    const p = [{ id: "p9", fahrzeugId: FZ.id, art: "uebernahme", maId: B.id, maName: B.name, ts: "2026-11-03T16:00:00.000Z", zeitpunkt: "2026-11-03T07:00:00.000Z" }];
    expect(fahrerZurTatzeit({ zuordnungen: [], protokolle: p }, FZ.id, TAG, "10:00")).toMatchObject({ maId: B.id, quelle: "protokoll" });
  });
  it("AUS (la prod) : l'heure de SAISIE seule, comme avant — le protocole saisi à 16:00 ne compte pas à 10:00", () => {
    aus();
    const p = [{ id: "p9", fahrzeugId: FZ.id, art: "uebernahme", maId: B.id, maName: B.name, ts: "2026-11-03T16:00:00.000Z", zeitpunkt: "2026-11-03T07:00:00.000Z" }];
    expect(fahrerZurTatzeit({ zuordnungen: [], protokolle: p }, FZ.id, TAG, "10:00").quelle).not.toBe("protokoll");
  });
  it("un protocole révoqué ne compte pas", () => {
    const p = PROT.map((x) => (x.id === "p3" ? { ...x, widerrufen: true } : x));
    expect(fahrerZurTatzeit({ zuordnungen: [], protokolle: p }, FZ.id, TAG, "15:30").maId).toBeNull();
  });
});

async function bussgeldMitFahrer() {
  const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00",
    beschreibung: "Geschwindigkeit 21 km/h innerorts", kosten: 115, dateiId: "file-bescheid", fname: "bescheid.pdf",
    fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });
  return e;
}

describe("T07 ② aucune retenue sans décision du Lohn", () => {
  it("la proposition n'entre pas dans la paie ; seule la confirmation du Lohn le fait", async () => {
    an();
    const gesendet = vi.spyOn(notificationsRepository, "sende");
    const e = await bussgeldMitFahrer();
    expect(e).toMatchObject({ typ: "bussgeld", uhrzeit: "10:00", fahrerMaId: A.id });
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11", bearbeiter: "Büro" }); await _fpAbzugGlockenRuhe();
    // proposé : rien dans la paie
    const vorher = abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() });
    expect(vorher.size).toBe(0);
    // le salarié est informé, avec la pièce
    const liste = gesendet.mock.calls.map((c) => c[0]);
    const ma = liste.find((n) => n.an === "ma:" + A.id && n.typ === "fuhrpark_lohnabzug");
    expect(ma).toBeTruthy(); expect(ma.dateiId).toBe("file-bescheid");
    expect(liste.some((n) => n.an === "dispo:lohn" && n.typ === "fuhrpark_lohnabzug")).toBe(true);
    // le Lohn voit la proposition
    const u = await fuhrparkAbzugRepository.uebersicht();
    expect(u.offen).toHaveLength(1);
    // un profil sans droit Lohn ne tranche pas
    await expect(fuhrparkAbzugRepository.bestaetigen({ id: u.offen[0].id, rolle: "fuhrpark" })).rejects.toThrow(/Lohnbuchhaltung/);
    expect(await fuhrparkAbzugRepository.bestaetigte()).toHaveLength(0);
    // le Lohn confirme
    const d = await fuhrparkAbzugRepository.bestaetigen({ id: u.offen[0].id, monat: "2026-11", bearbeiter: "Lohn", rolle: "lohn" });
    expect(d).toMatchObject({ status: "bestaetigt", betrag: 115, maId: A.id, monat: "2026-11" });
    const nachher = abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() });
    expect(nachher.get(A.name)).toBe(115);
    expect((await fuhrparkAbzugRepository.uebersicht()).offen).toHaveLength(0);
  });
  it("confirmée puis reprise (25.12.) : elle sort de la paie et redevient une proposition ; sans motif, sans droit ou jamais confirmée : non", async () => {
    an(); const e = await bussgeldMitFahrer(); await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11" });
    const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen, weg = (mehr) => fuhrparkAbzugRepository.zuruecknehmen({ id: v.id, grund: "Rückgängig", rolle: "lohn", ...mehr });
    await expect(weg()).rejects.toThrow(/nicht bestätigt/); await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", rolle: "lohn" });
    await expect(weg({ grund: "" })).rejects.toThrow(/Grund/); await expect(weg({ rolle: "fuhrpark" })).rejects.toThrow(/Lohnbuchhaltung/);
    await weg(); expect(await fuhrparkAbzugRepository.bestaetigte()).toHaveLength(0); expect((await fuhrparkAbzugRepository.uebersicht()).offen.map((x) => x.id)).toEqual([v.id]);
  });
  it("refusée par le Lohn : rien n'est retenu, le motif est exigé", async () => {
    an();
    const e = await bussgeldMitFahrer();
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11" });
    const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen;
    await expect(fuhrparkAbzugRepository.ablehnen({ id: v.id, grund: " " })).rejects.toThrow(/Grund/);
    await fuhrparkAbzugRepository.ablehnen({ id: v.id, grund: "Halterhaftung, Fahrer nicht ermittelbar", rolle: "lohn" });
    expect(abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() }).size).toBe(0);
  });
  it("sans conducteur confirmé ou sans pièce, pas de proposition", async () => {
    an();
    const ohne = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00", beschreibung: "x", kosten: 30 });
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: ohne.id, betrag: 30 })).rejects.toThrow(/Fahrer/);
    const ohneBeleg = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "11:00", beschreibung: "y", kosten: 30, fahrerMaId: A.id, fahrerName: A.name });
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: ohneBeleg.id, betrag: 30 })).rejects.toThrow(/Beleg/);
  });
  it("Unfall : la Selbstbeteiligung suit le même chemin (motif exigé)", async () => {
    an();
    const u = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "unfall", datum: TAG, beschreibung: "Parkschaden", kosten: 1800,
      dateiId: "file-gutachten", fahrerMaId: B.id, fahrerName: B.name });
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: u.id, betrag: 300 })).rejects.toThrow(/Grund/);
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: u.id, betrag: 300, grund: "Selbstbeteiligung laut Vertrag", monat: "2026-11" });
    expect((await fuhrparkAbzugRepository.uebersicht()).offen[0]).toMatchObject({ art: "unfall_selbstbeteiligung", maId: B.id, betrag: 300 });
    expect(abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() }).size).toBe(0);
  });
});

describe("T07 ③ AUS = l'app d'aujourd'hui", () => {
  it("le type Bußgeld reste refusé et absent de la liste", async () => {
    expect(EREIGNIS_TYPEN).toEqual(["panne", "unfall", "wartung", "tuev", "sonstiges"]);
    expect(ereignisFehler({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, beschreibung: "x" })).toBe("Ereignistyp wählen");
    await expect(fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00", beschreibung: "x", kosten: 10 }))
      .rejects.toThrow(/Ereignistyp/);
    expect(ereignisTypLabel("unfall")).toBe("Unfall");
  });
  it("un Unfall s'écrit avec les champs d'aujourd'hui, sans conducteur ni heure", async () => {
    const u = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "unfall", datum: TAG, uhrzeit: "10:00", beschreibung: "Parkschaden", kosten: 0,
      fahrerMaId: A.id, fahrerName: A.name });
    expect(Object.keys(u).sort()).toEqual(["beschreibung", "clientRequestId", "createdAt", "dateiId", "datum", "fahrzeugId", "fname", "id", "kosten", "typ"]);
  });
  it("les portes de la retenue sont fermées ; la paie ne lit rien", async () => {
    an(); const e = await bussgeldMitFahrer(); await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11" });
    const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen;
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", rolle: "lohn" });
    aus();
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 1 })).rejects.toThrow(/nicht eingeschaltet/);
    expect(await fuhrparkAbzugRepository.uebersicht()).toEqual({ offen: [], entscheidungen: [] });
    expect(await fuhrparkAbzugRepository.bestaetigte()).toEqual([]);
    expect((await sGet(LOHNABZUG_FUHRPARK_KEY, null)).entscheidungen).toHaveLength(1);   // rien d'effacé : rallumer rend la décision
  });
  it("abzuegeJeMitarbeiter sans source fuhrpark : identique", () => {
    const ks = [{ status: "bestaetigt", monat: "2026-11", maName: A.name, maId: A.id, betrag: 12.5, grund: "Tankbeleg-Differenz" }];
    const a = abzuegeJeMitarbeiter({ kraftstoff: ks, monat: "2026-11" });
    const b = abzuegeJeMitarbeiter({ kraftstoff: ks, monat: "2026-11", fuhrpark: [] });
    expect([...a]).toEqual([...b]);
    expect([...a.positionen]).toEqual([...b.positionen]);
  });
});
