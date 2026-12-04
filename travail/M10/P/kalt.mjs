import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
let t = performance.now(); alt._intern.historie(v); const h = performance.now() - t;
t = performance.now(); alt._intern.kalender(v.feiertage); const k = performance.now() - t;
const g = neu.rejoueSchritte(v, basis, { stichtag: v.stichtag });
t = performance.now(); g.next(); const s = performance.now() - t;
const d = []; for (let i = 0; i < 40; i++) { t = performance.now(); g.next(); d.push((performance.now() - t).toFixed(1)); }
console.log({ historieKalt: h.toFixed(1), kalender: k.toFixed(1), ersterSchritt: s.toFixed(1), passes: d.join(",") });
