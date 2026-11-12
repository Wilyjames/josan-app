// ============================================================
//  V10 · BALAYAGE FAMILLE (ii) — « une valeur que personne ne lit »
//  (KONZEPT-V10.md, chapitre 4.3). Cherche mécaniquement les exports de
//  src/ qu'aucun fichier de production n'importe ni n'utilise.
//
//  HONNÊTETÉ DU PROCÉDÉ : heuristique textuelle. Un usage dynamique,
//  une ré-exportation ou une convention inhabituelle peuvent produire un
//  faux positif. Les résultats sont des CANDIDATS à instruire, jamais
//  des verdicts — la leçon du garde-fou qui cache le manque, et celle
//  du Wortlaut 158 (le réglage ÜZ ressemble à du code mort et il est
//  VOULU), s'appliquent à chaque ligne du rapport.
//
//  NE PAS CONFONDRE DEUX « 158 » (précision du 03.09.2026, la garde n158
//  ayant été élargie le 02.09 à TOUS les repositories avec sa liste
//  BEKANNT) : le « Wortlaut 158 » cité ci-dessus est l'entrée 158 de
//  docs/ANFORDERUNGEN-WORTLAUT.md (ligne 644 : le réglage ÜZ % et la
//  colonne ÜZ RESTENT) ; la garde n158, elle, est le banc
//  src/__tests__/n158-kein-akt-ohne-spur.test.js (aucune écriture sans
//  Verlauf). Ce balayage parle du premier, jamais du second.
//
//  ÉTAT MESURÉ (03.09.2026, après les 15 agents qui ont posé les 31 règles
//  tranchées par le propriétaire ; refait, jamais recopié) : 2057 exports lus dans
//  293 fichiers de production — 407 candidats sans lecteur de production
//  hors de leur propre fichier, dont 95 que pas même un banc ne nomme.
//  Bancs ordinaires : 673 ; bancs d'agents : 118 (c'étaient 100 — la vague
//  des 42 en a laissé dix-huit de plus). Les règles du matin ont donc
//  ajouté 17 exports et 7 candidats : une règle posée fait naître des
//  fonctions dont l'appelant n'existe pas encore, et c'est exactement ce
//  que cette colonne sert à ne pas oublier.
//
//  Usage  : node scripts/v10/balayage/familie-ii.mjs [--sortie <chemin.md>]
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-II.md
//           (--sortie permet d'écrire ailleurs pour vérifier l'outil sans
//            toucher au rapport suivi — ajouté le 03.09.2026)
// ============================================================

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SRC = join(repo, "src");

// 03.09.2026 — le rapport pouvait mourir d'un ENOENT APRÈS tout le
// travail (docs/AUTOPILOT/V10 absent sur un dépôt fraîchement cloné).
// La destination est choisie et créée AVANT la mesure.
const argSortie = process.argv.indexOf("--sortie");
const SORTIE = argSortie > -1 && process.argv[argSortie + 1]
  ? process.argv[argSortie + 1]
  : join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-II.md");
mkdirSync(dirname(SORTIE), { recursive: true });

// 03.09.2026 — la marche suivait les liens symboliques (statSync les
// résout) : un lien qui remonte fabrique une descente sans borne. On lit
// le type donné par le répertoire lui-même, on saute les liens et les
// dossiers cachés. Effet second : un statSync de moins par entrée.
const fichiers = [];
(function marcher(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (e.isSymbolicLink()) continue;
    if (e.name.startsWith(".")) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") marcher(p); }
    else if (e.isFile() && /\.(js|jsx)$/.test(e.name)) fichiers.push(p);
  }
})(SRC);

