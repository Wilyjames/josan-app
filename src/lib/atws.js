// ============================================================
//  UPDATE 15 · 28.09.2026 — LE NOMBRE DE BOX À CÔTÉ DE LA QUANTITÉ.
//
//  Wortlaut, clause 220 : « lorsqu on planifie le atws comme materiel dans le
//  wochenplann on doit pouvoir egalement mettre a cote le nombre de box..
//  uniquement pour les atws ».
//
//  La ligne de matériel d'un Kasten (`block.mat[]`) reçoit `boxen`, un entier,
//  qui n'existe QUE si l'article est un ATWS. Pour tout autre article le champ
//  n'existe ni à l'écran ni dans le stockage — ce n'est pas un affichage
//  conditionnel, c'est une absence : un `boxen: 0` sur une Erdungsgarnitur
//  serait un fait inventé, et le concept l'interdit (F2 : « un champ inconnu
//  reste à renseigner, jamais OK, 0, fait ou signé par déduction »).
//
//  Les mètres et les Box sont DEUX valeurs distinctes, jamais converties l'une
//  dans l'autre : le classeur de Dispo écrit « 130m ATWS » et « 4TD » côte à
//  côte, et ce que `TD` désigne reste à dire par la Dispo (décision 46).
//
//  POURQUOI CE FICHIER NE LIT PAS LE CATALOGUE LUI-MÊME. `MATERIAL_STAMMDATEN`
//  vit dans `modules/material/logic.js`, qui importe `lib/woche.js`. Or c'est
//  `lib/woche.js` qui a besoin de la règle (pack/unpack). L'importer ici
//  ferait une boucle ESM, et une boucle rend le catalogue `undefined` à
//  l'évaluation — un silence, pas une erreur. La règle est donc écrite sur les
//  CONVENTIONS du catalogue (préfixe d'id, nom de catégorie), et le banc
//  `atws-le-katalog-und-die-regel.test.js` vérifie, lui, que le catalogue réel
//  et cette règle disent la même chose de chaque article.
// ============================================================

import { deZahl } from "./eingabeUrteil.js";

/** Le préfixe d'identifiant des quatre articles ATWS du catalogue
 *  (`std-atws-zollner`, `-zollner-td`, `-se`, `-se-td`). */
export const ATWS_ID_PRAEFIX = "std-atws-";
/** La catégorie du catalogue (`MATERIAL_STAMMDATEN`, 4e colonne : gruppe « ATWS »). */
export const ATWS_KATEGORIE = "atws";

const text = (v) => String(v == null ? "" : v).trim();
/** Un nom se lit pareil écrit « ATWS », « atws » ou « Atws Zollner ». */
const normName = (v) => text(v).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 *  Cette ligne de matériel est-elle un ATWS ?
 *
 *  @param mat     la position : { name, artikelId, ... } — ou l'article du catalogue.
 *  @param artikel l'article du catalogue, quand l'appelant l'a déjà résolu
 *                 (il porte `kategorie` / `gruppe`) ; facultatif.
 *
 *  Trois voies, dans l'ordre de la certitude : l'identifiant d'article, puis la
 *  catégorie de l'article résolu, puis le nom normalisé. Le nom est la dernière
 *  parce qu'il est le moins sûr — mais il est indispensable : une position du
 *  Wochenplan est souvent tapée à la main, sans `artikelId`.
 */
export function istAtws(mat, artikel = null) {
  if (!mat && !artikel) return false;
  const m = mat && typeof mat === "object" ? mat : {};
  const id = text(m.artikelId || m.id);
  if (id.toLowerCase().startsWith(ATWS_ID_PRAEFIX)) return true;
  const a = artikel && typeof artikel === "object" ? artikel : m;
  if (text(a.kategorie).toLowerCase() === ATWS_KATEGORIE) return true;
  if (normName(a.gruppe) === "atws") return true;
  return /(^|[^a-z0-9])atws([^a-z0-9]|$)/.test(normName(m.name || a.name));
}

/** Le nombre de Box d'une position, en entier positif — ou `null` quand il n'y
 *  en a pas. `null` ≠ `0` : zéro Box est un fait, l'absence est une question
 *  (n°450 : « un inconnu montré comme un fait »). */
export function boxenZahl(v) {
  // S039-2 — UN CHAMP BLANC VALAIT ZERO BOX, ET ZERO BOX EST UN FAIT.
  // `Number("  ")` vaut 0 : « deux espaces » — ce que laisse un copier-coller
  // ou une cellule Excel vide — s'ecrivait « 0 Box » avec l'aplomb d'une
  // mesure, alors que la note de ce fichier dit `null` ≠ `0`.
  // ET LE NOMBRE SE LIT AVEC LA LECTURE DE LA MAISON : `Number("1.000")`
  // valait 1 ; `deZahl` connait le point des milliers allemand. Une seule
  // regle, une seule maison.
  if (v == null || String(v).trim() === "") return null;
  const n = deZahl(v);
  if (!Number.isFinite(n)) return null;
  const g = Math.trunc(n);
  return g < 0 ? null : g;
}

/**
 *  La position NORMALISÉE : `boxen` entier si l'article est un ATWS, champ
 *  EFFACÉ sinon. C'est la porte unique — l'écran, l'import Excel et le
 *  repository y passent, pour qu'un « 4 Box » posé sur une Erdungsgarnitur ne
 *  survive à aucun chemin d'écriture.
 *  Fonction pure : elle rend une position neuve.
 */
export function matNormalisieren(mat, artikel = null) {
  if (!mat || typeof mat !== "object") return mat;
  const { boxen, ...rest } = mat;
  if (!istAtws(mat, artikel)) return rest;
  const n = boxenZahl(boxen);
  return n == null ? rest : { ...rest, boxen: n };
}

/**
 *  « 130 m · 4 Box » — ce que la cellule et la mosaïque affichent.
 *
 *  `boxWort` est passé par l'écran (`tt("Box")`) ; le défaut est le mot
 *  allemand, langue de base de la maison. Cette fonction reste PURE : elle ne
 *  tire pas `i18n.js` dans `lib/`, dont le démarrage est mesuré (banc
 *  « les 841 Ko ne partent plus au démarrage »).
 *
 *  Une quantité absente ne s'écrit pas « 0 » et des Box absentes ne s'écrivent
 *  pas du tout : l'affichage ne comble aucun trou.
 */
export function matAnzeige(mat, { boxWort = "Box" } = {}) {
  const m = mat && typeof mat === "object" ? mat : {};
  const teile = [];
  const menge = text(m.menge);
  if (menge) teile.push([menge, text(m.einheit)].filter(Boolean).join(" "));
  const n = istAtws(m) ? boxenZahl(m.boxen) : null;
  if (n != null) teile.push(`${n} ${boxWort}`);
  return teile.join(" · ");
}
