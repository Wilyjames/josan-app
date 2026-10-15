// ============================================================
//  M4 · LE REGISTRE NOMME-T-IL LA FAÇADE OU LE CORPS ? — le dénominateur
//       qui dira si un champ `korpus` vaut la peine.
//
//  POURQUOI. UN SEUL FAIT DE STRUCTURE A PIÉGÉ CINQ INSTRUMENTS cette nuit
//  (relevé par COORD) : ma citation à la main, l'extraction automatique de D2,
//  le corps propre de K12, la sonde de K1 — et moi QUATRE FOIS de plus sur les
//  lignes « aucun envoi dans le corps ». Le registre porte un champ `datei` et
//  un champ `zeile`, et ils nomment LA FAÇADE ; AUCUN CHAMP NE NOMME LE CORPS.
//  Chaque instrument refait donc la découverte, et chacun s'y trompe une fois.
//
//  LE REMÈDE N'EST PAS DE CORRIGER CINQ INSTRUMENTS, c'est de donner au registre
//  le champ qui manque — `korpus` à côté de `datei`. Mais un champ ne se demande
//  pas sur une intuition : IL SE DEMANDE SUR UN DÉNOMBREMENT. Combien des portes
//  du registre ont-elles vraiment leur corps ailleurs que leur façade ? Si c'est
//  trois, le champ ne vaut pas la peine. C'est ce que cet outil répond, et il
//  répond aussi NON si la réponse est non.
//
//  ET LA RÈGLE SE PAIE ICI AUSSI : les comptes de lecture d'abord, et l'outil
//  SORT À 1 si aucun fichier n'est lisible, si aucun nom de méthode n'est
//  reconnu à la ligne que le registre cite, ou si AUCUNE façade n'est trouvée —
//  dans ce dernier cas mon détecteur serait aveugle et son zéro ne vaudrait rien.
//
//  ET LA PREMIÈRE VERSION DE CETTE RÈGLE ÉTAIT TRUQUÉE PAR MOI SANS QUE JE LE
//  SACHE : voir la garde de D1, plus bas. Le compte « noms reconnus » était
//  satisfait par un RABATTEMENT, donc il valait toujours 672 et ne prouvait
//  rien. Les portes dont la citation ne pointe pas leur déclaration sont
//  désormais COMPTÉES ET NOMMÉES (`portesEcarteesFauteDeDeclaration`), et le
//  verdict le dit au lieu de les perdre.
//
//  Lecture seule. L'outil n'écrit pas le registre et ne le propose qu'en
//  chiffres : la pose du champ est à K4.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";
import { corpsDe, facadeLongue } from "./citations-facade.mjs";

