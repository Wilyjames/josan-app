// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1 : G9, G10) — clé `hotfix:fenster_soll_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-fenster-soll-1216.md.
//   G9  : le Soll d'une condition est réglé « je Woche » (eineSeite/SollZiele.jsx), mais les heures bloquées se comptent
//         sur toute la fenêtre des conditions (aujourd'hui + Vorlauf, 29 jours par défaut) : on comparait 64 Std. sur
//         29 jours à 16 Std. d'une semaine. Le Soll admis est ramené à la même fenêtre : Soll × Tage / 7, et on le dit.
//   G10 : la liste « Noch nicht nachgewiesen » du maillon 5 vient de la fenêtre de la Kette, pas du curseur du Leitstand :
//         on affiche sa période (KW et dates) au lieu de la laisser passer pour celle du curseur.
//  Fonctions PURES ; clé AUS : les appelants gardent la branche d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const FENSTER_SOLL_SCHALTER = "hotfix:fenster_soll_1216";
export function fensterSollAn() {
  try { return schalterAn(FENSTER_SOLL_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;
/** Les jours de la fenêtre des conditions : aujourd'hui compris + Vorlauf (stundenKette.bedingungsEinsaetze). */
export const fensterTage = (vorlauf) => (Number.isFinite(Number(vorlauf)) && Number(vorlauf) > 0 ? Math.round(Number(vorlauf)) + 1 : null);
/** Le Soll « je Woche » ramené à la fenêtre ; `null` si la fenêtre est inconnue (jamais un faux 0). */
export function sollImFenster(wertJeWoche, tage) {
  const w = Number(wertJeWoche), t = Number(tage);
  if (!Number.isFinite(w) || !(w > 0) || !Number.isFinite(t) || !(t > 0)) return null;
  return R1((w * t) / 7);
}
/** « erlaubt 66,3 Std. in 29 Tagen (16 Std. je Woche) ». `std` formate des heures. */
export function erlaubtText(sollFenster, tage, wertJeWoche, std) {
  if (sollFenster == null || !tage) return "";
  return `erlaubt ${std(sollFenster)} in ${tage} Tagen (${std(wertJeWoche)} je Woche)`;
}
/** « Zeitraum: KW 50–51 · 07.12.–15.12.2026 » — la période de la Kette, telle quelle. */
export function zeitraumText(z) {
  return z && typeof z.text === "string" && z.text ? `Zeitraum: ${z.text}` : "";
}
