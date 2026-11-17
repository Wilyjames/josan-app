// ============================================================
//  PROJEKTIERUNG · LE CAS « FESTE ABSPERRUNG » : L'ABSCHNITT 1, ET RIEN D'AUTRE (pur)
//
//  Le propriétaire, 17.11.2026 : « Pour les FA, il suffit juste de remplir le
//  Abschnitt 1 et puis tu t'arrêtes. Pas de Projektierung. » Ses exemples sont
//  des paires : le plan des travaux, dont une voie voisine reçoit une Feste
//  Absperrung, et le plan « Auf- und Abbau Feste Absperrung » que la maison
//  établit pour la monter et la démonter, et dont elle remplit l'Abschnitt 1.
//
//  Sous la clé projektierung:fa_nur_abschnitt1 (le calcul est alors passé par
//  ohneFaProjektierung, logic.js), un dossier est dans l'un de ces deux cas :
//    · ABSCHNITT1 : le plan fixe une Feste Absperrung et ne demande aucune
//      feuille (ni système d'avertissement, ni plan de postes, ni
//      Absperrposten). L'écran ne montre que l'Abschnitt 1 à remplir.
//    · AUF_ABBAU : le plan EST le plan « Auf- und Abbau Feste Absperrung »
//      (son 1.2 le dit). Il n'y a rien à projeter, et l'écran le dit.
//  Un plan qui demande AUSSI une feuille garde ses fonctions ; la Feste
//  Absperrung n'y a que son Abschnitt 1.
// ============================================================

export const FA_FALL = Object.freeze({ ABSCHNITT1: "abschnitt1", AUF_ABBAU: "auf_abbau" });

const leer = (liste) => !Array.isArray(liste) || liste.length === 0;
const istAufAbbau = (arbeiten) => /auf-?\s*(?:und|u\.|\/)\s*abbau/i.test(String(arbeiten || "")) && /feste\w*\s+absperrung/i.test(String(arbeiten || ""));

/**
 * @param {object|null} modell  le plan lu (avec ses corrections)
 * @param {object|null} plan    planVon() sous la clé : `faGleise` y est (logic.js : ohneFaProjektierung)
 * @returns {"abschnitt1"|"auf_abbau"|null}
 */
export function faFall(modell, plan) {
  if (!plan || typeof plan !== "object") return null;
  const weitere = plan.weitere || {};
  const ohneBlatt = !plan.projektierungNoetig && leer(plan.blaetter) && leer(weitere.postenplaene) && leer(weitere.absperrposten);
  if (!ohneBlatt) return null;
  if (!leer(plan.faGleise)) return FA_FALL.ABSCHNITT1;
  const a1 = (modell && Array.isArray(modell.abschnitte1) ? modell.abschnitte1 : []).filter((a) => a && String(a.arbeiten || "").trim() !== "");
  return a1.length > 0 && a1.every((a) => istAufAbbau(a.arbeiten)) ? FA_FALL.AUF_ABBAU : null;
}
