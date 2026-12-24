// S1, 23.12.2026 : die Lesung des Monats gab auch dem Teamleiter die Beträge je Person mit, ohne sie zu zeigen.
import { describe, expect, it, vi } from "vitest";
vi.mock("../../../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: null }) } }));
import { readFileSync } from "node:fs";
import { ohneBetraege } from "../ohneBetraege.js";
import { lohnKette } from "../kette.js";
import { lohnMonatAus } from "../../../zwillingNeu/entscheidung/lohn/quelle.js";

// jeder Betrag hier ist 7171.71 oder « 7171,71 » : findet sich 7171 im Ergebnis, ist einer hinausgegangen
const G = 7171.71, T = "7171,71 €", M = "2026-11";
const D = (o = {}) => ({ darf: true, jePerson: false, monat: M, planFehlt: "", planFrueher: "", sperren: new Map(), ungeprueft: new Set(),
  sd: { mitarbeiter: [{ id: "m1", name: "Muster 1", stundensatz: G, iban: T, vertragVerlauf: [{ bis: "2026-11-10", vertrag: "vollzeit", lohn: G }] }, { id: "m2", name: "Muster 2" }], saetze: { m1: G }, austritte: { x: { id: "x", name: "Weg", stundensatz: G } } },
  res: { summe: { brutto: G }, rows: [{ maId: "m1", name: "Muster 1", ohneSatz: 0, brutto: G, auszahlung: G, abzuege: G, rows: [{ betrag: G }] }, { maId: "m2", name: "Muster 2", ohneSatz: 2, brutto: 0 }] },
  zeilen: [{ maId: "m1", name: "Muster 1", vorschussOffen: G, brutto: G, schichten: [] }, { maId: "m2", name: "Muster 2", vorschussOffen: 0 }], anomalien: [{ maId: "m1", name: "Muster 1", typ: "vorschuss_offen", schwere: "hoch", text: T, ziel: { lohnSeg: "abzuege", name: "Muster 1" } }],
  blocker: { gesamt: 3, ohneSatz: 2, anomalienHoch: 1, namen: ["Muster 1"] }, freigaben: { [`${M}|m1`]: { status: "freigegeben", monat: M, mitarbeiterId: "m1", name: "Muster 1", brutto: 12 } }, abschluss: { "2026-10": { status: "geschlossen", schnappschuss: { brutto: G } } },
  antraege: [], klaerungen: [{ id: "k1", name: "Muster 1", monat: M, status: "geklärt", grund: T, entscheidung: T }], vorschussBeantragt: [{ id: "v1", name: "Muster 2", mitarbeiterId: "m2", typ: "vorschuss", status: "beantragt", betrag: G, createdAt: "2026-11-03" }],
  vorschuesseOffen: [{ id: "v2", name: "Muster 1", mitarbeiterId: "m1", betrag: G, abzuege: [{ betrag: G }], abzugFaellig: "2026-11-15" }], kraftstoffOffen: [{ id: "l1", maId: "m1", maName: "Muster 1", betrag: G, grund: T }], fuhrparkOffen: [{ id: "f1", maId: "m2", maName: "Muster 2", betrag: G }],
  exporte: [{ id: "e", monat: "2026-10", typ: "DATEV", summe: G }], abrechnungen: [{ monat: "2026-10", name: "Muster 1", netto: G }], konditionen: [{ mitarbeiterId: "m1", satz: G }], abweichung: { differenz: G }, vormonatBrutto: G,
  pruefung: { bereit: false, punkte: [{ id: "klaerung", offen: 1, label: "Klärungen", hinweis: T }] }, offen: { bestaetigung: [], istOffen: [], istFehlt: [] }, azk: [{ maId: "m1", name: "Muster 1", neu: 3, betrag: G, grundlohn: G, entscheidAbbau: { wert: 2, betrag: G } }], ganzNeu: G, ...o });
const text = (x) => JSON.stringify(x, (k, v) => (v instanceof Map ? [...v] : v instanceof Set ? [...v] : v));
const kette = (x) => lohnKette(x, { monat: M, heute: "2026-12-05", profil: "teamleiter" });

describe("ohne « Beträge je Person »", () => {
  it("kein Betrag geht hinaus, auch nicht aus einem neuen Feld", () => { const o = ohneBetraege(D()); expect(text(D())).toMatch(/7171/); expect(text(o)).not.toMatch(/7171/); expect(text([kette(o), lohnMonatAus(o, kette(o), "2026-12-05")])).not.toMatch(/7171/); });
  it("die Kette sagt dasselbe wie vorher : Stände, Anzahlen, Personen", () => { const kurz = (k) => k.schritte.map((s) => [s.id, s.stand, s.zahl, s.grund, s.personen.map((p) => [p.name, p.text])]); expect(kurz(kette(ohneBetraege(D())))).toEqual(kurz(kette(D()))); });
  it("eine Freigabe, deren Betrag sich geändert hat, gilt auch hier nicht mehr", () => { const f = (b) => kette(ohneBetraege(D({ freigaben: { [`${M}|m1`]: { status: "freigegeben", brutto: b } } }))).schritte.find((s) => s.id === "freigabe").zahl; expect([f(12), f(G)]).toEqual([2, 1]); });
  it("nicht gelesen bleibt nicht gelesen ; wer die Beträge sieht, bekommt alles", () => { const o = ohneBetraege(D({ res: null, zeilen: null, freigaben: null, azk: null, exporte: null, offen: null, pruefung: null })); for (const k of ["res", "zeilen", "freigaben", "azk", "exporte", "pruefung"]) expect(o[k], k).toBe(null); const voll = D({ jePerson: true }); expect(ohneBetraege(voll)).toBe(voll); });
  it("lesen.js gibt nichts anderes zurück", () => { const l = readFileSync(new URL("../lesen.js", import.meta.url), "utf8"), t = l.slice(l.indexOf("async function einmalLesen"), l.indexOf("export async function lohnKetteLesen")), h = l.slice(l.indexOf("export async function lohnKetteLesen")); expect(t.length).toBeGreaterThan(5000); expect(t).not.toMatch(/return D;/); expect(h).toMatch(/const D = await einmalLesen\(o\);/); expect(h.match(/return [^;]+;/g)).toEqual(["return D;", "return einmalLesen(o);"]); expect(t.match(/return ohneBetraege\(D\);/g)).toHaveLength(2); });
});
