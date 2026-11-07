import { readFileSync } from "node:fs";
const S = process.argv[2];
const D = JSON.parse(readFileSync(`${S}/partage.json`, "utf8"));
const P = JSON.parse(readFileSync(`${S}/portes.json`, "utf8")).portes;
const s = new Set(D.flatMap((d) => d.portes.map((p) => p.tor)));
const zero = P.filter((p) => !p.ecrite && !p.dessein && p.groupe && !s.has(p.tor));
const PLAGE = { CET: "20261108204000-204499", S1: "20261108204500-204999", S2: "20261108205000-205499", S3: "20261108205500-205999" };
const BR = { CET: "coord/l4-cet-t24", S1: "(B l'ouvre)", S2: "(B l'ouvre)", S3: "(B l'ouvre)" };
const esc = (x) => String(x || "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim().slice(0, 90);
let md = "";
for (const l of ["CET", "S1", "S2", "S3"]) {
  const ds = D.filter((d) => d.lot === l); const n = ds.reduce((a, d) => a + d.portes.length, 0), f = ds.reduce((a, d) => a + d.f, 0);
  md += `\n### PAQUET ${l === "CET" ? "CET (le premier, en main chez CET)" : "CET-" + l} — ${n} portes, ${f} fautes\n\n`;
  md += `Domaines (entiers, à personne d'autre) : ${ds.map((d) => `\`${d.dom}\`${d.neu ? " (repris de " + d.neu + ")" : ""}`).join(", ")}.  \nMigrations : sous-plage ${PLAGE[l]} (aucune attendue : un gabarit n'en demande pas). Branche : ${BR[l]}.\n\n`;
  md += `| Porte | Domaine | Prérequis | Fautes | Cause au registre |\n|---|---|---|---:|---|\n`;
  for (const d of ds) for (const p of [...d.portes].sort((a, b) => b.fautes - a.fautes)) md += `| \`${p.tor}\` | ${d.dom} | ${p.groupe} | ${p.fautes} | ${esc(p.cause)} |\n`;
}
md += `\n### LES ${zero.length} PORTES « À COMBLER » DU REGISTRE QUI NE PORTENT PLUS AUCUNE FAUTE\n\nMotif mesuré : le juge ne leur rend plus aucun geste en « aucune recette » ni en « essai interdit sans ancre ». Elles ne vont à aucun paquet ; CET les sort du registre au prochain balayage, une par une, avec ce motif.\n\n`;
md += zero.map((p) => `\`${p.tor}\` (${p.groupe})`).join(", ") + "\n";
process.stdout.write(md);
const DS = JSON.parse(readFileSync(`${S}/dessein.json`, "utf8"));
process.stdout.write(`\n### LES ${DS.length} PORTES « PAR DESSEIN » QUI PORTENT ENCORE DES FAUTES\n\nElles ont déjà leur motif au registre (non jouables par dessein) : aucun paquet ne les prend. Leurs ${DS.reduce((a, g) => a + g.fautes, 0)} fautes sont des gestes du Drehbuch qui visent une porte qu'on ne joue pas à l'écran ; c'est au Drehbuch (K9) de les marquer, pas au catalogue.\n\n` + DS.map((g) => `\`${g.tor}\` (${g.fautes})`).join(", ") + "\n");
