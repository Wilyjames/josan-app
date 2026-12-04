import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
const n2 = { werte: { ...basis.werte, einspruch_stunden: 12 }, stufen: basis.stufen };
let label = "";
function* rejeu(x, roh, o) { let i = 0; label = `r${o.testmodus}/${o.vorschlaege || "-"}:setup`; const g = neu.rejoueSchritte(x, roh, o);
  for (;;) { const r = g.next(); if (r.done) { label = `r${o.testmodus}/${o.vorschlaege || "-"}:post`; return r.value; } yield r.value; i++; label = `r${o.testmodus}/${o.vorschlaege || "-"}:pass${i}`; } }
for (let rep = 0; rep < 3; rep++) {
  const big = [];
  for (const gen of [neu.simuliereEinstellungSchritte(v, basis, n2, { stichtag: v.stichtag }, rejeu), neu.simuliereEchtbetriebSchritte(v, basis, n2, { stichtag: v.stichtag }, rejeu)]) {
    label = "start";
    for (;;) { const l = label; const t = performance.now(); const r = gen.next(); const d = performance.now() - t; if (d > 6) big.push(`${r.done ? "END(" + l + ")" : l}=${d.toFixed(1)}`); if (r.done) break; }
  }
  console.log(big.join("  "));
}
