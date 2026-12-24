// S2 24.12 — une lecture tombée se refait une fois avant que l'ordre s'arrête. Rien de vrai.
import { describe, it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-24T10:00:00Z"), kontext = { drole: "einsatzleiter", person: { name: "Eva Test" } }, welt = { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } };
const mit = async (todos) => { let n = 0; const b = bueroBefehl("Lehn die Aufgabe „Vertrag prüfen“ ab: dafür fehlt die Zeit", { welt, kontext, jetzt: JETZT }); const r = await bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen: { todos: async () => { n += 1; return todos(n); } } }); return { n, halt: ((r.pruefungen || []).find((p) => p.art === "halt") || {}).text || "" }; };
describe("lire encore une fois", () => {
  it("la première lecture tombe, la seconde répond : l'ordre continue", async () => { const r = await mit((n) => { if (n === 1) throw new Error("Netz"); return []; }); expect(r.n).toBe(2); expect(r.halt).not.toMatch(/nicht gelesen/u); });
  it("deux fois rien : il le dit, et n'essaie pas une troisième fois", async () => { const r = await mit(() => null); expect(r.n).toBe(2); expect(r.halt).toBe("Die Aufgaben sind nicht gelesen. Es wird nichts geändert."); });
  it("une réponse claire ne se relit pas", async () => { expect((await mit(() => [])).n).toBe(1); });
});
