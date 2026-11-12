// =============================================================================
//  M3.audit-admin · 12.11.2026 — LA PORTE : rien ne part au dépôt tant qu'un nom de personne ou
//  une donnée de paie subsiste dans le JSON. À lancer APRÈS masquer.mjs et AVANT tout `git add`.
//  Sort 1 et nomme ce qui reste ; sort 0 et dit « porte franchie » si le fichier est propre.
//  Les noms de src/lib/demoData.js sont de VRAIS collègues (constat M3.audit-gf) : la porte est dure.
//  node porte.mjs <fichier.json> [<racine du worktree d'audit>]
//  node porte.mjs --texte <fichier.md|.txt> [<racine>]   — même garde sur un texte libre (RAPPORT, RENDU,
//    message) : un rapport n'est pas un JSON, mais il part au dépôt de la même façon. C'est par là que
//    j'ai laissé passer deux noms de collègues ; la porte couvre maintenant les deux portes d'entrée.
// =============================================================================
import fs from "node:fs";
import { nomsDe, motifDe, motifTexteDe } from "./noms.mjs";

const argv = process.argv.slice(2);
const MODE_TEXTE = argv[0] === "--texte";
if (MODE_TEXTE) argv.shift();
const [f, racine = process.cwd()] = argv;
if (!f) { console.error("usage : porte.mjs [--texte] <fichier> [racine]"); process.exit(2); }
const texte = fs.readFileSync(f, "utf8");
const doc = MODE_TEXTE ? null : JSON.parse(texte);

// 1. Les noms : la MÊME liste que le masqueur (noms.mjs), relue dans les sources mesurées.
//    Les deux ne peuvent donc pas diverger — ce que la porte garde, le masqueur l'a déjà remplacé.
let noms = [];
try { noms = nomsDe(racine); } catch (e) { console.error("PORTE FERMÉE : " + e.message); process.exit(1); }

const MOTIFS = [
  [/\b(?:Hr\.|Fr\.|Herr|Frau)\s+[A-ZÄÖÜ][a-zäöüß]+/g, "civilité + nom"],
  [/\b[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}\b/g, "adresse e-mail"],
  [/\b[A-Z]{2}\d{2}[\sA-Z0-9]{10,32}\b/g, "IBAN"],
  [/(?<![\d.])\b0\d{2,4}[\s/-]?\d{3,10}\b/g, "téléphone"],
];
const PAIE = /^(lohn|lohnauto|lohnmonat|loehne)(›|⧉|$)/;
const GUILLEMETS = /«\s[^»]*\s»/g;

// Le JSON : sous-chaîne, casse ignorée — la sonde colle les textes voisins et change la casse.
// Un texte écrit à la main : mot entier, casse respectée pour un nom d'un seul mot (motifTexteDe).
const motifs = noms.map((n) => (MODE_TEXTE ? motifTexteDe(n) : new RegExp(motifDe(n).source, "i")));
const restes = [];
const voir = (ou, s) => {
  if (typeof s !== "string") return;
  for (let i = 0; i < noms.length; i++) if (motifs[i].test(s)) restes.push(`${ou} : nom (motif ${i + 1}/${noms.length})`);
  for (const [re, quoi] of MOTIFS) for (const m of s.match(re) || []) restes.push(`${ou} : ${quoi} « ${m} »`);
};
if (MODE_TEXTE) {
  // un texte libre : chaque ligne est jugée pour elle-même, pour pouvoir nommer la ligne fautive
  const lignes = texte.split("\n");
  for (let i = 0; i < lignes.length; i++) voir(`${f}:${i + 1}`, lignes[i]);
} else
for (const c of doc.cases || []) {
  const paie = PAIE.test(c.ecran);
  voir(`écran ${c.ecran}`, c.ecran);
  voir(`erreur ${c.ecran}`, c.erreur);
  for (const d of c.defauts || []) {
    voir(`${c.ecran}/${d.critere}/mesure`, d.mesure);
    voir(`${c.ecran}/${d.critere}/sélecteur`, d.selecteur);
    if (paie) for (const g of String(d.mesure || "").match(GUILLEMETS) || [])
      if (g !== "« [masqué] »") restes.push(`écran de paie ${c.ecran} : texte non masqué ${g}`);
  }
}
if (!MODE_TEXTE) for (const e of doc.matrice?.ecrans || []) voir("matrice", e);

if (restes.length) {
  console.error(`PORTE FERMÉE : ${restes.length} reste(s) dans ${f} — rien ne part au dépôt.`);
  for (const r of restes.slice(0, 40)) console.error("  · " + r);
  if (restes.length > 40) console.error(`  … et ${restes.length - 40} autres`);
  process.exit(1);
}
console.log(`porte franchie : ${f} — 0 nom de personne, 0 contact${MODE_TEXTE ? "" : ", 0 texte de paie en clair"} (${noms.length} noms surveillés, relus dans ${racine}/src/lib).`);
