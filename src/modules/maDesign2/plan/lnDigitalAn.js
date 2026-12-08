// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (revue ln, décision n° 5) — le Plan n'offre « digital ✓ » / « digital erfasst ✓ » que si
//  la porte serveur l'admet (ln/maDigital.js lnMaDigitalErlaubt : migrations 20261111306000 + 20261111306100 posées et
//  frein `read_from["ln_ma_digital"]` pas « aus »). Avant : le bouton était offert et échouait (42501) à chaque tap.
//  Une seule question pour tout l'écran (toutes les cartes et le panneau partagent la réponse, gardée 60 s, « non »
//  compris) ; tant qu'elle n'a pas répondu, le bouton n'est pas offert. Banc : mod-rev-ma-design-1111/ln-digital-an.test.jsx.
// ============================================================
import { lnMaDigitalErlaubt } from "../../ln/maDigital.js";


/** Le bouton LN « digital » est-il offert ? JAMAIS (M3 08.12, ordre de la propriétaire : « digital n'existe plus »).
 *  Le hook garde sa forme (MaPlan l'appelle encore) mais ne demande plus rien au serveur. */
// eslint-disable-next-line no-unused-vars
export function useLnDigitalAn(frage = lnMaDigitalErlaubt) {
  return false;
}

/** Pour les bancs d'hier : sans effet (M3 08.12) — même « oui » forcé, le bouton n'existe plus. */
// eslint-disable-next-line no-unused-vars
export function lnDigitalAnSetzen(wert) {}
