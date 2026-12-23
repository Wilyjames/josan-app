// ============================================================
//  A5 (23.12.2026) · une semaine de Lohn — L'ÉCRAN « LOHN-MONAT » EXPLIQUE SON BRUTTO.
//
//  « Lohn (automatisch) » nomme chaque part du Brutto (Aufstockung 8 h, AZK-Geld,
//  Ausgleich Vormonat) ; la sous-vue « Lohn-Monat », son impression et son CSV
//  « Grundlage » les comptaient dans le Brutto sans les nommer :
//  1.657,50 + 331,50 ≠ 2.099,50. Aucun montant ne change ici : on ne fait que dire
//  ce que `berechneLohnMonat` a déjà additionné (logic.js, `A.brutto = …`).
//  Une part absente du mois n'a ni puce ni colonne : le fichier d'hier reste le même.
// ============================================================
import { MINDEST_SPALTE, AZK_SPALTE, AUSGLEICH_SPALTE } from "./logic.js";

const TEILE = Object.freeze([
  Object.freeze({ feld: "mindest", spalte: MINDEST_SPALTE, text: "Aufstockung 8 h" }),
  Object.freeze({ feld: "azkAuszahlung", spalte: AZK_SPALTE, text: "AZK-Geld" }),
  Object.freeze({ feld: "ausgleich", spalte: AUSGLEICH_SPALTE, text: "Ausgleich Vormonat" }),
]);
const zahl = (x) => +x || 0;

/** Les parts d'argent d'une ligne (ou du total) que ses colonnes ne montrent pas. */
export const grundlageTeile = (v) => TEILE.filter((t) => v && zahl(v[t.feld]) !== 0)
  .map((t) => ({ feld: t.feld, text: t.text, betrag: zahl(v[t.feld]) }));

/** Le total des parts, lu sur les lignes montrées. */
export const grundlageTeileSumme = (rows) => Object.fromEntries(TEILE.map((t) => [t.feld,
  Math.round(Object.values(rows || {}).reduce((s, v) => s + zahl(v && v[t.feld]), 0) * 100) / 100]));

/** Les colonnes du CSV « Grundlage », entre AbwesenheitBezahlt et Brutto, aux noms du CSV du module. */
export function grundlageCsvSpalten(rows) {
  const da = TEILE.filter((t) => Object.values(rows || {}).some((v) => zahl(v && v[t.feld]) !== 0));
  return { kopf: da.map((t) => `${t.spalte};`).join(""), werte: (v) => da.map((t) => zahl(v && v[t.feld]).toFixed(2)) };
}

const TAGE = Object.freeze([["Urlaub", "🏖", "blue"], ["UP", "🎓", ""], ["Feiertag", "🎌", "amber"]]);
/** Les jours d'absence du mois à côté du nom (Krank a déjà sa puce dans la vue). */
export const grundlageTage = (v) => TAGE.map(([art, bild, ton]) => ({ art, bild, ton,
  n: ((v && v.katTage) || []).filter((k) => k && k.kuerzel === art).length })).filter((t) => t.n > 0);
