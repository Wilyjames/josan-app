// Dresse le tableau de TOUTES les clauses numérotées du Wortlaut : numéro,
// date (lue dans la citation qui précède), titre (première ligne du bloc
// « [→ (N) … »), et la preuve selon WORTLAUT-ABDECKUNG (« sans preuve » pour
// les numéros que la couverture calculée liste comme tels). Lecture seule.
// 01.10.2026 : ce fichier RECOPIAIT le motif du registre, et le banc n°298 ⑭
// l'a dit (« le motif n'est écrit qu'à UN endroit »). Il lit désormais les
// marques par la seule implémentation de la maison, scripts/wortlaut-registre.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { eintragMarken } from "../wortlaut-registre.mjs";
const R = "C:/Users/wilfr/josan-app/";
const w = readFileSync(R + "docs/ANFORDERUNGEN-WORTLAUT.md", "utf8").replace(/\r/g, "");
const ab = readFileSync(R + "docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md", "utf8").replace(/\r/g, "");
// Les numéros sans preuve : la section « Les regles sans preuve » de la couverture.
const sect = ab.slice(ab.indexOf("## Les regles sans preuve"), ab.indexOf("## Les numeros ambigus"));
const sansPreuve = new Set([...sect.matchAll(/^(\d+) :/gm)].map((m) => Number(m[1])));
// Jusqu'où la couverture a regardé : le plus grand numéro qu'elle nomme. Au-delà,
// elle n'a rien mesuré, et son silence ne vaut pas une preuve.
const couvertJusque = Math.max(0, ...[...ab.matchAll(/\b(\d{2,4})\b/g)].map((m) => Number(m[1])).filter((n) => n >= 10 && n <= 999));
const lignes = w.split("\n");
// Les marques du registre, par numéro de ligne : la position rendue par
// eintragMarken est un index de caractère, et la suite du programme raisonne
// en lignes (la date se cherche au-dessus, le titre se poursuit en dessous).
const marken = new Map();
{
  let debut = 0;
  const debutDeLigne = lignes.map((L) => { const d = debut; debut += L.length + 1; return d; });
  for (const marke of eintragMarken(w)) {
    let lo = 0, hi = debutDeLigne.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (debutDeLigne[mid] <= marke.index) lo = mid; else hi = mid - 1; }
    if (!marken.has(lo)) marken.set(lo, marke);
  }
}
const rows = [];
for (let i = 0; i < lignes.length; i++) {
  const marke = marken.get(i);
  if (!marke) continue;
  const n = marke.nummer;
  // titre : jusqu'au premier point ou aux 110 premiers signes. Le titre
  // commence après la parenthèse qui ferme le numéro de la marque.
  const parenthese = lignes[i].indexOf(")");
  if (parenthese < 0) continue;
  let titre = lignes[i].slice(parenthese + 1).trim();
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
  // Un numéro postérieur à la couverture n'est NI prouvé NI sans preuve : il
  // n'a pas été mesuré. Le dire, plutôt que de le compter comme prouvé parce
  // qu'il manque dans une liste calculée avant lui.
  const preuve = n > couvertJusque ? "non mesurée (postérieure à la couverture)"
    : sansPreuve.has(n) ? "sans preuve au 30.09 22h48"
      : "prouvée (code, bancs ou dossier)";
  rows.push({ n, date, titre, preuve });
}
rows.sort((a, b) => a.n - b.n || 0);
// dédoublonner les numéros répétés (anciens numéros ambigus) en gardant la première
const vus = new Set(); const out = [];
for (const r of rows) { const k = r.n + "|" + r.titre; if (vus.has(k)) continue; vus.add(k); out.push(r); }
let md = "| N° | Date | Clause (titre) | Preuve |\n|---:|---|---|---|\n";
for (const r of out) md += `| ${r.n} | ${r.date} | ${r.titre.replace(/\|/g, "／")} | ${r.preuve} |\n`;
writeFileSync(process.argv[2], md);
console.log(out.length + " clauses, " + sansPreuve.size + " sans preuve : " + [...sansPreuve].join(", "));
