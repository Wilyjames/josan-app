// ============================================================
//  11.11.2026 · AUDIT MODUL PROJEKTE — CE QUE L'ÉCRAN LIT D'UNE SAISIE, ET CE
//  QU'IL DIT D'UNE ÉCRITURE. Fonctions PURES (les écrans du module n'ont pas
//  de DOM au banc : la règle vit ici, l'écran l'appelle).
//
//  ① « Kabel: 1,5 » — le champ « Material (Soll) — Name: Menge, Komma-getrennt »
//     coupait à CHAQUE virgule : la virgule décimale allemande faisait de
//     « Kabel: 1,5 » deux lignes, « Kabel: 1 » et un matériel nommé « 5 »
//     (Menge 0). Le Soll était faux (1 au lieu de 1,5), et le matériel fantôme
//     « 5 » ouvrait la branche « … ist nicht im Soll vereinbart » des candidats.
//  ② « 5,5 » dans la saisie d'un Leistungsnachweis : `+"5,5"` vaut NaN — la
//     seule quantité tapée ne comptait pas, le bouton restait gris sous
//     « Keine Menge erfasst ».
//  ③ un « ✓ » après un refus : l'écriture échouait (droit retiré, hors ligne),
//     le refus s'affichait… puis « Zuordnung entfernt ✓ » le recouvrait.
// ============================================================
import { clean, zahlAusDe } from "../../lib/format.js"; import { mengeAbNullAn } from "./trackerSchalter1204.js";   // M10-C5 D6b, clé projekte:ln_menge_ab_null_1204 (AUS)

const NUR_ZIFFERN = /^\d+$/;

/** « ATWS: 4, Kabel: 1,5, Funkgerät » → [{ name, menge }] ; `menge` est un
 *  nombre, ou `null` quand elle n'est pas dite (ou illisible). Une suite de
 *  chiffres collée à la virgule, derrière une quantité entière, est sa
 *  DÉCIMALE — jamais un matériel de plus. */
export function sollMaterialAusText(text) {
  const stuecke = [];
  for (const roh of String(text == null ? "" : text).split(",")) {
    const vor = stuecke.length ? stuecke[stuecke.length - 1] : null;
    const vorMenge = vor && vor.includes(":") ? vor.slice(vor.lastIndexOf(":") + 1).trim() : null;
    if (vorMenge != null && NUR_ZIFFERN.test(roh) && /^-?\d[\d.]*$/.test(vorMenge)) stuecke[stuecke.length - 1] = vor + "," + roh;
    else stuecke.push(roh);
  }
  return stuecke.map((s) => {
    const i = s.lastIndexOf(":");
    const name = clean(i < 0 ? s : s.slice(0, i));
    const menge = i < 0 ? null : zahlAusDe(s.slice(i + 1));
    return { name, menge };
  }).filter((m) => m.name);
}

/** L'inverse, pour le champ : « ATWS: 4, Kabel: 1,5 » (virgule décimale). */
export function sollMaterialText(liste) {
  return (Array.isArray(liste) ? liste : []).filter((m) => m && clean(m.name))
    .map((m) => (m.menge == null || m.menge === "" ? clean(m.name) : `${clean(m.name)}: ${String(m.menge).replace(".", ",")}`))
    .join(", ");
}

/** Les Mengen d'un Leistungsnachweis telles qu'on les tape (« 5,5 », « 1.150,5 »)
 *  → { mengen: { nr: nombre ≠ 0 }, ungueltig: [nr] }. Un champ vide ou « 0 »
 *  n'entre pas ; un champ rempli qui n'est pas un nombre se NOMME (il était
 *  jeté sans un mot) ; un nombre négatif aussi sous la clé projekte:ln_menge_ab_null_1204 (décimal ≥ 0). */
export function lnMengenAusEingabe(eingabe) {
  const mengen = {}, ungueltig = [];
  for (const [nr, v] of Object.entries(eingabe || {})) {
    if (clean(v) === "") continue;
    const z = zahlAusDe(v);
    if (z == null || (z < 0 && mengeAbNullAn())) ungueltig.push(nr);   // M10-C5 D6b : une quantité LN est un décimal ≥ 0 (spec Erfassung K…AA)
    else if (z) mengen[nr] = z;
  }
  return { mengen, ungueltig };
}

/** Un geste d'écriture et sa parole : `true` quand c'est écrit ; un échec
 *  parle (toast « err ») et rend `false` — l'appelant ne dit « ✓ » et ne vide
 *  son champ que sur `true`. */
export async function schreibGeste(fn, toast) {
  try { await fn(); return true; }
  catch (e) { if (toast) toast(String((e && e.message) || e), "err"); return false; }
}
