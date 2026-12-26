// ZWILLING-LOHN 1223 (Z4) — le mois avec lequel l'écran Lohn doit s'ouvrir, quand un autre écran y envoie (« Lohn freigeben » pour 11.2026 ouvrait 12.2026).
//  En mémoire, une demi-minute au plus : une visite plus tard, l'écran choisit son mois comme avant. Personne ne l'a posé : null, comme avant.
import { zielWunsch } from "../../lib/navigation/zielWunsch1226.js";
let wunsch = null;
/** S2 26.12 : « Zur Quelle » einer Antwort über November öffnet November. */
export const wilyMonat = (schirme, jetzt = Date.now()) => { const w = zielWunsch(schirme, jetzt); return w && w.zeit && w.zeit.periode === "monat" ? String(w.zeit.anker).slice(0, 7) : null; };
export function lohnMonatWuenschen(monat, jetzt = Date.now()) { wunsch = /^\d{4}-\d{2}$/.test(String(monat || "")) ? { monat, bis: jetzt + 30000 } : null; }
/** « Einzelne in der Zeiterfassung entscheiden » : l'écran Lohn-Monat s'ouvre sur ce mois, volet Zeiterfassung, filtré sur les Schichten avec d'autres heures que le plan (hier : le tableau de la semaine en cours). */
let zeit = 0;
let zeitIds = null;
/** `ids` : les Schichten à régler une par une (même numéro que la ligne de la Zeiterfassung) ; sans elles, le filtre « Abweichung » comme avant. */
export function lohnZeitWuenschen(monat, jetzt = Date.now(), ids = null) { lohnMonatWuenschen(monat, jetzt); zeit = wunsch ? jetzt + 30000 : 0; zeitIds = wunsch && Array.isArray(ids) && ids.length ? [...ids] : null; }
export const lohnZeitIds = (jetzt = Date.now()) => (jetzt < zeit ? zeitIds : null);
export const lohnZeitWunsch = (jetzt = Date.now()) => jetzt < zeit;
export const lohnMonatWunsch = (jetzt = Date.now()) => (wunsch && jetzt < wunsch.bis ? wunsch.monat : wilyMonat(["lohn", "lohnmonat", "lohnauto"], jetzt));
/** « Abwesend und trotzdem Stunden » (24.12) : les Abwesenheiten s'ouvrent sur ce mois, cette personne et les jours en cause (hier : « nur aktuelle & kommende », donc sans novembre). Une cible sans mois efface le souhait. */
let abw = null;
export function abwesenheitWuenschen(z, jetzt = Date.now()) { abw = z && /^\d{4}-\d{2}$/.test(String(z.monat || "")) ? { monat: z.monat, name: String(z.name || ""), faelle: Array.isArray(z.faelle) ? z.faelle : [], bis: jetzt + 30000 } : null; }
export const abwesenheitWunsch = (jetzt = Date.now()) => (abw && jetzt < abw.bis ? abw : null);
