// LE BRIEF DES ANCRES D'APP (groupe IV) — node _outils/ancres-app.mjs <liste.json> [--md <sortie>]
//
// Le groupe IV est le plus gros du reste : 152 portes qui attendent, chacune, qu'un élément de l'app
// porte une prise. Ce n'est pas du travail de catalogue, c'est du travail d'APP — et pour qu'une
// fenêtre d'ancres puisse le prendre sans refaire mon relevé, il lui faut le FICHIER, l'ÉLÉMENT et le
// NOM, pas une prose.
//
// L'outil lit le registre, extrait de chaque note ses citations `fichier:ligne`, et LES REDATE sur
// l'arbre courant : il rouvre le fichier à cette ligne et rend ce qu'elle porte AUJOURD'HUI. Une
// citation qui ne montre plus d'élément est dite datée plutôt que recopiée — c'est la leçon de mes
// propres notes, démenties trois fois en deux jours.
//
// LE NOM suit le schéma de K16 (docs/AUTOPILOT/VT2609/LAUF-4/K16-ANKER-SCHEMA.md) : L'ANCRE EST
// STABLE, L'IDENTITÉ EST À CÔTÉ. L'ancre nomme un CHAMP ou un GESTE — jamais un indice, un chiffre,
// une date, un nom propre ni un mot traduit — et ce qui désigne l'objet vit dans un attribut de
// donnée voisin. Le joueur vise les deux ensemble : [data-anker="<geste>"][data-<objet>="<id>"].
import { readFileSync, existsSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const R = process.cwd();
const REG = `${R}/scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`;

/** L'index des fichiers de src/, pour résoudre une citation nue (« VerwaltungBereich.jsx:1772 »). */
const index = new Map();
(function marche(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") marche(p); continue; }
    if (!/\.(jsx|js)$/.test(n)) continue;
    index.set(n, [...(index.get(n) || []), p.slice(R.length + 1)]);
  }
})(`${R}/src`);

const CITATION = /((?:src\/)?[A-Za-z0-9_./-]*[A-Za-z0-9_-]\.(?:jsx|js)):(\d+)(?:-(\d+))?/g;
/** Les lignes que porte une citation, redatées sur l'arbre courant. */
function redate(fichier, ligne) {
  let chemin = fichier.startsWith("src/") ? fichier : null;
  if (!chemin) { const base = fichier.split("/").pop(); const c = index.get(base) || []; chemin = c.length === 1 ? c[0] : (c[0] || null); }
  if (!chemin || !existsSync(join(R, chemin))) return { chemin, etat: "fichier introuvable" };
  const lignes = readFileSync(join(R, chemin), "utf8").split("\n");
  if (ligne > lignes.length) return { chemin, etat: `la ligne ${ligne} n'existe plus (${lignes.length} lignes)` };
  const txt = lignes[ligne - 1].trim();
  const porteurs = /<\s*(button|input|tr|td|div|span|label|section|li|a|select|textarea|JosanWahl|DatumFeld|StabilesFeld)\b|data-anker|data-testid|onClick|className=/i;
  return { chemin, etat: porteurs.test(txt) ? "élément" : "ne montre plus d'élément — à retrouver par son nom", txt: txt.slice(0, 150) };
}

/** Le nom proposé, au schéma de K16 : module . objet . geste, sans indice ni mot traduit. */
const kebab = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
function nomPropose(tor, chemin, ligneTxt = "") {
  const [objetRaw, methode] = String(tor).split(".");
  const m = /^src\/modules\/([^/]+)\//.exec(chemin || "");
  const modul = m ? m[1] : (/^src\/legacy\//.test(chemin || "") ? "app" : "lib");
  const objet = kebab(objetRaw.replace(/Repository$/, ""));
  // L'IDENTITÉ SE LIT DANS LE CODE QUAND IL LA DONNE DÉJÀ. React exige une `key` sur toute liste :
  // `key={box.key}` dit, noir sur blanc, par quoi la maison distingue ses cartes. Proposer
  // `data-<objet>-id` au hasard quand le code dit `box.key` ferait inventer une seconde identité
  // à côté de celle qui existe — et c'est exactement ce que le schéma de K16 interdit.
  const k = /\bkey=\{([^}]{1,40})\}/.exec(ligneTxt);
  const dejaLa = /\bdata-([a-z-]+)=/.exec(ligneTxt);
  if (dejaLa && !/^anker$|^testid$|^l$/.test(dejaLa[1])) return { anker: `${modul}.${objet}.${kebab(methode)}`, identite: `data-${dejaLa[1]} (déjà posé)` };
  if (k) { const v = k[1].trim(); return { anker: `${modul}.${objet}.${kebab(methode)}`, identite: `data-${objet}-key={${v}} (la clef React de la ligne)` }; }
  return { anker: `${modul}.${objet}.${kebab(methode)}`, identite: `data-${objet}-id` };
}

