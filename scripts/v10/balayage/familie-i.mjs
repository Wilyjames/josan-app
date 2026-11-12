// ============================================================
//  V10 · BALAYAGE FAMILLE (i) — « une porte de trop », traquée par sa
//  forme la plus dangereuse : L'ÉCRITURE NÉE D'UN MONTAGE. Un code qui
//  écrit depuis useEffect ou setInterval écrit SANS geste de
//  l'utilisateur — c'est la famille du n°302 (naviguer marquait « lu »)
//  et du n°307 (l'annuaire se ré-écrivait sans fin entre deux sessions).
//
//  HONNÊTETÉ DU PROCÉDÉ : certaines écritures de montage sont LÉGITIMES,
//  voire exigées (réparation au chargement, version du Service Worker,
//  rafraîchissement de session). Ceci est une liste de CANDIDATS à
//  instruire un par un : pour chacun, la question est « quel FAIT du
//  monde justifie cette écriture, et un montage est-il ce fait ? ».
//  Le parseur est un marcheur de parenthèses qui saute chaînes et
//  commentaires ; un code inhabituel peut lui échapper.
//
//  ÉTAT MESURÉ, RELEVÉ APRÈS LES 15 AGENTS D'IMPLÉMENTATION DES 31 RÈGLES
//  (03.09.2026, fin de matinée ; l'en-tête d'avant disait 117 blocs et
//  6 candidats — il se met à jour, il ne s'efface pas) : 293 fichiers de
//  production, 118 blocs useEffect/setInterval lus, 0 perdu par le
//  marcheur, 9 candidats — 4 en toutes lettres et 5 au bout d'un appel.
//  Six vivent toujours dans src/legacy/App.jsx (leurs lignes ont glissé
//  avec les règles posées ce matin : 541→601, 624→684, 5796→5941,
//  8829→9062, 9319→9566, 10278→10525) et TROIS SONT NEUFS AU RAPPORT :
//    · src/modules/chat/components/MaChatSchichten.jsx l.139 —
//      `chatRepository.alsGelesen(...)` sous useEffect : c'est le n°302 en
//      personne (naviguer marque « lu »), ici borné par un `nurLesen` ;
//    · src/modules/statistik/components/WirtschaftCockpit.jsx l.180 —
//      `notificationsRepository.sende(...)` en boucle sur les alarmes ;
//    · src/modules/verwaltung/components/VerwaltungBereich.jsx l.65 —
//      `notificationsRepository.sende(...)` sur les documents qui expirent.
//  CE QUE CES TROIS PROUVENT SUR L'INSTRUMENT LUI-MÊME, et il faut le dire
//  crûment : WirtschaftCockpit.jsx n'a pas été touché depuis le 13.08. Ce
//  candidat était donc là hier, avant-hier, et l'en-tête d'hier annonçait
//  « 0 bloc » pour le marqueur de veille `<x>Repository.<verbe>` puis
//  « le compte reste 6 » — un chiffre RECOPIÉ, jamais remesuré après
//  l'élargissement des verbes. Le marqueur de veille n'attendait pas
//  demain : il voyait déjà. Leçon posée ici pour la prochaine main : un
//  chiffre d'en-tête qui n'a pas été relu à la sortie du script n'est pas
//  une mesure, c'est une phrase. L'ancien jeu de marqueurs, lui, ne voyait
//  qu'UN candidat sur ces blocs — chiffre trop propre pour être vrai : il
//  ne regardait que l'écriture ÉCRITE EN TOUTES LETTRES dans le bloc.
//  Deux cécités corrigées le 03.09 :
//
//   1) 03.09.2026 — ÉCRITURE INDIRECTE. `useEffect(() => { laden(); })`
//      où `laden` écrit était invisible. Un deuxième passage résout UN
//      niveau d'indirection (fonction déclarée dans le MÊME fichier) et
//      note la voie dans la colonne « voie ». Mesuré : 5 blocs de plus,
//      tous dans src/legacy/App.jsx. Deux niveaux, ou une fonction
//      importée d'un autre fichier, restent hors de portée — c'est dit
//      dans le rapport, ce n'est pas caché.
//
//   2) 03.09.2026, suite de la garde n158 (« kein Akt ohne Spur »,
//      src/__tests__/n158-kein-akt-ohne-spur.test.js) élargie ce soir à
//      TOUS les repositories avec une liste BEKANNT : depuis, l'écriture
//      durable passe par `<x>Repository.<verbe>()` et ne contient plus
//      forcément `.insert(` ni `sSet(`. Marqueur ajouté. Annoncé « 0 bloc »
//      ce soir-là ; REMESURÉ le 03.09 au matin : TROIS blocs (voir la liste
//      ci-dessus). Le zéro d'hier n'était pas une bonne nouvelle, c'était
//      un chiffre écrit avant la mesure.
//
//   2 bis) 03.09.2026, MATIN — LE MARQUEUR DE VEILLE ÉTAIT MYOPE, ET
//      SON « 0 » N'EN DISAIT RIEN. Sept verbes seulement (speichern,
//      loeschen, anlegen, entfernen, aendern, setzen, schreiben) alors
//      que la production appelle 245 méthodes de repository distinctes.
//      Compté ce matin sur src/ hors bancs : l'ancienne liste reconnaît
//      117 appels d'écriture durable, la nouvelle en reconnaît 287 —
//      elle en laissait donc passer 170, six sur dix. Les muettes
//      étaient les verbes MÉTIER : senden, erstellen, einreichen,
//      buchen, melden, entscheiden, bestaetigen, stornieren, verwerfen,
//      wiederherstellen, uebernehmen, erfassen, freigeben, zuordnen,
//      markGelesen… — c'est-à-dire précisément le vocabulaire des
//      modules dont la dette d'écritures muettes est nommée dans la
//      liste BEKANNT de n158 (fuhrpark, kraftstoff, koordination,
//      notifications, material). Un « 0 bloc » rendu par une liste qui
//      ne connaît pas les mots de l'application n'est pas une bonne
//      nouvelle, c'est une mesure qui n'a pas eu lieu. Après
//      élargissement, l'en-tête annonçait « le compte reste 6 : aucun de
//      ces 287 appels ne vit sous un useEffect ni un setInterval ». C'EST
//      FAUX, et mesuré faux le 03.09 au matin : trois y vivent
//      (`alsGelesen`, deux `sende`), et deux des trois verbes étaient déjà
//      dans la liste étendue. Le compte est 9. Les verbes de LECTURE
//      (lesen, list, liste, pruefen, uebersicht…) restent volontairement
//      dehors.
//
//  CE QUE LE BALAYAGE NE LIT PAS, ET POURQUOI : les fichiers
//  src/**/__tests__/**, *.test.js et i18n.auto.js sont écartés. Ce n'est
//  pas de la pudeur : depuis les 32 agents de mesure (registre
//  K-1452..K-1524, dossier des règles K-1525 clos par K-1542), les bancs
//  agenten-<territoire>-*.test.js PROUVENT un défaut par `it.fails(...)`
//  — ils écrivent exprès ce que ce balayage dénonce. Les compter serait
//  compter la preuve pour le crime.
//
//  ÉTAT DE CETTE CAMPAGNE AU MATIN DU 03.09 (l'en-tête ci-dessus dit son
//  ouverture, ceci dit sa suite) : la campagne est FINIE — 245 défauts
//  mesurés, 194 réparés, 37 refusés (scénario sans producteur, tests
//  rendus SAINS), puis 42 agents un par banc (146 preuves reprises, 39
//  saines, 13 laissées, 31 questions posées et TOUTES tranchées par
//  le propriétaire le 03.09 au matin, puis posées par 15 agents). 69 des 73 clefs
//  K-1452..K-1524 sont FERMÉES ; quatre restent ouvertes, K-1462, K-1463,
//  K-1468, K-1469. Les bancs d'agents n'ont pas disparu pour autant —
//  118 fichiers agenten-*.test.js vivent sous src/ (100 hier) — mais
//  leurs `it.fails` se sont retournés en `it()` à mesure des réparations :
//  la suite ne porte plus que 7 « expected fail » (98 la nuit dernière,
//  469 le 02.09). Un « expected fail » n'est PAS un rouge. Ils restent
//  écartés du balayage tant qu'il en reste un seul.
//
//  Usage : node scripts/v10/balayage/familie-i.mjs
//  Sortie : docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-I.md
// ============================================================
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SRC = join(repo, "src");

