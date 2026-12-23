// MA-1 · 23.12.2026 — die Liste der Bildschirme und Gesten, aus dem CODE gerechnet (nicht aus dem Gedächtnis) : jeder onClick/onSubmit und
// jeder data-anker der Dateien von « Meine Arbeit ».  node scripts/ma-arbeit-1223/inventar.mjs
import fs from "node:fs"; import path from "node:path";
const O = { Anmeldung: ["src/AuthGate.jsx"], Heute: ["src/modules/ma-design/MaHeute.jsx", "src/modules/ma-design/MaLage.jsx", "src/modules/maHeute/components", "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx"],
  Plan: ["src/modules/maDesign2/plan"], Team: ["src/modules/maTeamB1"] };
const alle = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter((x) => !/^__/.test(x)).flatMap((x) => alle(path.join(p, x))) : /\.jsx$/.test(p) ? [p] : []);
for (const [schirm, wo] of Object.entries(O)) { const d = wo.flatMap(alle); let gesten = 0; const anker = new Set();
  for (const f of d) { const s = fs.readFileSync(f, "utf8"); gesten += (s.match(/\bon(Click|Submit|Change)=\{/g) || []).length; for (const m of s.matchAll(/data-anker="([^"]+)"/g)) anker.add(m[1]); }
  console.log(`${schirm} · ${d.length} Dateien · ${gesten} Gesten im Code · ${anker.size} Anker : ${[...anker].sort().join(" ")}`); }
