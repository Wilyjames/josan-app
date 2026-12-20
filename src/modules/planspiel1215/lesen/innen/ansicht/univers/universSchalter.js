// ============================================================
//  P-INNEN-UNIVERS · 20.12.2026 (ordre n°92) — l'intérieur DESSINÉ, derrière la clé concept:planspiel_innen_univers_1220 (AUS).
//  Fiche : docs/schalter/concept-planspiel-innen-univers-1220.md ; plan : docs/plan-1217/compte3/P-INNEN-UNIVERS.md.
//  UNIVERS_DOMAENEN : les domaines dont l'intérieur s'ouvre en vue dessinée. Une fenêtre qui ajoute un domaine ajoute SA ligne ici
//  (et, si ses objekte ne sont pas un tableau, son adaptateur dans universModell.js#ADAPTER). AUS ou clé illisible : rien ne change.
// ============================================================
import { schalterAn } from "../../../../../../lib/schalterKarte.js";

export const UNIVERS_SCHALTER = "concept:planspiel_innen_univers_1220";

export const UNIVERS_DOMAENEN = Object.freeze([
  "kraftstoff",   // P-INNEN-UNIVERS (Opus), le premier
  "mitarbeiter",  // P-INNEN-UNIVERS-MA (Sonnet)
  "baustelle",    // P-INNEN-UNIVERS-BAU (Sonnet)
  // P-INNEN-UNIVERS-2 (Opus), lot 1 : vue générique (objekte = tableau), sources dessinées dans universModell.js#BILD_QUELLEN
  "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "antraege",
  // P-INNEN-UNIVERS-2, lot 2 : vue générique
  "finanzen", "berichte", "qm", "verwaltung", "kommunikation", "signale",   // projekte : NON (Projekte reste OFF, règle du compte, COORD3 09:05Z)
  // P-INNEN-UNIVERS-2, lot 2 : zwilling (vue générique) ; wochenplan et profil (vues spéciales : la Liste reste la leur)
  "zwilling", "wochenplan", "profil",
]);

/** Vrai seulement si la carte dit « an » ; toute erreur = AUS. */
export function universAn({ schalter = schalterAn } = {}) {
  try { return schalter(UNIVERS_SCHALTER) === true; } catch { return false; }
}

/** Le domaine s'ouvre-t-il dessiné ? (clé AN et domaine dans la table) */
export function universFuer(domaene, opts) {
  return typeof domaene === "string" && UNIVERS_DOMAENEN.includes(domaene) && universAn(opts);
}
