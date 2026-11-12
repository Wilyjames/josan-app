import fs from "node:fs";
const B = process.argv[2];
const P = { einsatzleiter: "Dispo", verwaltung: "Büro", chefin: "GF" }, E = { team: "Team", stamm: "Stammdaten", material: "Material", plan: "Wochenplan", lohn: "Lohn" };
const med = (a) => { const v = a.filter((x) => typeof x === "number").sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : "—"; };
const lies = (l, r, e) => { try { const j = JSON.parse(fs.readFileSync(`${B}/l${l}/${r}-${e}.json`)); return (j.ergebnisse || [j])[0]; } catch { return null; } };
console.log("| écran | profil | menu ms (méd. 3) | clic→dernier octet ms (méd. 3) [3 valeurs] | req écran | doubles | nœuds | tâches longues n / max / Σ ms (méd.) | fremd |");
console.log("|---|---|---|---|---|---|---|---|---|");
for (const e of Object.keys(E)) for (const r of Object.keys(P)) {
  const x = [1, 2, 3].map((l) => lies(l, r, e)).filter(Boolean); if (!x.length) continue;
  const p = x.map((y) => y.pfad || {});
  if ((p[0].pfad || []).join("").includes("introuvable")) { console.log(`| ${E[e]} | ${P[r]} | ${med(x.map((y) => y.menue_ms))} | pas dans le menu du profil | — | — | — | — | ${x.reduce((s, y) => s + (y.fremd || 0), 0)} |`); continue; }
  const k = p.map((q) => q.ms_klick_bis_letztes);
  console.log(`| ${E[e]} | ${P[r]} | ${med(x.map((y) => y.menue_ms))} | ${med(k)} [${k.join(", ")}] | ${p[0].req_schirm} | ${(p[0].doppelt || []).join(", ") || 0} | ${p[0].knoten} | ${med(p.map((q) => q.lt_n))} / ${med(p.map((q) => q.lt_max))} / ${med(p.map((q) => q.lt_summe))} | ${x.reduce((s, y) => s + (y.fremd || 0), 0)} |`);
}
