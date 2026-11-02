import { readFileSync, writeFileSync } from "node:fs";
const S = process.argv[2];
const P = JSON.parse(readFileSync(`${S}/classes.json`, "utf8"));
// modules entiers, répartis au moins-chargé en TRAVAIL (A+B) puis en nombre
const mods = new Map();
for (const p of P) { const m = mods.get(p.module) || { nom: p.module, portes: [], ab: 0 }; m.portes.push(p); if (p.classe !== "C") m.ab++; mods.set(p.module, m); }
const liste = [...mods.values()].sort((a, b) => b.ab - a.ab || b.portes.length - a.portes.length);
const paq = [{ nom: "CET-S1", mods: [], ab: 0, n: 0 }, { nom: "CET-S2", mods: [], ab: 0, n: 0 }, { nom: "CET-S3", mods: [], ab: 0, n: 0 }];
for (const m of liste) { paq.sort((a, b) => (a.ab / 70 * 0.6 + a.n / 359 * 0.4) - (b.ab / 70 * 0.6 + b.n / 359 * 0.4)); paq[0].mods.push(m); paq[0].ab += m.ab; paq[0].n += m.portes.length; }
paq.sort((a, b) => a.nom.localeCompare(b.nom));
const esc = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
const CAUSE = { i: "(i) la valeur ne se construit pas", ii: "(ii) la clef manque au geste — K4", iii: "(iii) plusieurs chemins d'écran selon la variante — K4", iv: "(iv) l'objet n'a ni ancre ni id — l'app", v: "(v) aucun appelant d'écran", vi: "(vi) autre, à instruire" };
let md = "";
for (const q of paq) {
  const tous = q.mods.flatMap((m) => m.portes);
  const A = tous.filter((p) => p.classe === "A").sort((a, b) => b.fautes - a.fautes);
  const B = tous.filter((p) => p.classe === "B").sort((a, b) => b.fautes - a.fautes);
  const C = tous.filter((p) => p.classe === "C");
  md += `\n### PAQUET ${q.nom} — ${tous.length} portes, dont **${A.length + B.length} à travailler** (${A.length} levées, ${B.length} candidates) et ${C.length} motivées\n\n`;
  md += `**Modules (entiers, à personne d'autre)** : ${q.mods.map((m) => `\`${m.nom}\``).join(", ")}.\n\n`;
  md += `#### ${q.nom} · À ÉCRIRE — prérequis LEVÉ (${A.length})\n\n| Porte | Gr. | Fautes | Pourquoi elle est libre AUJOURD'HUI |\n|---|---|---|---|\n`;
  for (const p of A) md += `| \`${p.tor}\` | ${p.groupe} | ${p.fautes} | ${esc(p.motif)} |\n`;
  if (!A.length) md += `| — | | | aucune porte de ce paquet n'a son prérequis levé ce jour |\n`;
  md += `\n#### ${q.nom} · À RELIRE, PUIS ÉCRIRE OU MOTIVER — candidates mesurées (${B.length})\n\nLa recette du registre bute sur une valeur de remplacement, mais l'eingabe porte AUJOURD'HUI une clef que l'écran montre. Ouvre le fichier cité au registre : si la ligne rend cette valeur, vise par elle ; sinon, rends le motif. **Une candidate n'est pas une promesse.**\n\n| Porte | Gr. | Fautes | La clef visible mesurée dans l'eingabe |\n|---|---|---|---|\n`;
  for (const p of B) md += `| \`${p.tor}\` | ${p.groupe} | ${p.fautes} | ${esc((p.visibles || []).slice(0, 5).map((k) => "`" + k + "`").join(", "))} |\n`;
  if (!B.length) md += `| — | | | aucune |\n`;
  md += `\n#### ${q.nom} · NON ATTRIBUÉES — leur motif (${C.length})\n\n`;
  const parCause = new Map();
  for (const p of C) { const k = p.motif; const e = parCause.get(k) || []; e.push(p); parCause.set(k, e); }
  for (const [motif, ps] of [...parCause.entries()].sort((a, b) => b[1].length - a[1].length)) {
    md += `- **${esc(motif)}** — ${ps.length} : ${ps.sort((a, b) => b.fautes - a.fautes).map((p) => `\`${p.tor}\` (${p.fautes})`).join(", ")}\n`;
  }
}
writeFileSync(`${S}/paquets.md`, md);
console.log(paq.map((q) => `${q.nom} : ${q.n} portes, ${q.ab} à travailler, ${q.mods.length} modules`).join("\n"));
console.log("total", paq.reduce((s, q) => s + q.n, 0), "· lignes", md.split("\n").length);
