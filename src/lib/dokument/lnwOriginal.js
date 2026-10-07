// ============================================================
//  08.10.2026 · Wortlaut 449, 450 et 451 — LE LEISTUNGSNACHWEIS N'EXISTE QUE
//  SUR LE TEMPLATE DE WILFRID.
//
//  449 : « la version  du leistungsnachweis est uniquement celui du template
//  que j ai donné...les template du leistungnacweis fait par le systeme lui
//  meme dit etre ignorer. »
//  450, sur la capture de la feuille annexe : « Ceci n a pas sa place ».
//  451 : « Ca ne doit pas etre parmis les document des leistungsnachweis »
//  (Wilfrid, CEO, 08.10.2026).
//
//  CE FICHIER EST PUR (une seule importation, les clés des originaux). Il dit
//  trois choses, une fois :
//   · quels identifiants de modèle sont des Leistungsnachweise (`LNW-…`) ;
//   · quels originaux de Wilfrid les portent (`lnw-fwd`, `lnw-infrago`) ;
//   · si une PIÈCE tirée par l'app (`ausgabe`, `rueckmeldung`) est bien
//     l'original rempli, et rien d'autre. La pièce le dit elle-même depuis ce
//     jour : `original` (la clé de l'original qui la porte) et
//     `beiblattSeiten` (0). Une pièce plus ancienne ne le dit pas : on ne sait
//     pas qu'elle est l'original, elle reste HORS DE LA CATÉGORIE. Elle n'est
//     pas effacée ; elle n'est plus montrée parmi les Leistungsnachweise.
//
//  La Checkliste et la Baustellenkontrolle ne sont pas jugées ici (un autre
//  lot les tient) : pour elles, ces fonctions répondent « gilt ».
// ============================================================

import { ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO } from "./original/tabelle.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les originaux de Wilfrid qui portent un Leistungsnachweis : les clés de
 *  `original/tabelle.js` (un fichier de constantes, sans dépendance), la même
 *  liste que `lnwStand.js#lnwOriginal` lit. */
export const LNW_ORIGINAL_SCHLUESSEL = Object.freeze([ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO]);

/** Un identifiant de modèle de Leistungsnachweis : FWD, FSG, InfraGO, et le
 *  Papier-LN (un scan, jamais un PDF tiré). */
export const istLnwVorlageId = (v) => /^LNW-/i.test(txt(v));

/** La pièce est-elle l'original rempli, sans aucune feuille de la maison ? */
export function stueckAufOriginal(stueck) {
  if (!stueck || typeof stueck !== "object") return false;
  if (!LNW_ORIGINAL_SCHLUESSEL.includes(txt(stueck.original))) return false;
  const b = Number(stueck.beiblattSeiten);
  return Number.isFinite(b) && b === 0;
}

/** Une pièce tirée de ce document compte-t-elle parmi ses pièces ? Pour un
 *  autre modèle qu'un Leistungsnachweis : oui, ce lot n'en juge pas. */
export function lnwStueckGilt(dok, stueck) {
  if (!dok || !istLnwVorlageId(dok.vorlage)) return true;
  return stueckAufOriginal(stueck);
}

/** L'`ausgabe` d'un document telle que les listes la montrent : elle-même,
 *  ou `null` quand c'est une fassung du système (hors catégorie). */
export function gueltigeAusgabe(dok) {
  const a = dok && dok.ausgabe && typeof dok.ausgabe === "object" ? dok.ausgabe : null;
  if (!a) return null;
  return lnwStueckGilt(dok, a) ? a : null;
}

/** Vrai quand le document porte une pièce tirée que la catégorie écarte. */
export function ausgabeAusserKategorie(dok) {
  const a = dok && dok.ausgabe && typeof dok.ausgabe === "object" ? dok.ausgabe : null;
  return !!(a && txt(a.dateiId) && !lnwStueckGilt(dok, a));
}
