// ============================================================
//  01.10.2026 · Wortlaut 336 et 337 — QUEL ORIGINAL POUR QUEL GABARIT.
//
//  Cette table vit SEULE, sans pdf-lib : l'écran d'un document a besoin de
//  savoir s'il sort sur un formulaire original (Wortlaut 339 ④, l'aperçu
//  montre l'original) sans charger pour autant le moteur de remplissage, qui
//  n'entre qu'au moment d'une sortie.
// ============================================================
export const ORIGINAL_CHECKLISTE = "baustellen-checkliste";
export const ORIGINAL_KONTROLLE = "interne-baustellenkontrolle";
export const ORIGINAL_LNW_FWD = "lnw-fwd";
export const ORIGINAL_LNW_INFRAGO = "lnw-infrago";

/** L'identifiant du GABARIT → l'original qui le porte. Le FSG s'écrit sur le
 *  formulaire du FWD : le propriétaire a remis UN vierge « pour fwd et fsg ». */
const NACH_GABARIT = Object.freeze({
  "Baustellen-Checkliste": ORIGINAL_CHECKLISTE,
  "JOS-QM-FB-IBK-001": ORIGINAL_KONTROLLE,
  "LNW-FWD": ORIGINAL_LNW_FWD,
  "LNW-FSG": ORIGINAL_LNW_FWD,
  "LNW-INFRAGO": ORIGINAL_LNW_INFRAGO,
});
export const ORIGINALE = Object.freeze([...new Set(Object.values(NACH_GABARIT))]);

/** L'original d'un gabarit, ou `null` : ce gabarit n'en a pas. */
export function originalSchluessel(gabarit) {
  const id = String((gabarit && gabarit.id) || "").trim();
  return Object.prototype.hasOwnProperty.call(NACH_GABARIT, id) ? NACH_GABARIT[id] : null;
}
