// ZWILLING-LOHN 1223 (Z4) — le mois avec lequel l'écran Lohn doit s'ouvrir, quand un autre écran y envoie (« Lohn freigeben » pour 11.2026 ouvrait 12.2026).
//  En mémoire, une demi-minute au plus : une visite plus tard, l'écran choisit son mois comme avant. Personne ne l'a posé : null, comme avant.
let wunsch = null;
export function lohnMonatWuenschen(monat, jetzt = Date.now()) { wunsch = /^\d{4}-\d{2}$/.test(String(monat || "")) ? { monat, bis: jetzt + 30000 } : null; }
export const lohnMonatWunsch = (jetzt = Date.now()) => (wunsch && jetzt < wunsch.bis ? wunsch.monat : null);
