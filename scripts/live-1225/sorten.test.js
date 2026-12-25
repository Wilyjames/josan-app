// LIVE · 25.12.2026 — die Sorten von Gesten, die wirklich im Journal stehen können : Aktion, Wort, Modul, Haus der Stadt. Für JUMEAU-1 und MAQUETTE.
//   SORTEN=pfad.json npx vitest run scripts/live-1225/sorten.test.js --config scripts/live-1225/vitest.config.js
import fs from "node:fs"; import path from "node:path"; import { expect, it } from "vitest"; import { aktionenBalayen } from "../../src/modules/verlauf/__tests__/aktionen-balayage.js"; import { aktionLabel } from "../../src/modules/verlauf/aktionen.js"; import { ORT } from "../../src/modules/zwillingNeu/live/strom.js"; import { bereichKanon } from "../../src/modules/verlauf/bereiche.js"; import { SPUREN } from "../../src/lib/liveSpur1225.js";
it("die Sorten", () => {
  const r = aktionenBalayen(path.resolve("src")), live = new Map(Object.values(SPUREN).map(([d, a]) => [a, d]));
  const aus = r.codes.map((c) => { const m = [...new Set((r.quelle.get(c) || []).map((f) => (f.startsWith("modules/") ? f.split("/")[1] : f)))], d = [live.get(c), ...m].filter(Boolean).map((x) => bereichKanon(x)).find((x) => ORT[x]); return { aktion: c, wort: aktionLabel(c, (x) => x), modul: d || m[0] || null, haus: d ? ORT[d][1] : null }; });
  expect(aus.length).toBeGreaterThan(500); if (process.env.SORTEN) fs.writeFileSync(process.env.SORTEN, `[\n${aus.map((x) => JSON.stringify(x)).join(",\n")}\n]\n`); console.log("SORTEN", aus.length, "mit Haus", aus.filter((x) => x.haus).length);
});
