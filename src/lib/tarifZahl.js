// EXT-08 (28.10.2026) — l'écriture d'un taux ou d'un prix dans les matrices
// de tarifs (TarifFeld). Affichage avec la virgule de la maison, émission dans
// la forme exacte du champ numérique d'hier : les valeurs ne bougent pas.
import { deZahl } from "./eingabeUrteil.js";

/** 19.5 → « 19,5 » ; vide reste vide. Aucun arrondi, aucun séparateur de milliers. */
export function kommaText(v) {
  if (v == null || v === "") return "";
  const n = typeof v === "number" ? v : (/^[+-]?\d+(\.\d+)?$/.test(String(v).trim()) ? Number(v) : deZahl(v));   // audit 11.11 (mod-lib G7) : « 19.125 » émis par punktText est 19,125, pas 19125
  return Number.isFinite(n) ? String(n).replace(".", ",") : String(v);
}

/** Le texte tapé, rendu dans la forme qu'émettait le champ numérique :
 *  « 19,5 » → "19.5", "" → "", illisible → null (rien à émettre). */
export function punktText(t) {
  const s = String(t ?? "").trim();
  if (!s) return "";
  const n = deZahl(s);
  return Number.isFinite(n) ? String(n) : null;
}
