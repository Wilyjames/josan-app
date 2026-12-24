// ZWILLING-SMART-4 · 24.12 — pas de fausse cloche « Unterkunft-Bedarf offen » quand un plan est repris. Le vrai parcours : scripts/planspiel-direkt-1223/ziel-ja-1224.mjs (app montée).
import fs from "node:fs"; import { it, expect } from "vitest";
const lies = (f) => fs.readFileSync(f, "utf8");
it("le gardien attend plus longtemps que la relecture de la semaine, sous la clé seulement, et se tait si une source a bougé", () => {
  const w = lies("src/modules/unterkunft/components/UnterkunftWaechter.jsx"), ruhe = Number(/BEDARF_RUHE_MS = (\d+)/.exec(w)[1]);
  const nach = Number(/zustandNeuLesen\(\[`plan:week:\$\{tag\}`\]\).*?\}, (\d+)\)/s.exec(lies("src/modules/zielPlan1224/uebernehmenTuer.js"))[1]);
  expect(nach).toBeGreaterThan(0); expect(ruhe).toBeGreaterThan(nach * 2);
  expect(w).toMatch(/if \(schalterAn\("zwilling:ziel_drei_plaene_1224"\)\) \{ await [^\n]*BEDARF_RUHE_MS\)\); if \(!still\) return; \}/);
  expect(w).toMatch(/return \(\) => \{ still = false; \};\n  \}, \[aktiv, weeks, mitarbeiter, baustellenAdr, qU\.isSuccess/);
});
