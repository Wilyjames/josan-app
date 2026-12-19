// ============================================================
//  q-seed · PATCH 02 (A.q-dette, commit 6992f0be9) — preuve qu'il est SANS EFFET en prod.
//  Décision A.chef-lib : le patch reste seulement si un banc prouve qu'il ne touche ni une
//  migration, ni la prod, ni un droit. Le patch ajoute deux noms à NACH_W4 dans
//  scripts/w4/rechte-saat.mjs (material.miete_geld, antraege.vorschuss_betrag_sehen, lot J,
//  migration 20261111109000). Lois :
//   ① rechte-saat.mjs n'est importé par aucun code livré (src hors __tests__, supabase) :
//     il ne sert qu'au banc w4-rechte-einheit ;
//   ② le bloc W4 tiré du code reste BYTE-ÉGAL à la migration posée 20261028030000 (prod) ;
//   ③ les deux droits ont leur ligne de catalogue dans LEUR migration (20261111109000), pas
//     dans le bloc W4 : le patch range seulement la comptabilité du banc ;
//   ④ avec ou sans les deux noms dans NACH_W4, le bloc W4 tiré du code est le même octet
//     pour octet (mesuré 11.11 : le catalogue du code ne les porte pas encore ; le jour où le
//     lot J les y met, NACH_W4 les tient hors du bloc W4 joué, comme la loi de 6494868053).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { saatBlock, saatAusMigration, NACH_W4 } from "../../../scripts/w4/rechte-saat.mjs";

const NEU = ["material.miete_geld", "antraege.vorschuss_betrag_sehen"];
const ROOT = process.cwd();
function dateien(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") dateien(p, out); }
    else if (/\.(m?js|jsx|ts|tsx|sql)$/.test(e.name)) out.push(p);
  }
  return out;
}

describe("PATCH 02 (NACH_W4 lot J) — sans effet en prod", () => {
  it("① aucun code livré n'importe scripts/w4/rechte-saat.mjs", () => {
    const livres = [...dateien(path.join(ROOT, "src")), ...dateien(path.join(ROOT, "supabase"))];
    const importeurs = livres.filter((f) => /(import|require)[^\n;]*rechte-saat/.test(fs.readFileSync(f, "utf8")));
    expect(importeurs).toEqual([]);
  });
  it("② le bloc W4 tiré du code est byte-égal à la migration posée 20261028030000", () => {
    expect(saatBlock()).toBe(saatAusMigration());
  });
  it("③ les deux droits sont semés par 20261111109000, pas par le bloc W4", () => {
    const lotJ = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261111109000_geld_sicht_rechte.sql"), "utf8");
    const w4 = saatAusMigration();
    for (const r of NEU) {
      expect(NACH_W4.has(r)).toBe(true);
      expect(lotJ).toContain("('" + r + "'");
      expect(w4).not.toContain("'" + r + "'");
    }
  });
  it("④ le bloc W4 du code est le même avec ou sans le patch", () => {
    const mit = saatBlock();
    for (const r of NEU) NACH_W4.delete(r);
    let ohne;
    try { ohne = saatBlock(); } finally { for (const r of NEU) NACH_W4.add(r); }
    expect(ohne).toBe(mit);
    expect(mit).toBe(saatAusMigration());
  });
});
