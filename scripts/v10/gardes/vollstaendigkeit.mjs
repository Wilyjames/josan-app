// ============================================================
//  V10 · LE GARDE DE COMPLÉTUDE (REVIERE.md, loi de complétude).
//  Il ÉNUMÈRE mécaniquement ce que la fusion doit revendiquer, le
//  compare à la table de répartition, et rend ROUGE tant qu'un seul
//  élément est orphelin. Il est NÉ ROUGE, exprès : la complétude est un
//  état à conquérir par le travail de répartition, pas une affirmation.
//
//  Couvre aujourd'hui quatre gardes énumérables sans jugement :
//   G1  les TESTs 1..100 du ledger A (le niveau CLAUSE viendra avec la
//       rédaction des dossiers ; un test sans clauses réparties compte
//       orphelin) ;
//   G4  les entrées numérotées du Wortlaut ;
//   G6  les défauts n155..n<NNN> de la campagne ;
//   G7  les fins ouvertes de la v6 (lignes RESERVE de la RETEST-QUEUE) ;
//   G8  (04.09.2026, ronde 6) les portes d'ÉCRITURE sans appelant d'écran —
//       la première garde qui regarde le CODE et non une liste écrite.
//       Sa table ne vient pas de ZUTEILUNG.json : elle se calcule, par
//       scripts/v10/gardes/g8-bildschirm-je-tuer.mjs, et la tolérance des
//       portes internes se déclare avec son motif dans G8-BEKANNT.json.
//  G2 et G3 sont des lois de FORMULAIRE (vérifiées dossier par dossier
//  quand les dossiers existeront) ; G5 s'appuiera sur les balayages.
//
//  Table de répartition : docs/AUTOPILOT/V10/ZUTEILUNG.json
//    { "tests": {"38": "R7", ...}, "wortlaut": {"165": "R7", ...},
//      "defekte": {"n292": "R1", ...}, "reserven": {"l.164": "R11", ...} }
//
//  Usage : node scripts/v10/gardes/vollstaendigkeit.mjs
//  Sortie : docs/AUTOPILOT/V10/VOLLSTAENDIGKEIT.md + code de sortie.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
// Le motif du registre n'est écrit qu'à UN endroit (invariant du n°298,
// banc ⑭) : on IMPORTE l'autorité, on ne recopie pas sa regex.
import { pruefeRegister } from "../../wortlaut-registre.mjs";
// G8 (04.09.2026) : le scanner est un script PUR — il lit le dépôt, il
// n'écrit rien. On importe son verdict, on ne recopie pas sa règle.
import { pruefeG8 } from "./g8-bildschirm-je-tuer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const lire = (p) => readFileSync(join(repo, p), "utf8");

const zuteilungPfad = join(repo, "docs", "AUTOPILOT", "V10", "ZUTEILUNG.json");
const Z = existsSync(zuteilungPfad) ? JSON.parse(readFileSync(zuteilungPfad, "utf8")) : {};
const zt = (k) => Z[k] || {};

