// SRV2-SCHNELL (24.12.2026) — 20261224001600 : zwilling_stufe5_lesen, le seuil cherché seulement là où il peut exister. MÊME RÉPONSE au caractère.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltEineFrage } from "./_eine-frage-welt-1224.js";

let W;
beforeAll(async () => { W = await weltEineFrage({ name: "20261224001600_stufe5_nur_verankerte_1224", funktionen: ["zwilling_stufe5_lesen"], fragen: ["zwilling_stufe5_lesen()"] });
  await W.db.exec(fs.readFileSync("supabase/rollback/20261224009100_planspiel_lesungen_schnell_1224_inverse.sql", "utf8")); }, 900000);   // 009100 a repris ce corps : on revient d'abord à celui de 001600
afterAll(async () => { await W?.db.close(); });

it("chaque compte : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  expect(JSON.parse((await W.gleich())["chefin zwilling_stufe5_lesen()"]).zeilen.length).toBeGreaterThan(0);
}, 900000);
it("un compte éteint : même réponse avant et après", () => W.ausgeschaltet(), 900000);
it("la garde : un autre texte reste en place", () => W.fremderText(), 900000);