// ── LE DISCRIMINANT DE D1 : UNE DÉCLARATION OUVRE UN CORPS, UN APPEL NE L'OUVRE PAS.
//  Mes quatre formes reconnaissent un NOM ; la quatrième (« signature sur
//  plusieurs lignes ») est volontairement large et accepterait donc AUSSI un
//  simple appel `foo(` en début de ligne. Sur mon arbre elle n'en a accepté
//  aucun — mais c'est une PROPRIÉTÉ DE L'ARBRE, pas de la clause : si une
//  citation du registre devenait périmée et tombait sur un appel, le nom
//  concorderait et la porte entrerait dans le dénombrement par la mauvaise
//  porte. D1 a nommé le discriminant qui ne dépend pas de cette chance : on
//  équilibre la parenthèse, et on regarde CE QUI SUIT la fermante.
//  LA FENÊTRE SE MESURE, ELLE NE SE DEVINE PAS : sur les 672 citations, 638
//  s'équilibrent en 1 ligne, 28 en 2, 5 en 3, et UNE en 8 —
//  `dokumentAblage.unterschreiben` (`src/lib/dokument/ablage.js:1824`), dont les
//  paramètres déstructurés courent sur huit lignes. C'est la même que
//  l'irréductible de D1. 30 lignes laissent donc 22 lignes de marge.
//  ET D1 A TROUVÉ LE TROU DE CET HISTOGRAMME, CHEZ ELLE PUIS CHEZ MOI : UN
//  MAXIMUM MESURÉ SUR L'ENSEMBLE QUI RÉUSSIT NE DIT RIEN DE CELUI QUI ÉCHOUE.
//  Une citation qui ne s'équilibre pas N'ENTRE PAS dans l'histogramme, donc le
//  maximum qu'il affiche ne borne que les portes déjà acceptées, et une fenêtre
//  trop courte se lirait comme « mauvaise citation » au lieu de « mauvais
//  instrument ». Chez elle, `unterschreiben` manquait au maximum POUR CETTE
//  RAISON (sa citation est périmée sur sa tête) : son histogramme disait 3, et
//  une borne de 5 justifiée par lui aurait reperdu la signature de 8.
//  LE REMÈDE : toute porte qui ne s'équilibre pas est RÉESSAYÉE avec une fenêtre
//  volontairement démesurée. Si elle s'équilibre là, la faute est À MA FENÊTRE
//  et l'outil le dit avec ce mot ; sinon la citation est bien en cause. Ainsi
//  une fenêtre trop courte ne peut plus se déguiser en citation périmée.
const FENETRE_DU_CORPS = Number(process.env.M4_FENETRE_DU_CORPS || 30);
const FENETRE_DEMESUREE = 400;   // sert UNIQUEMENT à accuser ma propre fenêtre
function ouvreUnCorps(lignes, i0, fenetre = FENETRE_DU_CORPS) {
  const dep = lignes[i0].indexOf("(");
  if (dep < 0) return { ok: false, cause: "la ligne citée ne porte AUCUNE parenthèse" };
  let p = 0, demarre = false;
  for (let i = i0; i < Math.min(lignes.length, i0 + fenetre); i++) {
    const l = lignes[i];
    for (let c = i === i0 ? dep : 0; c < l.length; c++) {
      if (l[c] === "(") { p++; demarre = true; continue; }
      if (l[c] !== ")") continue;
      p--;
      if (!demarre || p !== 0) continue;
      const suite = (l.slice(c + 1) + " " + (lignes[i + 1] || "")).replace(/^\s*/, "");
      if (/^\{/.test(suite)) return { ok: true, forme: "corps", lignes: i - i0 + 1 };
      if (/^=>\s*\{/.test(suite)) return { ok: true, forme: "flèche à corps", lignes: i - i0 + 1 };
      if (/^=>/.test(suite)) return { ok: true, forme: "flèche concise", lignes: i - i0 + 1 };
      return { ok: false, cause: `après la parenthèse fermante vient « ${suite.trim().slice(0, 30)} » : AUCUN corps n est ouvert, c est un appel`, lignes: i - i0 + 1 };
    }
  }
  return { ok: false, cause: `la parenthèse ne s équilibre pas en ${fenetre} lignes` };
}

// ── ET LA CLAUSE DOIT MORDRE : LA PREUVE PAR RÉFUTATION, À CHAQUE EXÉCUTION.
//  La leçon de la clause creuse vaut aussi pour la clause qui la répare. Une
//  garde qui n'écarte RIEN sur mon arbre est indistinguable d'une garde qui
//  n'écarte rien du tout — sauf si on lui donne, à chaque tour, des lignes
//  qu'elle DOIT refuser. Ces huit lignes sont fabriquées, jamais lues dans
//  l'arbre : si l'une d'elles passe du mauvais côté, l'outil sort à 1 et le
//  dénombrement n'est pas publié.
{
  const DOIT_PASSER = [
    ["async problemMelden(id, t) {", 1],
    ["  melde(a, b) {", 1],
    ["export async function rechnungBestaetigen(id) {", 1],
    ["const zuordnen = async (m) => {", 1],
    ["  async unterschreiben(id, gabarit, {", 3],   // signature sur plusieurs lignes
  ];
  const DOIT_ECHOUER = [
    "  return kv.problemMelden(id, t);",            // un APPEL, nom pourtant juste
    "    melde(a, b);",                             // un appel nu, sans corps
    "  const x = berechne(a) + 1;",                 // un appel dans une expression
  ];
  const faux = [];
  for (const [l, n] of DOIT_PASSER) {
    const faux_lignes = [l, "  const a = 1;", "  }) {", "  return a;", "}"];
    const r = ouvreUnCorps(faux_lignes, 0);
    if (!r.ok) faux.push(`la clause REFUSE une vraie déclaration : « ${l.trim()} » (${r.cause})`);
    else if (n === 1 && r.lignes !== 1) faux.push(`la clause lit ${r.lignes} lignes pour « ${l.trim()} », qui tient sur une`);
  }
  for (const l of DOIT_ECHOUER) {
    const r = ouvreUnCorps([l, "  const a = 1;", "}"], 0);
    if (r.ok) faux.push(`la clause ACCEPTE un appel : « ${l.trim()} » → ${r.forme}`);
  }
  if (faux.length) {
    console.error("LA CLAUSE DE CORPS NE MORD PAS — rien n est publié :");
    for (const x of faux) console.error("  ·", x);
    process.exit(1);
  }
}

/** La façade d'UNE SEULE LIGNE : `async nom(a) { return kv.nom(a); }`. */
const FACADE_1 = (nom) => new RegExp(`^\\s*async\\s+${nom}\\s*\\([^)]*\\)\\s*\\{\\s*return\\s+\\w+\\.${nom}\\s*\\(`);

const g = JSON.parse(readFileSync(join(RACINE, "src/diagnose/gate-sweep.json"), "utf8"));
const cache = new Map();
const lignes = (f) => {
  if (!cache.has(f)) {
    try { cache.set(f, readFileSync(join(RACINE, f), "utf8").split("\n")); } catch { cache.set(f, null); }
  }
  return cache.get(f);
};

const vu = { portes: 0, avecFichierEtLigne: 0, fichiersLisibles: 0, nomsReconnus: 0 };
const facades = [];
const corpsAilleurs = [];
const sansNom = [];
for (const t of g.tore || []) {
  vu.portes++;
  const f = t.datei; const z = t.zeile;
  if (!f || !z) continue;
  vu.avecFichierEtLigne++;
  const a = lignes(f);
  if (!a) continue;
  vu.fichiersLisibles++;
  const l = a[z - 1] || "";
  // ------------------------------------------------------------
  //  LA GARDE QUE D1 A TROUVÉE DANS CET OUTIL, ET QUI MANQUAIT.
  //
  //  CE QUE J'AVAIS ÉCRIT : le nom de méthode était tiré de la ligne citée,
  //  AVEC UN RABATTEMENT sur le nom de la porte quand la ligne n'en portait
  //  pas. Conséquence mesurée par D1 en faisant tourner CET OUTIL sur son
  //  arbre : `nom` n'était JAMAIS vide, donc `portesSansNomReconnu` restait
  //  VIDE, donc mon compte de lecture disait « 672 noms reconnus » — et la
  //  porte était ensuite éprouvée contre LA MAUVAISE LIGNE, `estFacade`
  //  rendait faux, et ELLE SORTAIT DU COMPTE SANS ENTRER NULLE PART.
  //  Sur sa tête : 169 façades au lieu de 197, et LES 28 PORTES DE
  //  `kraftstoff` DISPARUES SANS UNE PLAINTE, le verdict disant toujours
  //  « LECTEUR PROUVÉ ».
  //
  //  C'EST MA PROPRE RÈGLE RETOURNÉE CONTRE MOI, ET PAR LE PIRE CHEMIN :
  //  j'avais écrit « avant de conclure d'un zéro, prouver que le lecteur voit
  //  quelque chose », et mon lecteur prouvait voir 672 noms dont une partie
  //  ÉTAIT FABRIQUÉE PAR LE RABATTEMENT. UNE CLAUSE DE PREUVE QUE L'ON PEUT
  //  SATISFAIRE AVEC UNE VALEUR DE REPLI NE PROUVE RIEN.
  //
  //  LA GARDE : comparer le nom TROUVÉ À LA LIGNE au nom de la porte, et
  //  CRIER quand ils diffèrent au lieu de rabattre en silence. Trouvée par D1
  //  le 15.10 en faisant tourner cet outil sur un arbre où 146 citations du
  //  sweep sont périmées par ses propres poses.
  // ------------------------------------------------------------
  // ET LA GARDE DE D1 A MONTRÉ, SUR MON PROPRE ARBRE, QUE LE FAUTIF ÉTAIT MON
  // DÉTECTEUR ET NON LE REGISTRE. Les 12 portes qu'elle écartait citaient
  // TOUTES une vraie déclaration — mon motif n'en connaissait qu'UNE FORME SUR
  // QUATRE. Les quatre, telles que la maison les écrit :
  //    `async nom(a) {`                       méthode d'objet (la seule que je lisais)
  //    `nom(a) {`                             méthode NON-async
  //    `export async function nom(a) {`       fonction de module exportée
  //    `const nom = async (a) => {`           flèche assignée à une const
  // Et un nom peut être PRÉFIXÉ par son module (`unterkunft.problemMelden` est
  // déclarée `unterkunftProblemMelden`) : le nom de la porte est alors un
  // SUFFIXE du nom déclaré, et c'est une convention, pas une faute.
  const DECLARE = [
    /^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/,   // fonction de module
    /^\s*(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(/,    // flèche assignée
    /^\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/,               // méthode d'objet, async ou non
    /^\s*(?:async\s+)?(\w+)\s*\(/,                            // méthode dont la signature court sur plusieurs lignes
  ];
  let nomLu = null;
  for (const r of DECLARE) { const m = r.exec(l); if (m) { nomLu = m[1]; break; } }
  const nomPorte = String(t.porte).split(".").pop();
  const concorde = nomLu && (nomLu === nomPorte
    || nomLu.toLowerCase().endsWith(nomPorte.toLowerCase()));   // nom préfixé par son module
  if (!nomLu) { sansNom.push({ porte: t.porte, ort: `${f}:${z}`, cause: "la ligne citée n est AUCUNE des quatre formes de déclaration", ligne: l.trim().slice(0, 90) }); continue; }
  if (!concorde) { sansNom.push({ porte: t.porte, ort: `${f}:${z}`, cause: `la ligne citée déclare « ${nomLu} », qui ne finit pas par « ${nomPorte} »`, ligne: l.trim().slice(0, 90) }); continue; }
  // LA SECONDE CLAUSE, INDÉPENDANTE DE LA PREMIÈRE : le nom concorde, mais la
  // ligne ouvre-t-elle un corps ? Un nom juste sur un appel ne vaut rien.
  const corpsOuvert = ouvreUnCorps(a, z - 1);
  if (!corpsOuvert.ok) {
    // AVANT D'ACCUSER LA CITATION, ACCUSER MA FENÊTRE (la leçon de D1).
    const large = ouvreUnCorps(a, z - 1, FENETRE_DEMESUREE);
    if (large.ok) {
      vu.portesQuUneFenetrePlusLargeSAUVE = (vu.portesQuUneFenetrePlusLargeSAUVE || 0) + 1;
      sansNom.push({ porte: t.porte, ort: `${f}:${z}`,
        cause: `MA FENÊTRE EST TROP COURTE, la citation est bonne : « ${nomLu} » s équilibre en ${large.lignes} lignes, et ma fenêtre en vaut ${FENETRE_DU_CORPS}`,
        ligne: l.trim().slice(0, 90) });
      continue;
    }
    sansNom.push({ porte: t.porte, ort: `${f}:${z}`, cause: `la ligne citée déclare bien « ${nomLu} » MAIS ${corpsOuvert.cause} (ni même en ${FENETRE_DEMESUREE} lignes : ${large.cause})`, ligne: l.trim().slice(0, 90) });
    continue;
  }
  vu.corpsOuverts = (vu.corpsOuverts || 0) + 1;
  // Le maximum ne vaut que pour les portes ACCEPTÉES : c'est dit dans le nom du
  // champ, parce qu'un maximum silencieux sur un sous-ensemble est un faux.
  vu.fenetreLaPlusLargeParmiLesPortesACCEPTEES = Math.max(vu.fenetreLaPlusLargeParmiLesPortesACCEPTEES || 0, corpsOuvert.lignes);
  const nom = nomLu;
  vu.nomsReconnus++;
  // Les deux détecteurs de façade sont éprouvés avec le nom DÉCLARÉ (celui que
  // la ligne porte), jamais avec celui de la porte : c'est le nom que la
  // délégation répète.
  const estFacade = FACADE_1(nom).test(l) || facadeLongue(a, z - 1, nom);
  if (!estFacade) continue;
  const corps = corpsDe(f, z, nom);
  facades.push({ porte: t.porte, modul: t.modul || null, facade: `${f}:${z}`,
    corps: corps ? corps.map((n) => `${f}:${n}`) : null });
  if (corps) corpsAilleurs.push({ porte: t.porte, modul: t.modul || null,
    facade: `${f}:${z}`, corps: corps.map((n) => `${f}:${n}`),
    ecart: Math.abs(corps[0] - z) });
}

const faits = {
  _quoi: "LE REGISTRE NOMME-T-IL LA FAÇADE OU LE CORPS ? Le dénombrement qui dit si un champ `korpus` vaut la peine. Mesuré le 15.10.2026 par M4.",
  _pourquoi: "Un seul fait de structure a piégé CINQ instruments cette nuit, et moi quatre fois de plus. Le registre nomme `datei`+`zeile` = LA FAÇADE ; aucun champ ne nomme LE CORPS. Chaque instrument refait la découverte et chacun s'y trompe une fois.",
  _methode: "la ligne que le registre cite est lue, le nom de méthode en est tiré, et deux détecteurs de façade sont appliqués (une ligne, et `facadeLongue` de citations-facade.mjs, qui reconnaît une façade qui DÉLÈGUE son propre nom sans rien écrire). Pour chaque façade, `corpsDe()` cherche les autres déclarations du même nom dans le même fichier.",
  ceQueLeLecteurVoit: vu,
  // LES PORTES ÉCARTÉES, NOMMÉES UNE PAR UNE. C'est le compte qui manquait :
  // elles sortaient du dénombrement sans entrer nulle part.
  portesEcarteesFauteDeDeclaration: sansNom.length,
  resume: {
    facadesTrouvees: facades.length,
    dontLeCorpsEstAilleursDansLeMemeFichier: corpsAilleurs.length,
    dontAucunCorpsTrouveDansLeMemeFichier: facades.length - corpsAilleurs.length,
    ecartMedianEnLignes: corpsAilleurs.length
      ? corpsAilleurs.map((x) => x.ecart).sort((a, b) => a - b)[Math.floor(corpsAilleurs.length / 2)] : null,
    ecartMaximalEnLignes: corpsAilleurs.length ? Math.max(...corpsAilleurs.map((x) => x.ecart)) : null,
  },
  parModule: Object.fromEntries(Object.entries(corpsAilleurs.reduce((m, x) =>
    ({ ...m, [x.modul || "(sans module)"]: (m[x.modul || "(sans module)"] || 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1])),
  corpsAilleurs: corpsAilleurs.sort((a, b) => b.ecart - a.ecart),
  facadesSansCorpsTrouve: facades.filter((x) => !x.corps).map((x) => ({ porte: x.porte, facade: x.facade })),
  portesEcartees: sansNom,
};

const ecarts = [];
if (!vu.fichiersLisibles) ecarts.push("aucun fichier du registre n'est lisible : la mesure ne porte sur rien");
if (!vu.nomsReconnus) ecarts.push("aucun nom de méthode reconnu à la ligne citée : mon lecteur ne voit pas ce qu'il prétend classer");
if (sansNom.length) ecarts.push(`${sansNom.length} portes ÉCARTÉES faute d'une déclaration à la ligne citée : le dénombrement ne porte que sur ${vu.nomsReconnus} des ${vu.portes} portes, et ces ${sansNom.length} ne sont NI façade NI corps-au-bon-endroit — elles sont HORS MESURE, et le chiffre des façades est un PLANCHER pour cette raison aussi`);
if (!facades.length) ecarts.push("AUCUNE façade trouvée sur les 672 portes : mon détecteur est aveugle, et son zéro ne vaudrait rien — or `belegPruefen` en est une, mesurée à la main");
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "LECTEUR NON PROUVÉ — le dénombrement ne vaut pas" : "LECTEUR PROUVÉ — le dénombrement vaut";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
