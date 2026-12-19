// ============================================================
//  perf:planspiel_saeubern_spaet_1219 — le nettoyage des fiches du Planspiel (ficheSaeubern) hors du démarrage.
//  lesen/fiche.js (morceau partagé « geteilt-spaet », évalué au démarrage de l'app) nettoyait tout son relevé à l'import (≈ 550 ms CPU ×4).
//  AUS (défaut, clé absente ou ≠ « an ») : rien ne change — fiche.js nettoie au chargement, comme hier ; ce module ne fait RIEN.
//  AN : fiche.js ne nettoie qu'au premier accès au relevé (même fonction, même résultat) ; ICI, à l'ouverture du Planspiel,
//  le nettoyage est planifié au repos du navigateur (requestIdleCallback, au plus 3 s ; repli : minuteur de 250 ms, Safari),
//  donc après le premier rendu de la ville. Un clic sur une fiche avant le repos nettoie à la demande.
//  Fiche : docs/schalter/perf-planspiel-saeubern-spaet-1219.md.
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";

export const SAEUBERN_SPAET_SCHALTER = "perf:planspiel_saeubern_spaet_1219";   // la même chaîne que lesen/fiche.js
export const SAEUBERN_REPLI_MS = 250;
export const SAEUBERN_TIMEOUT_MS = 3000;
export const saeubernSpaetAn = () => perfSchalterAn(SAEUBERN_SPAET_SCHALTER);

/** Planifie `vorwaermen` (ficheVorwaermen de lesen/fiche.js). Rend "aus" (rien), "spaet" (planifié) ou "nichts". Les paramètres sont les portes des bancs. */
export function ficheSaeubernPlanen(vorwaermen, { an = saeubernSpaetAn, fenster = typeof window !== "undefined" ? window : null, uhr = (f, ms) => setTimeout(f, ms) } = {}) {
  if (typeof vorwaermen !== "function") return "nichts";
  let spaet = false; try { spaet = an() === true; } catch { spaet = false; }
  if (!spaet) return "aus";
  const los = () => { try { vorwaermen(); } catch { /* la première lecture réessaie et rend null comme hier */ } };
  if (fenster && typeof fenster.requestIdleCallback === "function") fenster.requestIdleCallback(los, { timeout: SAEUBERN_TIMEOUT_MS }); else uhr(los, SAEUBERN_REPLI_MS);
  return "spaet";
}
