// ============================================================
//  V2 · ANSICHT · euro1219.js — la clé fix:n91_euro_1219, AUS par défaut (N91, 19.12.2026).
//  AN : les montants v2 non-paie s'affichent « 480,00 € » (virgule décimale, 2 décimales, espace insécable avant €, point
//  comme séparateur de milliers). Prix absent : « Preis nicht festgelegt », jamais un chiffre inventé.
//  AUS : euroAn() = false → chaque écran garde SON ancienne mise en forme, à l'octet. Aucune paie (aucun montant de paie ici).
//  Arithmétique en centimes entiers (même résultat en UTC et Europe/Berlin, indépendant de l'ICU) ; depuis le n°91 (20.12.2026),
//  le rendu passe par euro() de lib/format.js, sans ICU non plus. Fiche : docs/schalter/fix-n91-euro-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { euro } from "../../../lib/format.js";

export const EURO_SCHALTER = "fix:n91_euro_1219";
export const PREIS_FEHLT = "Preis nicht festgelegt";
const NBSP = "\u00a0";

export const euroAn = (karte = schalterAn) => { try { return karte(EURO_SCHALTER) === true; } catch { return false; } };

const zahl = (n) => (n == null || n === "" || typeof n === "boolean" ? NaN : Number(n));
/** 480 → « 480,00 € » ; 1234.5 → « 1.234,50 € » ; négatif → « −12,00 € » ; absent ou illisible → null. */
export function euroText(n) {
  const x = zahl(n);
  if (!Number.isFinite(x)) return null;
  const c = Math.round(Math.abs(x) * 100);
  // n°91 (20.12.2026) : les centimes entiers passent par le formateur commun (euro() de lib/format.js), puis l'espace devient insécable.
  // Mêmes octets qu'avant (balayage du banc n91-euro-texte-1220) : c / 100 est exact à deux décimales, euro() ne le rearrondit pas.
  return (x < 0 && c > 0 ? "−" : "") + euro(c / 100).replace(" ", NBSP);
}
/** Avec signe : « +160,00 € », « −160,00 € » ; absent → null. */
export function euroSigniert(n) {
  const t = euroText(Math.abs(zahl(n)));
  if (t == null) return null;
  return `${zahl(n) >= 0 ? "+" : "−"}${t}`;
}
/** Un PRIX : absent → « Preis nicht festgelegt » (jamais 0 € inventé). */
export const preisText = (n) => euroText(n) ?? PREIS_FEHLT;

// Phrases composées par les moteurs (« A und B zu schützen kostet jetzt 400 € »): AN → les montants entiers deviennent « 400,00 € ».
// Un montant déjà « 55,00 € » (espace insécable) reste tel quel. AUS (ou texte illisible) → le texte lui-même. Pas de lookbehind.
const BETRAG_IM_TEXT = /([+−-]?)(\d+(?:\.\d{3})*)(,\d+)?([ \u00a0])€/g;
export function euroImText(t, karte = schalterAn) {
  if (typeof t !== "string" || !euroAn(karte)) return t;
  return t.replace(BETRAG_IM_TEXT, (m, vz, ganz, dez, sp) => {
    if (dez && dez.length === 3 && sp === NBSP) return m;
    const roh = euroText(Number(`${ganz.replace(/\./g, "")}${dez ? dez.replace(",", ".") : ""}`));
    return roh == null ? m : `${vz}${roh}`;
  });
}
