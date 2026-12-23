// ============================================================
//  PROJEKTIERUNG · LE NUMÉRO D'UN SICHERUNGSPLAN, LU DANS UN TEXTE (pur)
//
//  « AB1-26-00001 » : deux lettres et un chiffre, l'année, quatre ou cinq
//  chiffres. Au Wochenplan, le numéro s'écrit à la main ou se colle depuis un
//  mail : le trait d'union y devient souvent un tiret (– — ‑), une barre basse,
//  une barre oblique, ou des espaces se glissent autour. C'est le même plan :
//  tout se ramène à une seule écriture. Sans aucun trait (« AB1 26 00001 »),
//  seules les lettres majuscules et les cinq chiffres comptent, pour ne pas
//  prendre une adresse ou une date pour un plan.
//
//  Banc : __tests__/app-1223-bezug.test.js (et wochenplan.test.js)
// ============================================================
const STRICH = "\\s*[-\\u2010-\\u2015\\u2212\\uFE58\\uFE63\\uFF0D_/]\\s*";
// Sans lookbehind (iOS < 16.4).
const MIT_STRICH = new RegExp(`(?:^|[^A-Za-z0-9])([A-Za-z]{2}\\d)${STRICH}(\\d{2})${STRICH}(\\d{4,5})(?!\\d)`, "g");
const OHNE_STRICH = /(?:^|[^A-Za-z0-9])([A-Z]{2}\d)[ \u00A0]+(\d{2})[ \u00A0]+(\d{5})(?!\d)/g;

/** Tous les numéros de Sicherungsplan cités dans un texte, dans l'ordre, en écriture unique, sans doublon. */
export function siplaNummern(text) {
  const t = String(text || "");
  const funde = [...t.matchAll(MIT_STRICH), ...t.matchAll(OHNE_STRICH)].sort((a, b) => a.index - b.index);
  return [...new Set(funde.map((m) => `${m[1].toUpperCase()}-${m[2]}-${m[3]}`))];
}

/** L'écriture unique d'UN numéro ; un numéro d'une autre forme (saisi à la main) reste lui-même, en majuscules. */
export function nummerKanon(nummer) {
  const t = String(nummer == null ? "" : nummer).trim();
  const gelesen = siplaNummern(t);
  return gelesen.length === 1 ? gelesen[0] : t.toUpperCase();
}

const maske = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Ce texte cite-t-il ce numéro ? Un numéro de forme inconnue se cherche tel quel, comme mot entier. */
export function nenntNummer(text, nummer) {
  const n = nummerKanon(nummer);
  if (!n) return false;
  if (siplaNummern(n).length) return siplaNummern(text).includes(n);
  return new RegExp(`(?:^|[^A-Za-z0-9])${maske(n)}(?![A-Za-z0-9])`, "i").test(String(text || ""));
}
