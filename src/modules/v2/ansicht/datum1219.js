// ============================================================
//  V2 · R2 · fix:v2_r2_datum_1219 (19.12.2026, verdict CSS R2) — les dates à l'écran en TT.MM.JJJJ, jamais en ISO.
//  Relevé (banc recette/__tests__/css-verdict-r2-1219-chromium) : Lage voll « Stand: 2026-12-18 » (et le volet Experte :
//  Fenster, Stand) ; Wochenplan réel « 2026-12-14 – 2026-12-20 » ; bande des sources « Echte Daten · … · von – bis ».
//  AN : chaque date ISO d'un texte affiché devient TT.MM.JJJJ (au rendu ; le modèle et ses bancs ne changent pas).
//  AUS : la valeur rendue telle quelle (même objet) → l'écran d'avant, à l'octet.
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_DATUM = "fix:v2_r2_datum_1219";
export const datumAn = () => { try { return schalterAn(V2_DATUM) === true; } catch { return false; } };
const ISO = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
/** Le texte avec ses dates ISO en TT.MM.JJJJ (clé AN) ; clé AUS, ou valeur qui n'est pas un texte : la valeur inchangée. */
export const datumDe = (x) => (typeof x === "string" && datumAn() ? x.replace(ISO, "$3.$2.$1") : x);