// « .delete() » SANS argument : c'est la signature supabase. Un
// URLSearchParams.delete("mat") ou un Map.delete(cle) portent un
// argument et ne sont pas des écritures de base (mesuré le 27.08 :
// quatre faux positifs de nettoyage d'URL sur le premier lauf).
const MARQUEURS = ["sSet(", "spiegelSchreiben(", ".insert(", ".upsert(", ".update(", ".rpc("];
const RE_DELETE_DB = /\.delete\(\s*\)/;
// 03.09.2026 · garde n158 élargie à TOUS les repositories : l'écriture
// durable s'appelle maintenant materialRepository.inventarSpeichern(…),
// verwaltungRepository.…Loeschen(…). Aucun des marqueurs ci-dessus ne la
// voit. Mesuré ce soir : 0 bloc concerné — marqueur de veille.
//
// 03.09.2026, matin · LES VERBES MÉTIER MANQUAIENT. Les sept verbes
// d'origine ne reconnaissaient que 117 des 287 appels d'écriture durable
// de src/ (245 méthodes de repository distinctes en production) : tout
// ce qui s'appelle senden, erstellen, einreichen, buchen, melden,
// entscheiden… passait muet — le vocabulaire même des modules dont
// n158 nomme la dette. Liste étendue ci-dessous, verbes de LECTURE
// (lesen, list, liste, pruefen, uebersicht) laissés dehors exprès.
const RE_REPO_ECRIT =
  /\b[A-Za-z0-9_$]*[Rr]epository\.[A-Za-z0-9_$]*(?:[Ss]peichern|[Ll]oeschen|[Aa]nlegen|[Ee]ntfernen|[Aa]endern|[Ss]etzen|[Ss]chreiben|[Ee]rstellen|[Ee]inreichen|[Bb]uchen|[Ss]end(?:en|e)|[Mm]elden|[Ss]tornieren|[Vv]erbuchen|[Hh]inzufuegen|[Ww]echseln|[Uu]msetzen|[Zz]uordnen|[Bb]estaetigen|[Zz]uruecknehmen|[Zz]urueckziehen|[Vv]erwerfen|[Ww]iederherstellen|[Uu]ebernehmen|[Ee]rfassen|[Ff]reigeben|[Aa]kzeptieren|[Aa]blehnen|[Ee]ntscheiden|[Vv]orschlagen|[Ee]rzeugen|[Tt]rennen|[Pp]innen|[Pp]lanen|[Aa]ufheben|[Ee]rledigen|[Aa]nfordern|[Ll]iefern|[Ss]icherstellen|[Zz]uruecksetzen|[Ss]tatus|[Gg]elesen|[Oo]effnen|[Ss]chliessen)\s*\(/;
const DECLENCHEURS = ["useEffect(", "setInterval("];

// 03.09.2026 · le marcheur ne descend pas dans un node_modules imbriqué
// (familie-ii.mjs s'en gardait déjà, celui-ci non).
const fichiers = [];
(function marcher(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") marcher(p); }
    else if (/\.(js|jsx)$/.test(n) && !/__tests__|\.test\.|i18n\.auto/.test(p)) fichiers.push(p);
  }
})(SRC);