const portes = JSON.parse(readFileSync(arg("--portes") || args[0], "utf8"));
const txtReg = readFileSync(REG, "utf8").split("\n");
const noteDe = new Map();
for (const l of txtReg) { const m = /^\| `([^`]+)` \| *\d+ \| *[^|]*\|(.*)$/.exec(l); if (m) noteDe.set(m[1], m[2]); }

const parFichier = new Map();
let sansCitation = 0, datees = 0, vivantes = 0, ecartees = 0;
for (const p of portes) {
  const note = noteDe.get(p.tor) || "";
  const cits = [...note.matchAll(CITATION)];
  if (!cits.length) { sansCitation++; continue; }
  const vues = new Set();
  for (const c of cits) {
    const clef = `${c[1]}:${c[2]}`; if (vues.has(clef)) continue; vues.add(clef);
    const r = redate(c[1], Number(c[2]));
    if (!r.chemin) continue;
    // DEUX CITATIONS QUI NE SONT PAS DES DEMANDES D'ANCRE, et les laisser enverrait la fenêtre
    // d'ancres poser ce qui est déjà là :
    //  · la BOÎTE DE QUESTION partagée de la maison (`.frage-box` / `.frage-voll`) : les recettes la
    //    visent déjà par sa classe, elle est citée comme ÉTAPE du chemin, jamais comme trou ;
    //  · une ligne qui porte DÉJÀ `data-anker` ou `data-testid` : l'élément a sa prise.
    if (/^src\/components\/Bestaetigen\.jsx$/.test(r.chemin)) { ecartees++; continue; }
    if (/data-anker=|data-testid=/.test(r.txt || "")) { ecartees++; continue; }
    if (r.etat === "élément") vivantes++; else datees++;
    const n = nomPropose(p.tor, r.chemin, r.txt || "");
    const e = parFichier.get(r.chemin) || [];
    e.push({ tor: p.tor, fautes: p.fautes, ligne: Number(c[2]), etat: r.etat, txt: r.txt || "", ...n });
    parFichier.set(r.chemin, e);
  }
}
const fichiers = [...parFichier].map(([f, e]) => [f, e, e.reduce((a, b) => a + b.fautes, 0)]).sort((a, b) => b[2] - a[2]);
const out = [];
for (const [f, e, poids] of fichiers) {
  out.push(`### \`${f}\` — ${new Set(e.map((x) => x.tor)).size} porte(s), ${poids} fautes\n`);
  out.push("| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |");
  out.push("|---|---|---|---|---|");
  for (const x of e.sort((a, b) => a.ligne - b.ligne))
    out.push(`| ${x.ligne}${x.etat === "élément" ? "" : " ⚠"} | ${x.etat === "élément" ? `\`${x.txt.replace(/\|/g, "\\|")}\`` : `**${x.etat}**`} | \`${x.tor}\` (${x.fautes}) | \`${x.anker}\` | \`${x.identite}\` |`);
  out.push("");
}
const txt = out.join("\n");
if (arg("--md")) writeFileSync(arg("--md"), txt + "\n");
console.log(`${portes.length} porte(s) du groupe IV · ${fichiers.length} fichier(s) source · ${vivantes} citation(s) qui montrent encore un élément · ${datees} datée(s) · ${sansCitation} porte(s) sans aucune citation dans leur note · ${ecartees} citation(s) écartée(s) (boîte de question partagée, ou élément qui a déjà sa prise)`);
if (!arg("--md")) console.log(txt);