// G1 : les tests du corpus
const corpus = lire("docs/TEST-ULTIME-COMPLET.md");
const tests = [...new Set([...corpus.matchAll(/^# TEST (\d+) —/gm)].map((m) => m[1]))]
  .map(Number).sort((a, b) => a - b);

// G4 : les entrées numérotées du Wortlaut, par l'autorité unique
const entrees = [...new Set(pruefeRegister(lire("docs/ANFORDERUNGEN-WORTLAUT.md")).registre)]
  .sort((a, b) => a - b);

// G6 : les défauts nommés au ledger (n155 et au delà)
const ledger = lire("docs/TEST-ULTIME/SZENARIEN.md");
const defekte = [...new Set([...ledger.matchAll(/n°?(\d{3})\b/g)].map((m) => +m[1]))]
  .filter((n) => n >= 155).sort((a, b) => a - b).map((n) => `n${n}`);

// G7 : les fins ouvertes (lignes RESERVE de la file, identifiées par leur
// numéro de ligne du jour — la table les revendique par ce nom, et la
// rédaction des dossiers les recopiera verbatim avec leur condition).
// La CELLULE d'état fait foi, pas une chaîne au hasard : le statut est la
// 6e colonne, et il peut être paramétré (`RESERVE(compte)`, `RESERVE(r)`).
// Leçon du 28.08 : trois lignes RESERVE(compte), dont la P0 de la
// fermeture de paie, échappaient au filtre `| \`RESERVE\` |` nu. Les
// sous-réserves nichées dans des lignes CLOSED (ex. la RESERVE(r) du
// n°292) ne s'énumèrent pas ici : leurs dossiers de Reviere les portent.
// (Découper par | est un piège : des cellules portent des | littéraux et
// décalent les colonnes. On tient les DEUX formes exactes du statut : nue
// en cellule propre, ou paramétrée en tête de cellule.)
const file = lire("docs/TEST-ULTIME/RETEST-QUEUE.md").split("\n");
const reserven = [];
file.forEach((l, i) => {
  if (/\| `RESERVE` \|/.test(l) || /\| `RESERVE\([a-z0-9]+\)`/.test(l)) reserven.push(`l.${i + 1}`);
});

// G8 : un écran par porte (04.09.2026, ronde 6). LA PREMIÈRE GARDE QUI
// REGARDE LE CODE. G1/G4/G6/G7 énumèrent une dette ÉCRITE et demandent qui
// la reprend ; aucune ne voit une fonction d'écriture que personne ne peut
// déclencher. L'audit SZENARIEN-100-BILDSCHIRME du 04.09 en a relevé 86 —
// « le trou n'est pas dans les vues, il est dans les portes ». G8 les
// énumère mécaniquement : chaque méthode d'écriture d'un repository (et
// chaque porte d'écriture de src/lib) doit avoir un appelant d'écran, ou
// figurer dans G8-BEKANNT.json avec son motif écrit et son appelant
// interne VÉRIFIÉ. Sa table n'est pas ZUTEILUNG.json : elle se calcule.
const g8 = pruefeG8(repo);
const g8Table = {};
for (const k of g8.gruen) g8Table[k] = "écran";
for (const z of g8.gelb) g8Table[z.schluessel] = "écran (sans garde de rôle)";

const gardes = [
  { nom: "G1 · TESTs du ledger A", total: tests.map(String), table: zt("tests") },
  { nom: "G4 · entrées du Wortlaut", total: entrees.map(String), table: zt("wortlaut") },
  { nom: "G6 · défauts n155..n<NNN>", total: defekte, table: zt("defekte") },
  { nom: "G7 · fins ouvertes (RESERVE)", total: reserven, table: zt("reserven") },
  { nom: "G8 · portes d'écriture avec écran", total: g8.rot.map((r) => r.schluessel).concat(Object.keys(g8Table)), table: g8Table },
];

const jour = new Date().toISOString().slice(0, 10);
let rouge = false;
let md = `# V10 · ÉTAT DE LA COMPLÉTUDE (généré le ${jour})

Le garde énumère ce que la fusion doit revendiquer et le compare à la
table de répartition (ZUTEILUNG.json). ROUGE tant qu'un élément est
orphelin : la complétude se conquiert, elle ne s'affirme pas.

| garde | à revendiquer | revendiqués | orphelins | verdict |
|---|---|---|---|---|
`;
const details = [];
for (const g of gardes) {
  const orphelins = g.total.filter((x) => !g.table[x]);
  const v = orphelins.length === 0 && g.total.length > 0 ? "VERT" : "ROUGE";
  if (v === "ROUGE") rouge = true;
  md += `| ${g.nom} | ${g.total.length} | ${g.total.length - orphelins.length} | ${orphelins.length} | ${v} |\n`;
  if (orphelins.length) details.push(`## ${g.nom} : orphelins\n\n${orphelins.join(" · ")}\n`);
  console.log(`  ${v === "ROUGE" ? "ROUGE" : "vert "} ${g.nom} : ${g.total.length - orphelins.length}/${g.total.length} revendiqués`);
}
md += `\nG2 et G3 se vérifient dossier par dossier (formulaire) ; G5 par les
balayages, quand la répartition aura commencé.\n`;
// G8 rend deux choses de plus que son compte : la TOLÉRANCE refusée (une
// entrée de G8-BEKANNT.json qu'on ne peut pas vérifier ne protège rien) et
// le JAUNE (la porte a un écran, mais aucun de ses écrans ne consulte un
// droit). Le jaune ne rougit pas la garde : il nomme la file des rondes
// suivantes.
md += `\n**G8 · un écran par porte** — ${g8.zahlen.porten} portes d'écriture,`
  + ` ${g8.zahlen.rot} sans écran, ${g8.zahlen.gelb} sans garde de rôle chez l'appelant,`
  + ` ${g8.zahlen.toleriert} tolérées (${g8.bekanntPfad}).\n`;
if (g8.bekanntFehler.length)
  md += `\nTOLÉRANCES REFUSÉES (G8) :\n\n- ` + g8.bekanntFehler.join("\n- ") + "\n";
if (g8.rot.length)
  md += "\nPortes d'écriture SANS ÉCRAN (G8) :\n\n"
    + g8.rot.map((r) => "- `" + r.schluessel + "` — " + r.wo).join("\n") + "\n";
md += "\n" + details.join("\n");
// 03.09.2026 (soir, Supervision, K-1750) — LE GARDE N'EFFACE PLUS L'ANNEXE.
// Il ecrivait le document ENTIER par un writeFileSync, sans relire ce qui
// existait : QUATRE fois dans la seule journee du 03.09 (01h43, tick
// docs-digest-bilan, K-1750 a 16h45, couloir C a 21h05) la prose posee a
// la main sous le tableau a ete detruite — 275 lignes la derniere fois —
// puis restauree a la main depuis HEAD. Mesurer honnetement la completude
// ne doit pas coûter l'annexe. Desormais : le garde ecrit SON en-tete et
// SA table, puis RECOLLE telle quelle la queue humaine, reperee par le
// premier marqueur de niveau document (un commentaire HTML ou un `---`
// en colonne 0) — meme geste que wortlaut-abdeckung.mjs.
const bericht = join(repo, "docs", "AUTOPILOT", "V10", "VOLLSTAENDIGKEIT.md");
let schwanz = "";
try {
  const alt = readFileSync(bericht, "utf8").split("\n");
  const ab = alt.findIndex((l) => l.startsWith("<!--") || l === "---");
  if (ab >= 0) schwanz = "\n" + alt.slice(ab).join("\n");
} catch {
  // premiere ecriture : il n'y a pas encore de queue a preserver.
}
writeFileSync(bericht, md + schwanz);
console.log(`\nCOMPLÉTUDE: ${rouge ? "ROUGE" : "VERTE"}. Rapport: docs/AUTOPILOT/V10/VOLLSTAENDIGKEIT.md`);
process.exitCode = rouge ? 1 : 0;
