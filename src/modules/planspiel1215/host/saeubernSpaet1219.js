// ============================================================
//  perf:planspiel_saeubern_spaet_1219 — le nettoyage des fiches du Planspiel (ficheSaeubern) part APRÈS le premier rendu.
//  Avant : lesen/fiche.js nettoyait tout son relevé (fiche.gen.json) à l'import, avant que la ville ne s'affiche.
//  AUS (défaut, clé absente ou ≠ « an ») : le nettoyage tourne tout de suite après l'import, comme hier (même ordre, mêmes textes).
//  AN : il est planifié au repos du navigateur (requestIdleCallback, au plus 3 s ; sans lui : un minuteur de 250 ms, Safari).
//  Le résultat est le même dans les deux cas : fiche.js nettoie aussi à la première lecture si un clic arrive avant.
//  Fiche : docs/schalter/perf-planspiel-saeubern-spaet-1219.md.
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";

export const SAEUBERN_SPAET_SCHALTER = "perf:planspiel_saeubern_spaet_1219";
export const SAEUBERN_REPLI_MS = 250;
export const SAEUBERN_TIMEOUT_MS = 3000;
export const saeubernSpaetAn = () => perfSchalterAn(SAEUBERN_SPAET_SCHALTER);

/** Lance `vorwaermen` (ficheVorwaermen de lesen/fiche.js). Rend "sofort" (AUS), "spaet" (AN) ou "nichts". Les paramètres sont les portes des bancs. */
export function ficheSaeubernPlanen(vorwaermen, { an = saeubernSpaetAn, fenster = typeof window !== "undefined" ? window : null, uhr = (f, ms) => setTimeout(f, ms) } = {}) {
  if (typeof vorwaermen !== "function") return "nichts";
  let spaet = false; try { spaet = an() === true; } catch { spaet = false; }
  const los = () => { try { vorwaermen(); } catch { /* la première lecture réessaie et rend null comme hier */ } };
  if (!spaet) { los(); return "sofort"; }
  if (fenster && typeof fenster.requestIdleCallback === "function") fenster.requestIdleCallback(los, { timeout: SAEUBERN_TIMEOUT_MS }); else uhr(los, SAEUBERN_REPLI_MS);
  return "spaet";
}
