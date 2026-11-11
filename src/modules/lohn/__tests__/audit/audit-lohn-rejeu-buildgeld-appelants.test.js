// globals node : déclarés par eslint.config.js (train 31)
// AUDIT rejeu (06.11) — L-M7/L-M12 : buildGeld compte encore une Schicht non bestätigt et l'Ist brut
// quand l'appelant ne passe ni `lohnZaehlt` ni `befund` (défaut = ancien comportement). Donc CHAQUE
// appelant qui lit le Lohn (`lohnBy`/`lohnTeileBy`) doit passer les deux. Seuls les appelants
// `nurErloes: true` (Erlös seul) en sont dispensés.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
const racine = path.join(process.cwd(), "src");
const fichiers = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => x.isDirectory() ? (x.name === "__tests__" ? [] : fichiers(path.join(d, x.name))) : /\.(js|jsx)$/.test(x.name) && !/\.test\.(js|jsx)$/.test(x.name) ? [path.join(d, x.name)] : []);   // B.stat (LAUF 4) : un banc hors __tests__ (src/audit-kosten/*.test.js) n'est pas un appelant
describe("L-M7/L-M12 · tout appelant de buildGeld qui lit le Lohn passe la porte de la paie", () => {
  const manquants = [];
  for (const f of fichiers(racine)) {
    fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
      const k = l.indexOf("buildGeld("); if (k < 0 || /function buildGeld|^\s*(\/\/|\*)/.test(l)) return;
      let n = 0, j = k + "buildGeld".length; for (; j < l.length; j++) { if (l[j] === "(") n++; else if (l[j] === ")" && --n === 0) break; }
      const appel = l.slice(k, j + 1);   // l'appel, parenthèses équilibrées
      if (/nurErloes\s*:\s*true/.test(appel) || /buildGeld\(\.\.\.\)|buildGeld\(\)\./.test(appel)) return;
      if (!/\blohnZaehlt\b/.test(appel) || !/\bbefund\b/.test(appel)) manquants.push(`${path.relative(process.cwd(), f)}:${i + 1}`);
    });
  }
  it("aucun appelant sans lohnZaehlt + befund", () => { expect(manquants).toEqual([]); });
});
