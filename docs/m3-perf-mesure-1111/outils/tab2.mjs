import fs from "node:fs";
const [a, b] = process.argv.slice(2);
const P = { einsatzleiter: "Dispo", verwaltung: "Büro", chefin: "GF" }, E = { team: "Team", stamm: "Stammdaten", material: "Material", plan: "Wochenplan", lohn: "Lohn" };
const lies = (d, f) => { try { const j = JSON.parse(fs.readFileSync(d + "/" + f)); return (j.ergebnisse || j)[0] || j; } catch { return null; } };
console.log("| écran | profil | menu ms | Ko gz avant menu (prod → +l-perf) | clic→dernier octet ms (prod → +l-perf) | req écran | doubles | nœuds | tâches longues n / max / Σ ms (CPU×4) |");
console.log("|---|---|---|---|---|---|---|---|---|");
for (const e of Object.keys(E)) for (const r of Object.keys(P)) {
  const x = lies(a, `${r}-${e}.json`), y = lies(b, `${r}-${e}.json`); if (!x) continue;
  const p = x.pfad, q = (y || {}).pfad || {};
  if ((p.pfad || []).join("").includes("introuvable")) { console.log(`| ${E[e]} | ${P[r]} | — | — | pas dans le menu du profil | — | — | — | — |`); continue; }
  console.log(`| ${E[e]} | ${P[r]} | ${x.menue_ms} | ${x.statik_kb_gz_bis_menue} → ${y ? y.statik_kb_gz_bis_menue : "?"} | ${p.ms_klick_bis_letztes} → ${q.ms_klick_bis_letztes ?? "?"} | ${p.req_schirm} | ${(p.doppelt || []).join(", ") || 0} | ${p.knoten} | ${p.lt_n} / ${p.lt_max} / ${p.lt_summe} |`);
}
