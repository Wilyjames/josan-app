import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import(P + "/stat.mjs");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
for (let rep = 0; rep < 2; rep++) for (const o of [{}, { testmodus: "aus", vorschlaege: "alle" }]) {
  neu.STAT.fill(0);
  const t = performance.now();
  neu.rejoueSchnell(v, basis, { stichtag: v.stichtag, ...o });
  console.log(JSON.stringify(o), (performance.now() - t).toFixed(0), "ms", ["entsch","mensch","b","c","d","f","g","ja"].map((k, i) => k + ":" + neu.STAT[i].toFixed(0)).join(" "));
}
