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
