import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
for (let rep = 0; rep < 3; rep++) for (const o of [{}, { testmodus: "aus", vorschlaege: "alle" }]) {
  let t = performance.now();
  const g = neu.rejoueSchritte(v, basis, { stichtag: v.stichtag, ...o });
  let r = g.next(); const first = performance.now() - t; let max = 0; let n = 0; let last;
  for (;;) { const t1 = performance.now(); r = g.next(); const d = performance.now() - t1; n++; if (r.done) { last = d; break; } if (d > max) max = d; }
  console.log(JSON.stringify(o), "total", (performance.now() - t).toFixed(0), "first", first.toFixed(1), "maxPass", max.toFixed(1), "final", last.toFixed(1), n);
}
