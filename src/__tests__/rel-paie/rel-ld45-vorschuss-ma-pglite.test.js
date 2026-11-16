// Relecture A.rel-paie (L-D4/D5) : le MA touche son propre Vorschuss ACCORDÉ sans changer le statut. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenAendern, aendern } from "../w4/_ma-schreiben.js";
const K = "state:sonstige_antraege";
const V = { id: "v-anna-1", mitarbeiterId: "anna-a", name: "Anna Arndt", typ: "vorschuss", status: "genehmigt", betrag: 500, createdAt: "2026-10-03T08:00:00Z", genehmigtVon: "Lohnbüro" };
let db;
const z = async () => (await lesen(db, K)).value.antraege.find((a) => a.id === V.id);
beforeAll(async () => { db = await baseAufbauen(); }, 300000);
afterAll(async () => { if (db) await db.close(); });
const fall = (wer, fn) => async () => { await setzen(db, K, { antraege: [{ ...V }], checkins: [] });
  const r = wer === "anna" ? await eigenAendern(db, "anna", K, fn) : await aendern(db, wer, K, fn); return r; };
describe("L-D4/D5 · le Vorschuss accordé reste le même", () => {
  it("MA : betrag 500 → 50 (statut genehmigt inchangé) → refusé", async () => {
    const r = await fall("anna", (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === V.id ? { ...a, betrag: 50 } : a)) }))();
    expect((await z()).betrag, JSON.stringify(r)).toBe(500);
  }, 120000);
  it("MA : typ vorschuss → sonstiges (sort de la retenue) → refusé", async () => {
    const r = await fall("anna", (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === V.id ? { ...a, typ: "sonstiges" } : a)) }))();
    expect((await z()).typ, JSON.stringify(r)).toBe("vorschuss");
  }, 120000);
  it("Dispo : typ vorschuss → sonstiges → refusé", async () => {
    const r = await fall("dispo", (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === V.id ? { ...a, typ: "sonstiges" } : a)) }))();
    expect((await z()).typ, JSON.stringify(r)).toBe("vorschuss");
  }, 120000);
});
