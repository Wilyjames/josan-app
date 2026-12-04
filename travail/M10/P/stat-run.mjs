import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import(P + "/stat.mjs");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
for (const o of [{}, { testmodus: "aus", vorschlaege: "keine" }, { testmodus: "aus", vorschlaege: "alle" }]) {
  for (const k in neu.STAT) neu.STAT[k] = 0;
  const t = performance.now();
  const r = neu.rejoueSchnell(v, basis, { stichtag: v.stichtag, ...o });
  const S = neu.STAT; console.log(JSON.stringify(o), (performance.now() - t).toFixed(0), "ms", Object.fromEntries(Object.entries(S).map(([k, x]) => [k, Math.round(x / S.n)])), r.aktionen.length);
}
