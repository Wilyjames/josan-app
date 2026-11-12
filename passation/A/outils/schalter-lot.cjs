// usage: node schalter-lot.cjs <staging|production> <LOT> [--nur nr,nr]
const { execFileSync } = require("child_process");
const fs = require("fs");
const [, , welt, lot, opt, nurArg] = process.argv;
const S = process.env.PASSATION_OUTILS;
const j = JSON.parse(fs.readFileSync(S + "/LOTS.json", "utf8"));
let liste = j[lot]; if (!Array.isArray(liste)) { console.error("lot inconnu"); process.exit(2); }
if (opt === "--nur") { const n = nurArg.split(",").map(String); liste = liste.filter((e) => n.includes(String(e.nr))); }
function sql(q) {
  const out = execFileSync("node", ["scripts/v10/balayage/sql-mondes.mjs", welt, q], { cwd: process.env.REPO, encoding: "utf8" });
  const a = out.lastIndexOf("["); const arr = JSON.parse(out.slice(a));
  return arr;
}
const wert = (q) => { const r = sql(q); return r.length ? String(Object.values(r[0])[0]) : "∅"; };
for (const e of liste) {
  const vor = wert(e.beweis_sql);
  if (vor === String(e.beweis_nachher_erwartet)) { console.log(`#${e.nr} ${e.schluessel} : DÉJÀ (${vor})`); continue; }
  if (vor !== String(e.beweis_vorher_erwartet)) { console.log(`#${e.nr} ${e.schluessel} : STOP avant (lu ${vor}, attendu ${e.beweis_vorher_erwartet})`); process.exit(1); }
  sql(e.ein_sql.trim().replace(/;?\s*$/, "") + " returning 1 as ok");
  const nach = wert(e.beweis_sql);
  if (nach !== String(e.beweis_nachher_erwartet)) { console.log(`#${e.nr} ${e.schluessel} : STOP après (lu ${nach}, attendu ${e.beweis_nachher_erwartet}) — RETOUR`); sql(e.zurueck_sql); process.exit(1); }
  console.log(`#${e.nr} ${e.schluessel} : EIN (${vor} → ${nach})`);
}
console.log(`LOT ${lot} ${welt} FINI`);
