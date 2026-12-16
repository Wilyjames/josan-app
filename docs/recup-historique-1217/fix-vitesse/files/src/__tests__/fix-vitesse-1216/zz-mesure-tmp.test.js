import { it } from "vitest"; import fs from "node:fs";
import { simulieren } from "../../modules/zwillingRegler/leitstand/simulator.js";
import { ketteVoll, verlusteJeGlied } from "../../modules/zwillingRegler/leitstand/kette.js";
import * as W from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
it("mesure", () => {
  const weeks = W.planWochen("2026-12-13"); const week = weeks[2];
  const t = (f, n = 200) => { for (let i = 0; i < 20; i++) f(); const a = performance.now(); for (let i = 0; i < n; i++) f(); return ((performance.now() - a) / n).toFixed(3); };
  const sim = t(() => simulieren("ausfall_personal", { funktion: "100 SI", anzahl: 1 }, { week: JSON.parse(JSON.stringify(week)) }));
  const v = ketteVoll(weeks, { vorschau: true }); const nr = [...v.gemessen].find((n) => n >= 2) || 2;
  const verl = t(() => verlusteJeGlied(nr, v.einsaetze, [], v.gemessen), 2000);
  fs.writeFileSync("$S/micro.json", JSON.stringify({ simulieren_ms: sim, verlusteJeGlied_ms: verl, einsaetze: v.einsaetze.length, gemessen: [...v.gemessen] }));
});