// 03.09.2026, FAIT MESURÉ : src/i18n.auto.js pèse 1,79 Mo de catalogue
// GÉNÉRÉ. Les deux familles sœurs (i et iii) l'écartaient déjà ; celle-ci
// le lisait, avec deux dégâts. Premier, le pire pour un balayage qui
// cherche du code mort : un mot du catalogue qui tombe sur un nom
// d'export le fait passer pour LU — le candidat mort disparaît du
// rapport (faux négatif silencieux). Second : 1,79 Mo balayé une fois
// par export, soit des gigaoctets de lecture pour rien. Écarté des deux
// listes, production comme bancs.
const estGenere = (p) => /i18n\.auto/.test(p);
const estTest = (p) => /__tests__|\.test\./.test(p);
// Les tests des 32 agents de mesure (nuit du 02.09) : ils prouvent un
// défaut par it.fails(...) et se retournent en it(...) à la réparation.
// Un export dont le SEUL lecteur est un agenten-* n'est pas une « surface
// de test légitime » : c'est un échafaudage de campagne, qui partira avec
// elle. La colonne le dit maintenant séparément.
const estAgent = (p) => /^agenten-.*\.test\.js$/.test(basename(p));

const production = fichiers.filter((p) => !estTest(p) && !estGenere(p));
const bancs = fichiers.filter((p) => estTest(p) && !estGenere(p) && !estAgent(p));
const agenten = fichiers.filter((p) => estTest(p) && !estGenere(p) && estAgent(p));

