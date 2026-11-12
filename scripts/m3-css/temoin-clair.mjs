// =============================================================================
//  LE TROISIÈME TÉMOIN — écrit par M3.audit-dispo, versé par M3.audit-admin le 12.11.2026.
//  Les deux autres témoins vérifient que la porte FERME. Celui-ci vérifie ce qu'elle LAISSE.
//  POURQUOI IL EXISTE : le jour où les deux portes se sont mises à partager la même liste et le
//  même code, elles ont cessé de se rattraper. Avant, leur DÉSACCORD servait de contrôle — l'une
//  fermait, l'autre ouvrait, et on cherchait laquelle avait raison. Ce contrôle a disparu.
//  Ce témoin est le seul qui reste indépendant : il relit la SORTIE au lieu de redemander à la
//  porte si elle est contente.
//
//  TROIS LIMITES, dites par son auteur, à ne pas effacer :
//   1. il ne voit qu'un nom en DEUX MOTS séparés par une espace. Un nom seul, ou COLLÉ, lui
//      échappe — c'est le quatrième angle, et il reste ouvert : aucun des trois témoins ne le
//      couvre. Trois témoins ne font pas une preuve ; il y a trois angles et un trou connu.
//   2. il lève beaucoup de libellés allemands (8 sur 9 chez dispo, 12 sur 14 chez admin). C'est
//      voulu, mais ça veut dire qu'il SE LIT — il ne se branche pas sur un banc rouge/vert.
//   3. il sort 1 dès qu'une forme reste À REGARDER, même quand le verdict humain sera « ce n'est
//      pas une personne ». Un témoin qui conclut tout seul est un témoin qu'on cesse de lire.
//
//  CAS CONNU DE LA SONDE, pour que les cinq profils ne le rejugent pas chacun à neuf :
//  la sonde RECOLLE deux libellés voisins dans un même texte mesuré. dispo et admin ont sorti
//  LA MÊME CHAÎNE sur LE MÊME écran (dokumentation) — « Archiv der Dokumentationen Nummer »,
//  et « Schwellen der Auffälligkeiten Standard » chez admin. Deux profils indépendants, même
//  résultat : ce n'est pas une particularité des données, c'est l'instrument. Un nom vraiment
//  composé À L'AFFICHAGE serait, lui, un vrai risque — c'est la seule forme qu'une liste de noms
//  ne peut pas attraper, puisqu'elle n'existe dans aucun fichier. Ne pas confondre les deux.
//
//    node scripts/m3-css/temoin-clair.mjs <profil.json masqué> <racine du worktree d'audit>
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [src, racine = "."] = process.argv.slice(2);
if (!src) { console.error("usage : temoin-clair.mjs <profil.json> <racine>"); process.exit(2); }
const d = JSON.parse(fs.readFileSync(src, "utf8"));
const CLEFS = "(name|vorname|nachname|anzeigeName|voll|person|mitarbeiter|kontakt|melder|empfaenger|absender)";
const court = (f) => f.replace(/([A-ZÄÖÜ][a-zäöüß])[a-zäöüß]+/g, "$1…");

const formes = new Set();
for (const c of d.cases || []) for (const x of c.defauts || []) {
  const m = String(x.mesure || "").match(/«([^»]*)»/);
  if (!m) continue;
  for (const g of m[1].matchAll(/\b([A-ZÄÖÜ][a-zäöüß]{2,})\s+([A-ZÄÖÜ][a-zäöüß]{2,})\b/g)) formes.add(g[0]);
}
const fichiers = (motif, litteral) => { try { return execFileSync("git", ["-C", racine, "grep", "-l", litteral ? "-F" : "-E", motif, "--", "src"], { encoding: "utf8" }).split("\n").filter(Boolean); } catch { return []; } };
const compte = (motif) => { try { return execFileSync("git", ["-C", racine, "grep", "-hoE", motif, "--", "src"], { encoding: "utf8" }).split("\n").filter(Boolean).length; } catch { return 0; } };

let aRegarder = 0;
for (const f of [...formes].sort()) {
  const tous = fichiers(f, true);
  const horsDemo = tous.filter((p) => !/demo|Demo|fixtures?/.test(p));
  if (horsDemo.length) { console.log(`  libellé de l'app  ${court(f).padEnd(14)} (${horsDemo.length} fichier(s) hors démo)`); continue; }
  const [a, b] = f.split(/\s+/);
  const na = compte(`${CLEFS}\\s*:\\s*"[^"]*${a}[^"]*"`), nb = compte(`${CLEFS}\\s*:\\s*"[^"]*${b}[^"]*"`);
  const banal = compte(`"[^"]*${b}[^"]*"`);
  aRegarder++;
  console.log(`  À REGARDER        ${court(f).padEnd(14)} absente de src · 1er mot dans un champ de nom : ${na} · 2e : ${nb} · 2e mot comme chaîne quelconque : ${banal}`);
}
console.log(`témoin « en clair » : ${formes.size} forme « Mot Mot » dans les textes peints · ${formes.size - aRegarder} libellé(s) de l'app · ${aRegarder} à regarder`);
if (aRegarder) process.exit(1);
