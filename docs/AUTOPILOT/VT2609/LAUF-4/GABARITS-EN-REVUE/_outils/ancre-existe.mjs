// « LA (iv) DE CETTE PORTE EST-ELLE MENACÉE PAR UN ANGLE MORT DU RELEVÉ ? » —
//   node _outils/ancre-existe.mjs <liste.json> [--md <sortie>]
//
// POURQUOI CET OUTIL EST ÉTROIT, ET CE QU'IL A REMPLACÉ. Premier essai (14.10) : chercher une ancre
// À PORTÉE DE L'APPEL de la porte. Il rendait « 37 portes ont une prise », et les DEUX arms étaient
// faux, vérifié sur deux cas :
//   · distanzRepository.setzen rendait « 26 prises » — c'étaient les ancres de sections VOISINES de
//     src/legacy/App.jsx (ln-klassisch-dossier, katalog.tor…), que la fenêtre de ±25 lignes attrape
//     dans un fichier de 22 000 lignes. Du bruit, pas une prise ;
//   · chatRepository.nachrichtZuruecknehmen rendait « aucun appelant d'écran », alors qu'elle est
//     appelée par src/modules/chat/hooks.js:62 — un HOOK, que le filtre « .jsx ou components/legacy »
//     écartait. Faux négatif de l'outil, et c'est très exactement l'angle mort (a) de K7.
// Publier ce tableau aurait fait SAUTER des trous réels à la fenêtre d'ancres : pire que le doublon
// qu'il devait éviter. Il a donc été jeté, et remplacé par ce qui suit.
//
// CE QUE CET OUTIL FAIT, ET RIEN DE PLUS. La fenêtre « Ancres d'app » a mesuré que le relevé de la
// maison (scripts/v10/lauf4/code-anker.mjs) ne lit pas deux écritures que le joueur résout pourtant
// (seite.mjs, selektorVon) : `data-testid={…}` INTERPOLÉ et `data-geste`. L'outil ne cherche donc pas
// l'ancre de la porte — il ne sait pas la trouver — il dit seulement : LE FICHIER QUE MA NOTE CITE
// contient-il une de ces écritures invisibles ? Si oui, ma (iv) a été établie sur une lecture aveugle
// de ce fichier, et elle doit être re-mesurée À LA MAIN avant qu'on pose quoi que ce soit. Si non,
// cet angle mort-là ne la menace pas — ce qui ne dit RIEN des trois autres de K7 (baril de
// ré-exports, onglets ma/… rabattus, écran en chargement paresseux), qui ne se mesurent qu'en
// résolvant l'arbre de rendu réel, ce que cet outil ne fait pas.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const R = process.cwd();
const REG = `${R}/scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`;

// Les deux écritures que le joueur résout et que le relevé ne voit pas.
const AVEUGLES = [[/data-testid=\{/g, "data-testid={…} interpolé"], [/data-geste[=\s]/g, "data-geste"]];
const CITATION = /((?:src\/)?[A-Za-z0-9_./-]*[A-Za-z0-9_-]\.(?:jsx|js)):\d+/g;

const txtReg = readFileSync(REG, "utf8").split("\n");
const noteDe = new Map();
for (const l of txtReg) { const m = /^\| `([^`]+)` \| *\d+ \| *[^|]*\|(.*)$/.exec(l); if (m) noteDe.set(m[1], m[2]); }

const portes = JSON.parse(readFileSync(arg("--portes") || args[0], "utf8"));
const lignes = []; let menacees = 0, saines = 0, sansCitation = 0;
for (const p of portes) {
  const note = noteDe.get(p.tor) || "";
  const chemins = [...new Set([...note.matchAll(CITATION)].map((m) => m[1]).filter((c) => c.startsWith("src/") && existsSync(join(R, c))))];
  if (!chemins.length) { sansCitation++; continue; }
  const trouve = [];
  for (const c of chemins) { const t = readFileSync(join(R, c), "utf8");
    for (const [re, nom] of AVEUGLES) { re.lastIndex = 0; const n = (t.match(re) || []).length; if (n) trouve.push(`${c} : ${n} × ${nom}`); } }
  if (trouve.length) { menacees++; lignes.push(`| \`${p.tor}\` | ${p.fautes} | ⚠ **à re-mesurer à la main** | ${trouve.slice(0, 3).join(" · ")} |`); }
  else saines++;
}
const txt = ["| Porte | Fautes | Verdict | L'écriture aveugle, dans le fichier que ma note cite |", "|---|---|---|---|", ...lignes].join("\n");
if (arg("--md")) writeFileSync(arg("--md"), txt + "\n");
console.log(`${portes.length} porte(s) du groupe IV · ${menacees} dont le fichier cité porte une écriture INVISIBLE au relevé (à re-mesurer à la main) · ${saines} que cet angle mort ne menace pas · ${sansCitation} sans citation src/ exploitable`);
if (!arg("--md")) console.log(txt);