/**
 * Extrait le bloc équilibré qui commence au premier `ouvre` trouvé à
 * partir de `depuis`. Saute chaînes et commentaires. Rend null quand la
 * fermeture manque — et ce null est COMPTÉ (voir `perdus`), jamais avalé.
 */
function blocEquilibre(texte, depuis, ouvre = "(", ferme = ")") {
  let i = texte.indexOf(ouvre, depuis);
  if (i < 0) return null;
  let prof = 0;
  for (let j = i; j < texte.length; j++) {
    const c = texte[j];
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      j++;
      while (j < texte.length && texte[j] !== q) { if (texte[j] === "\\") j++; j++; }
      continue;
    }
    if (c === "/" && texte[j + 1] === "/") { while (j < texte.length && texte[j] !== "\n") j++; continue; }
    if (c === "/" && texte[j + 1] === "*") { j = texte.indexOf("*/", j) + 1; if (j === 0) return null; continue; }
    if (c === ouvre) prof++;
    else if (c === ferme) { prof--; if (prof === 0) return texte.slice(i, j + 1); }
  }
  return null;
}

/** Les marqueurs d'écriture visibles dans un morceau de code. */
function ecrituresVues(bloc) {
  const vus = MARQUEURS.filter((m) => bloc.includes(m)).map((m) => m.replace("(", ""));
  if (RE_DELETE_DB.test(bloc)) vus.push(".delete()");
  if (RE_REPO_ECRIT.test(bloc)) vus.push("repository.<écrit>");
  return vus;
}

