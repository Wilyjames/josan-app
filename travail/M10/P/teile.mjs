import fs from "node:fs";
const P = process.env.P;
const alt = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js");
const neu = await import("/home/user/wt-tempo/src/lib/zwilling/reglerSimulationSchnell.js");
const v = JSON.parse(fs.readFileSync(P + "/verlauf.json", "utf8"));
const { historie } = alt._intern;
const basis = { werte: alt.werteVon(v.einstellungen && v.einstellungen.werte), stufen: v.stufen || [] };
const n2 = { werte: { ...basis.werte, einspruch_stunden: 12 }, stufen: basis.stufen };
const e = neu.simuliereEinstellungSchnell(v, basis, n2, { stichtag: v.stichtag });
const x = neu.rejoueSchnell(v, n2, { stichtag: v.stichtag, testmodus: "aus", vorschlaege: "alle" });
for (let rep = 0; rep < 4; rep++) {
  const m = (f) => { const t = performance.now(); f(); return (performance.now() - t).toFixed(1); };
  const out = {};
  out.historie = m(() => historie(v));
  out.stufenWechsel = m(() => alt.stufenWechsel(v, basis, n2, { gesten: [...e.aktionen.alt, ...e.aktionen.neu] }));
  const g = e.geaendert.slice().reverse();
  out.sortGeaendert = m(() => g.sort((a, b) => a.schluessel.localeCompare(b.schluessel))) + "/" + g.length;
  out.aktionAus = m(() => x.aktionen.map((a) => ({ ...a })));
  out.json = m(() => JSON.stringify(e));
  console.log(JSON.stringify(out));
}
