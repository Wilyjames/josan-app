import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
const min = {}; const put = (k, d) => { min[k] = Math.min(min[k] ?? 1e9, d); };
for (let rep = 0; rep < 8; rep++) {
  let t = performance.now(); alt._intern.historie(v); put("historie", performance.now() - t);
  for (const o of [{ stichtag: v.stichtag }, { stichtag: v.stichtag, testmodus: "aus", vorschlaege: "alle" }]) {
    const g = neu.rejoueSchritte(v, basis, o); let i = 0; const k = o.vorschlaege || "ein";
    for (;;) { const t = performance.now(); const r = g.next(); const d = performance.now() - t; const lab = i === 0 ? "setup+vorb" : (r.done ? "letzte" : (r.value === 0 && i > 1 ? "nach" + i : null)); if (lab) put(k + ":" + lab, d); else put(k + ":passMax?", 0); i++; if (r.done) break; }
  }
}
console.log(Object.entries(min).map(([k, d]) => `${k}=${d.toFixed(1)}`).join("  "));