/**
 * 03.09.2026 · UN niveau d'indirection. Rend, pour un fichier, le CORPS
 * de chaque fonction qu'il déclare : `function nom(...) { … }`,
 * `const nom = (…) => { … }`, `const nom = async (…) => { … }`. Le corps
 * est pris en accolades équilibrées ; une flèche à corps court
 * (`=> repo.update(x)`) est prise jusqu'à la fin de sa ligne. Pas de
 * tranche arbitraire de N caractères : elle attribuerait à `nom`
 * l'écriture de la fonction SUIVANTE.
 */
function corpsDesFonctions(texte) {
  const corps = new Map();
  const RE_DECL =
    /(?:function\s+([A-Za-z0-9_$]+)\s*\(|(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s+)?\()/g;
  for (const m of texte.matchAll(RE_DECL)) {
    const nom = m[1] || m[2];
    if (!nom || corps.has(nom)) continue;
    const params = blocEquilibre(texte, m.index, "(", ")");
    if (!params) continue;
    const apres = texte.indexOf(params, m.index) + params.length;
    const tete = texte.slice(apres, apres + 40);
    const accolade = tete.indexOf("{");
    const fleche = tete.indexOf("=>");
    if (accolade >= 0 && (fleche < 0 || accolade > fleche)) {
      const b = blocEquilibre(texte, apres + accolade, "{", "}");
      if (b) corps.set(nom, b);
    } else if (fleche >= 0) {
      // flèche à corps court : la ligne suffit, et rien de plus.
      const debut = apres + fleche;
      const fin = texte.indexOf("\n", debut);
      corps.set(nom, texte.slice(debut, fin < 0 ? texte.length : fin));
    }
  }
  return corps;
}

// Appels nommés dans un bloc, hors mots-clés du langage et hors appels
// de méthode (`obj.nom(` est exclu par le lookbehind sur le point).
const RE_APPEL = /(?<![A-Za-z0-9_$.])([a-z][A-Za-z0-9_$]*)\s*\(/g;
const MOTS = new Set([
  "if", "for", "while", "switch", "catch", "return", "typeof", "await", "function",
  "setTimeout", "setInterval", "clearInterval", "clearTimeout", "useEffect", "require",
]);

const candidats = [];
let blocsLus = 0;
let blocsPerdus = 0;
for (const f of fichiers) {
  const texte = readFileSync(f, "utf8");
  let corps = null; // construit à la demande : coûteux, inutile sur 250 fichiers sur 293
  for (const dec of DECLENCHEURS) {
    let de = 0;
    // borne : `de` avance d'au moins dec.length à chaque tour, indexOf
    // ne peut donc pas rendre deux fois la même position.
    while (true) {
      const pos = texte.indexOf(dec, de);
      if (pos < 0) break;
      de = pos + dec.length;
      const bloc = blocEquilibre(texte, pos);
      // Un bloc sans fermeture est un TROU dans la mesure : il se
      // compte et se dit dans le rapport, il ne se tait pas.
      if (!bloc) { blocsPerdus++; continue; }
      blocsLus++;
      const ligne = texte.slice(0, pos).split("\n").length;
      const directes = ecrituresVues(bloc);
      if (directes.length) {
        candidats.push({
          fichier: relative(repo, f).replaceAll("\\", "/"),
          ligne, declencheur: dec.replace("(", ""),
          ecritures: directes, voie: "directe", taille: bloc.length,
        });
        continue;
      }
      // Deuxième passage : l'écriture est-elle au bout d'un appel ?
      if (corps === null) corps = corpsDesFonctions(texte);
      const vues = new Set();
      const voies = new Set();
      for (const m of bloc.matchAll(RE_APPEL)) {
        const nom = m[1];
        if (MOTS.has(nom) || !corps.has(nom)) continue;
        const e = ecrituresVues(corps.get(nom));
        if (!e.length) continue;
        for (const x of e) vues.add(x);
        voies.add(nom);
      }
      if (!vues.size) continue;
      candidats.push({
        fichier: relative(repo, f).replaceAll("\\", "/"),
        ligne, declencheur: dec.replace("(", ""),
        ecritures: [...vues], voie: `via ${[...voies].join(", ")}()`, taille: bloc.length,
      });
    }
  }
}
candidats.sort((a, b) => a.fichier.localeCompare(b.fichier) || a.ligne - b.ligne);

const directs = candidats.filter((c) => c.voie === "directe").length;
// Le jour se lit à l'horloge, jamais en dur (banc
// v10.keine-sonde-friert-ein-datum-ein).
const jour = new Date().toISOString().slice(0, 10);
let md = `# BALAYAGE FAMILLE (i) : LES ÉCRITURES NÉES D'UN MONTAGE

Généré le ${jour} par scripts/v10/balayage/familie-i.mjs. ${fichiers.length}
fichiers de production parcourus ; ${blocsLus} blocs useEffect ou setInterval
lus, ${blocsPerdus} perdus par le marcheur de parenthèses ; ${candidats.length}
blocs contenant au moins un marqueur d'écriture (sSet, spiegelSchreiben,
insert, upsert, update, delete, rpc, <x>Repository.<verbe d'écriture>),
dont ${directs} en toutes lettres dans le bloc et ${candidats.length - directs}
au bout d'un appel (colonne « voie »).

AVERTISSEMENT : des CANDIDATS, pas des condamnés. Une écriture de montage
peut être légitime et voulue (réparation au chargement, version du
Service Worker, session). Pour chaque ligne, la question d'instruction
est : quel FAIT du monde justifie cette écriture, et « le composant
s'est monté » est-il ce fait ? Les précédents payés : n°302 (naviguer
écrivait « il a lu ») et n°307 (deux sessions se ré-écrivaient sans fin).

CE QUE CE RAPPORT NE VOIT PAS, dit sans détour : deux niveaux
d'indirection (\`useEffect(a)\` → \`a()\` → \`b()\` qui écrit) ; une fonction
qui écrit et vient d'un AUTRE fichier ; une écriture derrière un nom
calculé. Les bancs agenten-<territoire>-*.test.js et les tests en général
sont écartés du balayage : ils prouvent un défaut par \`it.fails(...)\` et
écrivent exprès ce qui est ici dénoncé. \`${blocsPerdus} perdus\` est le
témoin de santé du parseur : s'il quitte zéro, l'instrument est devenu
aveugle quelque part et ce chiffre le dit.

| fichier | ligne | déclencheur | écritures vues | voie | taille du bloc |
|---|---|---|---|---|---|
`;
for (const c of candidats) {
  md += `| ${c.fichier} | ${c.ligne} | ${c.declencheur} | ${c.ecritures.join(", ")} | ${c.voie} | ${c.taille} |\n`;
}
const sortie = join(repo, "docs", "AUTOPILOT", "V10", "BALAYAGE-FAMILIE-I.md");
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, md);
console.log(
  `BALAYAGE (i): ${fichiers.length} fichiers, ${blocsLus} blocs lus (${blocsPerdus} perdus), ` +
  `${candidats.length} ecritures de montage candidates (${directs} directes, ${candidats.length - directs} indirectes).`
);
console.log("Rapport: docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-I.md");
