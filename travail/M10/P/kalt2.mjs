import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
globalThis.__go = true;
const g = neu.rejoueSchritte(v, basis, { stichtag: v.stichtag });
const t = performance.now(); g.next(); console.log("erster", (performance.now() - t).toFixed(1));
