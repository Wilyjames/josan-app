// ============================================================
//  R353 · 28.10.2026 — (b) Löschen am SERVER (PGlite, alle
//  Migrationen bis zur Basis) : die Geste des Schirms geht durch die
//  bestehende Stammdaten-Tür — die Marke `geloescht` und das Abnehmen der
//  Marke werden für master, chefin, verwaltung, lohn an
//  einer Büro-Fiche GESCHRIEBEN ; lohn nie an einer Baustellen-Fiche ; ein
//  Profil ohne Schreibrecht nie. Keine neue Migration, kein neues Recht.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, ok, abgewiesen } from "../w4/_r32.js";

const KEY = "app:stammdaten";
const MARKE = { von: "Test", rolle: "lohn", am: "2026-10-15", grund: "Doppelt angelegt" };
const SD = () => ({
  firma: "Josan", schreibrechte: {},
  mitarbeiter: [
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", eintritt: "2024-01-01" },
    { id: "olga-o", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01", tel: "", start: "" },
    { id: "lena-k", name: "Lena Lohn", kontoId: "lohn@josan.de", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", tel: "", start: "" },
  ],
  austritte: {},
});
const ma = (s, id, f) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? f(m) : m)) });
const fiche = async (id) => (await lesen(db, KEY)).value.mitarbeiter.find((m) => m.id === id);
const SCHIRM = ["master", "chefin", "verwaltung", "lohn"];

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(b) die Lösch-Marke an einer Büro-Fiche", () => {
  for (const p of SCHIRM) {
    it(`${p} : Marke setzen → geschrieben ; die Fiche bleibt in der Liste`, async () => {
      await setzen(db, KEY, SD());
      ok(await aendern(db, p, KEY, (s) => ma(s, "olga-o", (m) => ({ ...m, geloescht: { ...MARKE, rolle: p } }))), p);
      expect((await fiche("olga-o")).geloescht).toEqual({ ...MARKE, rolle: p });
      expect((await lesen(db, KEY)).value.mitarbeiter).toHaveLength(3);
    });
  }
  it("statistiker / kraftstoff / mitarbeiter-Konto : nie geschrieben", async () => {
    for (const p of ["statistiker", "kraftstoff", "anna"]) {
      await setzen(db, KEY, SD());
      const r = await aendern(db, p, KEY, (s) => ma(s, "olga-o", (m) => ({ ...m, geloescht: MARKE })));
      if (!r.ok) abgewiesen(r, p);
      expect((await fiche("olga-o")).geloescht, p).toBeUndefined();
    }
  });
  it("lohn markiert keine Baustellen-Fiche", async () => {
    await setzen(db, KEY, SD());
    const r = await aendern(db, "lohn", KEY, (s) => ma(s, "bert-b", (m) => ({ ...m, geloescht: MARKE })));
    if (!r.ok) abgewiesen(r, "lohn");
    expect((await fiche("bert-b")).geloescht).toBeUndefined();
  });
  it("Profil ohne Fiche : lohn legt die Fiche mit kontoId UND Marke an → geschrieben", async () => {
    await setzen(db, KEY, SD());
    ok(await aendern(db, "lohn", KEY, (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter,
      { id: "vera-v", name: "Vera Verwaltung", kontoId: "verwaltung@josan.de", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", tel: "", start: "", geloescht: MARKE }] })), "lohn");
    expect(await fiche("vera-v")).toMatchObject({ kontoId: "verwaltung@josan.de", geloescht: MARKE });
  });
  it("Wiederherstellen (chefin) : die Marke abnehmen → die Fiche wie vorher", async () => {
    await setzen(db, KEY, ma(SD(), "olga-o", (m) => ({ ...m, geloescht: MARKE })));
    ok(await aendern(db, "chefin", KEY, (s) => ma(s, "olga-o", (m) => { const r = { ...m }; delete r.geloescht; return r; })), "chefin");
    expect(await fiche("olga-o")).toEqual(SD().mitarbeiter.find((m) => m.id === "olga-o"));
  });
});
