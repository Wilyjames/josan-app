import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
const n2 = { werte: { ...basis.werte, einspruch_stunden: 12 }, stufen: basis.stufen };
for (let rep = 0; rep < 3; rep++) {
  let last = performance.now(); let max = 0; const big = [];
  const t0 = performance.now();
  // budget 0 : chaque pas mesuré via ruhe
  const r = await neu.simulierenZerlegt({ verlauf: v, alt: basis, neu: n2, stichtag: v.stichtag, budgetMs: 0, ruhe: async () => { const t = performance.now(); const d = t - last; if (d > max) max = d; if (d > 8) big.push(d.toFixed(1)); last = performance.now(); } });
  console.log("total", (performance.now() - t0).toFixed(0), "maxStep", max.toFixed(1), "big", big.join(","), r.abgebrochen);
}
