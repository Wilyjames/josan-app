// ============================================================
//  FAUTE-A2-modules-05 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  Sept fichiers de la coque P3 ne sont montés par AUCUN écran : leurs bancs
//  sont verts sur du code mort, et leurs promesses (barre du bas à 4 places +
//  « Mehr », repli des groupes mémorisé, compteur « nicht gemessen ») ne sont
//  pas tenues par eux. Un relecteur lit `mobbar.js` et croit la barre réglée
//  par lui. Exigence de la carte d'audit : ce qui est promis est à l'écran, ou
//  le fichier DIT qu'il n'est pas monté et OÙ vit le vrai code.
//
//  On ne retire ni fichier ni banc (aucune assertion perdue) : chaque fichier
//  porte l'avis « CODE NON MONTÉ » et nomme la vraie porte.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const TOT = [
  ["mobbar.js", "lib/menue.js"],
  ["zaehler.js", "lib/menue.js"],
  ["gruppen.js", "lib/menue.js"],
  ["anker.js", "data-anker"],
  ["components/Mobbar.jsx", "lib/menue.js"],
  ["components/SeitenGruppe.jsx", "lib/menue.js"],
  ["components/SchirmKopf.jsx", "App.jsx"],
];

function quellen(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") quellen(p, out); }
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}
const ALLE = quellen(SRC);

describe("FAUTE-A2-modules-05 · la coque P3 non montée le dit", () => {
  for (const [datei, wahr] of TOT) {
    const voll = path.join(SRC, "modules/schale", datei);
    const name = path.basename(datei).replace(/\.(js|jsx)$/, "");
    it(`témoin : ${datei} n'est importé par aucun fichier de src (hors bancs)`, () => {
      const motif = new RegExp(`from\\s+["'][^"']*schale/(components/)?${name}(\\.jsx?)?["']`);
      const leser = ALLE.filter((f) => f !== voll && motif.test(readFileSync(f, "utf8")));
      expect(leser).toEqual([]);
    });
    it(`ROUGE : ${datei} porte l'avis « CODE NON MONTÉ » et nomme la vraie porte (${wahr})`, () => {
      const kopf = readFileSync(voll, "utf8").slice(0, 3000);
      expect(kopf).toContain("CODE NON MONTÉ (FAUTE-A2-modules-05");
      expect(kopf).toContain(wahr);
    });
  }
});
