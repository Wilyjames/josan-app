// Relecture A.rel-paie : branches que le banc du lot ne couvre pas — fiche Büro (« dann ») et fiche NEUVE (neu_streng).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, ok, abgewiesen } from "../w4/_r32.js";
const OHNE = globalThis.process?.env?.LOHNBUERO_OHNE === "1";
const MIGRATION = "20261107155000_lohn_buero_vertrag_verlauf_recht.sql";
const SD = () => ({ firma: "Josan", schreibrechte: {}, austritte: {}, mitarbeiter: [
  { id: "cora-c", name: "Cora C", email: "c@test", tel: "3", vertrag: "werkstudent_80", einsatzbereich: "buero" } ] });
const BUERO = (s) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => ({ ...m, vertragVerlauf: [{ bis: "2026-10-31", vertrag: "minijob" }] })) });
const NEU = (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { id: "dora-d", name: "Dora D", email: "d@test", tel: "4", vertragVerlauf: [{ bis: "2026-10-31", vertrag: "minijob" }] }] });
let db;
beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });
const nein = async (r, p) => { if (r.ok) expect((await lesen(db, "app:stammdaten")).value).toEqual(SD()); else abgewiesen(r, p); expect((await lesen(db, "app:stammdaten")).value).toEqual(SD()); };
describe("vertragVerlauf : branches Büro et neu_streng", () => {
  for (const p of ["verwaltung", "einsatzleiter"]) {
    it(`${p} · Verlauf d'une fiche Büro → refusé`, async () => { await setzen(db, "app:stammdaten", SD()); await nein(await aendern(db, p, "app:stammdaten", BUERO), p); });
    it(`${p} · fiche NEUVE avec Verlauf → posée SANS Verlauf (neu_streng, comme vertrag)`, async () => {
      await setzen(db, "app:stammdaten", SD()); await aendern(db, p, "app:stammdaten", NEU);
      const ma = (await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "dora-d");
      expect(ma).toBeTruthy(); expect(ma.vertragVerlauf).toBeUndefined(); });
  }
  it("lohn · Verlauf d'une fiche Büro → passe", async () => { await setzen(db, "app:stammdaten", SD()); ok(await aendern(db, "lohn", "app:stammdaten", BUERO), "lohn"); expect((await lesen(db, "app:stammdaten")).value).toEqual(BUERO(SD())); });
});