// Les exports déclarés, fichier par fichier. « var » et « function* »
// ajoutés le 03.09 : ils étaient invisibles au balayage. Restent hors de
// portée, et c'est dit dans le rapport : export default, export { … },
// export * from, et les déclarations déstructurées.
const RE_EXPORT = /export\s+(?:async\s+)?(?:function\s*\*?|const|let|var|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
const declarations = [];
for (const f of production) {
  const texte = readFileSync(f, "utf8");
  for (const m of texte.matchAll(RE_EXPORT)) {
    declarations.push({ nom: m[1], fichier: f });
  }
}

// 03.09.2026 — DEUX DÉFAUTS DE L'INSTRUMENT RÉPARÉS ICI.
//
// (a) LE NOM ÉTAIT COLLÉ DANS UNE RegExp SANS ÉCHAPPEMENT. Un export
//     nommé « $quelquechose » (identifiant parfaitement légal en JS)
//     produisait le motif « …$quelquechose… » où le $ vaut « fin de
//     ligne » : plus aucun fichier ne pouvait correspondre, et l'export
//     ressortait ACCUSÉ de n'avoir aucun lecteur. Une accusation fausse
//     née de l'outil, pas de l'application.
//
// (b) LE COÛT ÉTAIT LE PRODUIT DES DEUX TAILLES : une RegExp relancée
//     sur le TEXTE ENTIER de chaque fichier, pour chaque export — plus
//     de deux millions de balayages de fichiers complets.
//
// La réparation supprime les deux d'un coup : chaque fichier est
// tokenisé UNE fois en son ensemble d'identifiants, puis on ne fait plus
// que des appartenances. Le motif de tokenisation garde exactement la
// règle d'origine — le point interdit avant le nom, pour qu'un accès de
// membre « objet.nom » ne compte pas comme une lecture de « nom ».
const RE_JETON = /(?<![A-Za-z0-9_$.])[A-Za-z_$][A-Za-z0-9_$]*/g;
const jetons = new Map();
for (const f of [...production, ...bancs, ...agenten]) {
  // Le texte n'est pas gardé : seul l'ensemble des identifiants survit.
  jetons.set(f, new Set(readFileSync(f, "utf8").match(RE_JETON) ?? []));
}

const compterLecteurs = (nom, sauf, liste) => {
  let n = 0;
  for (const f of liste) {
    if (f === sauf) continue;
    if (jetons.get(f).has(nom)) n++;
  }
  return n;
};

const candidats = [];
for (const d of declarations) {
  const prod = compterLecteurs(d.nom, d.fichier, production);
  if (prod > 0) continue;
  candidats.push({
    nom: d.nom,
    fichier: relative(repo, d.fichier).replaceAll("\\", "/"),
    banc: compterLecteurs(d.nom, d.fichier, bancs),
    agent: compterLecteurs(d.nom, d.fichier, agenten),
  });
}
candidats.sort((a, b) => a.fichier.localeCompare(b.fichier) || a.nom.localeCompare(b.nom));

// Le jour se lit à l'horloge, jamais en dur (v10.keine-sonde-friert-ein-datum-ein).
//
// 03.09.2026, DÉFAUT VU EN DIRECT : toISOString() rend la date UTC. La
// ronde a régénéré ce rapport à 01h44 heure de Berlin (UTC+2) et l'a
// daté « 2026-09-02 » — la veille. Un balayage de nuit se relit toujours
// le lendemain matin ; daté d'hier, il se fait prendre pour la mesure
// d'avant et son travail est refait pour rien. La date se lit sur
// l'horloge LOCALE, celle de qui lira le rapport.
const h = new Date();
const jour = [
  h.getFullYear(),
  String(h.getMonth() + 1).padStart(2, "0"),
  String(h.getDate()).padStart(2, "0"),
].join("-");
const sansAucunLecteur = candidats.filter((c) => c.banc === 0 && c.agent === 0).length;
let md = `# BALAYAGE FAMILLE (ii) : LES EXPORTS SANS LECTEUR DE PRODUCTION

Généré le ${jour} par scripts/v10/balayage/familie-ii.mjs (V10, l'organe des
balayages). ${declarations.length} exports examinés dans ${production.length}
fichiers de production ; ${candidats.length} candidats sans aucun lecteur de
production hors de leur propre fichier, dont ${sansAucunLecteur} que pas même un
banc ne nomme. Bancs lus : ${bancs.length}, plus ${agenten.length} bancs d'agents
(agenten-*.test.js), comptés à part — voir la note sur les colonnes.

AVERTISSEMENT, à relire avant toute action : ceci est une liste de
CANDIDATS, pas de condamnés. Quatre pièges connus et documentés :
premièrement, un usage dynamique ou une convention inhabituelle échappe à
la détection textuelle ; deuxièmement, certains « code mort » sont VOULUS
et protégés par le Wortlaut (l'exemple canonique est l'entrée 158, le
réglage ÜZ — à ne pas confondre avec la garde n158 « kein Akt ohne Spur »,
élargie le 02.09 à tous les repositories) ; troisièmement, un export lu
seulement par les bancs peut être une surface de test légitime ;
quatrièmement, ce balayage ne voit que \`export function|const|let|var|class\` :
\`export default\`, \`export { … }\`, \`export * from\` et les déclarations
déstructurées lui sont INVISIBLES, donc absents du rapport — leur silence
ici n'est pas un quitus. Chaque candidat exige l'instruction complète de
la campagne : mesure, question s'il le faut, jamais de suppression sans
motif écrit.

LES DEUX COLONNES DE LECTEURS (séparées le 03.09.2026). « bancs » compte
les fichiers de test ordinaires : y figurer plaide pour une surface de
test légitime. « agents » compte les bancs de la campagne de mesure de la
nuit du 02.09 (src/**/__tests__/agenten-<territoire>-*.test.js), où un
défaut se prouve par \`it.fails(...)\` — le test PASSE tant que le défaut
existe et se retourne en \`it(...)\` à la réparation. Un export dont le seul
lecteur est un agent n'est pas protégé : cet échafaudage partira avec la
campagne. Le catalogue généré src/i18n.auto.js est écarté des deux listes.

| export | fichier | bancs | agents |
|---|---|---|---|
`;
for (const c of candidats) md += `| ${c.nom} | ${c.fichier} | ${c.banc} | ${c.agent} |\n`;
writeFileSync(SORTIE, md);
console.log(`BALAYAGE (ii): ${declarations.length} exports, ${candidats.length} candidats sans lecteur de production (${sansAucunLecteur} sans aucun lecteur du tout).`);
console.log(`Rapport: ${relative(repo, SORTIE).replaceAll("\\", "/")}`);
