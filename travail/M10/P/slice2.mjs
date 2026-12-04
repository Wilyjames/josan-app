import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
const n2 = { werte: { ...basis.werte, einspruch_stunden: 12 }, stufen: basis.stufen };
const cache = neu.altCacheNeu();
for (let rep = 0; rep < +(process.env.REPS || 5); rep++) {
  let last = performance.now(); let f = 0; let step = 0; const big = [];
  const t0 = performance.now();
  const r = await neu.simulierenZerlegt({ verlauf: v, alt: basis, neu: rep % 2 ? n2 : { ...n2, werte: { ...n2.werte, einspruch_stunden: 10 + rep } }, stichtag: v.stichtag, budgetMs: 0, cache,
    fortschritt: (x) => { f = x; },
    ruhe: async () => { const d = performance.now() - last; step++; if (d > 8) big.push(`${f}:${d.toFixed(1)}`); last = performance.now(); } });
  console.log("total", (performance.now() - t0).toFixed(0), "steps", step, "big", big.join(" "), r.abgebrochen);
}
