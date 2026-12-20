// ============================================================
//  NUIT 30.11 · L3 vague 2 · (5) C12 — l'état « bezahlt » (date du
//  Zahlungseingang) sur la Zuordnung, une seule source de vérité ; le
//  LV-Tracker la lit au lieu de son `bezahltAm` (rechnung:bezahlt_1130).
//  Rouge sur la base : aucune porte, et le Tracker lisait son propre champ.
//  Monde démo (mémoire). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const { MEM, setDemo } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../../modules/ln/rechnungRepository.js");
const { trackerProjekt, trackerParam } = await import("../../modules/projekte/trackerDaten.js");
const { lnStatusProjekt, LN_STATUS } = await import("../../modules/projekte/tracker.js");
const SCHALTER = "rechnung:bezahlt_1130";

const ZU = {
  "23.11-29.11.26|0": { nr: "RE-2026-77", betrag: 1000, bestaetigt: true, von: "Bank", ts: "2026-11-25T08:00:00.000Z" },
  "23.11-29.11.26|1": { nr: "RE-2026-77", betrag: 1000, bestaetigt: true, von: "Bank", ts: "2026-11-25T08:00:00.000Z", zeitraum: true },
  "16.11-22.11.26|0": { nr: "RE-2026-50", betrag: 500, bestaetigt: true, von: "Bank", ts: "2026-11-18T08:00:00.000Z" },
};
const PROJEKT = { id: "pj-bank", lose: [{ id: "los-1", positionen: [{ nr: "1", preis: 10, menge: 100 }],
  abrufe: [
    { ln: "LN-1", datum: "2026-11-24", rechnungNr: "RE-2026-77", rechnungBrutto: 119, bezahltAm: "2026-11-01", mengen: { 1: 10 } },
    { ln: "LN-2", datum: "2026-11-17", rechnungNr: "RE-2026-50", rechnungBrutto: 59.5, bezahltAm: "2026-11-02", mengen: { 1: 5 } },
  ] }] };
const zeilen = (zuordnung) => { const p = trackerProjekt(PROJEKT, { reg: [], zuordnung }); return lnStatusProjekt(p, trackerParam(PROJEKT), { heute: "2026-11-30" }).get("los-1"); };

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM[RECHNUNG_ZUORDNUNG_KEY] = JSON.parse(JSON.stringify(ZU));
  setVerlaufAkteur({ name: "Bank LNB", rolle: "lnb", drole: "lnb", droles: ["lnb"] });
});
afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank(null); });

describe("(5) AUS : la base d'hier", () => {
  it("la porte refuse ; le Tracker lit son propre « Bezahlt am »", async () => {
    _readFromFuerBank({});
    await expect(rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "2026-11-28", akteur: "Bank" })).rejects.toThrow(/nicht eingeschaltet/);
    expect(zeilen(ZU).map((x) => [x.bezahltAm, x.status])).toEqual([["2026-11-01", LN_STATUS.BEZAHLT], ["2026-11-02", LN_STATUS.BEZAHLT]]);
  });
});

describe("(5) AN : la Zuordnung tient le Zahlungseingang, le Tracker la lit", () => {
  it("le Zahlungseingang se pose sur TOUTES les lignes de la Rechnung, et se trace", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const r = await rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "2026-11-28", akteur: "Bank LNB" });
    expect(r.anzahl).toBe(2);
    const z = MEM[RECHNUNG_ZUORDNUNG_KEY];
    expect(z["23.11-29.11.26|0"].bezahltAm).toBe("2026-11-28");
    expect(z["23.11-29.11.26|1"].bezahltAm).toBe("2026-11-28");
    expect(z["16.11-22.11.26|0"].bezahltAm).toBeUndefined();
    expect((await verlaufListe("ln")).some((e) => e && e.aktion === "rechnung_bezahlt")).toBe(true);
  });
  it("le Tracker lit la Zuordnung : payée → Bezahlt à SA date ; non payée → RE offen, malgré l'ancien champ", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "2026-11-28", akteur: "Bank LNB" });
    expect(zeilen(MEM[RECHNUNG_ZUORDNUNG_KEY]).map((x) => [x.bezahltAm, x.status])).toEqual([["2026-11-28", LN_STATUS.BEZAHLT], ["", LN_STATUS.RE_OFFEN]]);
  });
  it("le retour (datum vide) retire le paiement ; date illisible et Rechnung inconnue refusées", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "2026-11-28", akteur: "Bank LNB" });
    await rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "", akteur: "Bank LNB" });
    expect(MEM[RECHNUNG_ZUORDNUNG_KEY]["23.11-29.11.26|0"].bezahltAm).toBeUndefined();
    await expect(rechnungRepository.bezahltSetzen({ nr: "RE-2026-77", datum: "2026-02-30" })).rejects.toThrow(/gültiges Datum/);
    await expect(rechnungRepository.bezahltSetzen({ nr: "RE-9999", datum: "2026-11-28" })).rejects.toThrow(/keine bestätigte Zuordnung/);
  });
});
