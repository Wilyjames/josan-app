// Dresse le tableau de TOUTES les clauses numérotées du Wortlaut : numéro,
// date (lue dans la citation qui précède), titre (première ligne du bloc
// « [→ (N) … »), et la preuve selon WORTLAUT-ABDECKUNG (« sans preuve » pour
// les numéros que la couverture calculée liste comme tels). Lecture seule.
import { readFileSync, writeFileSync } from "node:fs";
const R = "C:/Users/wilfr/josan-app/";
const w = readFileSync(R + "docs/ANFORDERUNGEN-WORTLAUT.md", "utf8").replace(/\r/g, "");
const ab = readFileSync(R + "docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md", "utf8").replace(/\r/g, "");
// Les numéros sans preuve : la section « Les regles sans preuve » de la couverture.
const sect = ab.slice(ab.indexOf("## Les regles sans preuve"), ab.indexOf("## Les numeros ambigus"));
const sansPreuve = new Set([...sect.matchAll(/^(\d+) :/gm)].map((m) => Number(m[1])));
const lignes = w.split("\n");
const rows = [];
for (let i = 0; i < lignes.length; i++) {
  const m = /^\[→ \((\d+)\) (.*)$/.exec(lignes[i]);
  if (!m) continue;
  const n = Number(m[1]);
  // titre : jusqu'au premier point ou aux 110 premiers signes
  let titre = m[2].trim();
  let j = i + 1;
  while (titre.length < 110 && j < lignes.length && !/^\[→/.test(lignes[j]) && lignes[j].trim() && !titre.includes(". ")) { titre += " " + lignes[j].trim(); j++; }
  titre = titre.replace(/\s+/g, " ");
  const point = titre.indexOf(". ");
  if (point > 20) titre = titre.slice(0, point + 1);
  if (titre.length > 140) titre = titre.slice(0, 137) + "…";
  titre = titre.replace(/\]$/, "");
  // date : dans les 6 lignes précédentes, « (jj.mm.2026 »
  let date = "";
  for (let k = i - 1; k >= Math.max(0, i - 8); k--) {
    const d = /\((\d{2}\.\d{2})\.2026/.exec(lignes[k]);
    if (d) { date = d[1]; break; }
  }
  if (!date) { // sinon le dernier en-tête « ## jj.mm.2026 »
    for (let k = i - 1; k >= 0; k--) { const d = /^## (\d{2}\.\d{2})\.2026/.exec(lignes[k]); if (d) { date = d[1]; break; } }
  }
  rows.push({ n, date, titre, preuve: sansPreuve.has(n) ? "sans preuve au 30.09 22h48" : "prouvée (code, bancs ou dossier)" });
}
rows.sort((a, b) => a.n - b.n || 0);
// dédoublonner les numéros répétés (anciens numéros ambigus) en gardant la première
const vus = new Set(); const out = [];
for (const r of rows) { const k = r.n + "|" + r.titre; if (vus.has(k)) continue; vus.add(k); out.push(r); }
let md = "| N° | Date | Clause (titre) | Preuve |\n|---:|---|---|---|\n";
for (const r of out) md += `| ${r.n} | ${r.date} | ${r.titre.replace(/\|/g, "／")} | ${r.preuve} |\n`;
writeFileSync(process.argv[2], md);
console.log(out.length + " clauses, " + sansPreuve.size + " sans preuve : " + [...sansPreuve].join(", "));
