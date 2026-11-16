// ============================================================
//  LA PORTE DU VORSCHLAG — un chiffre d'ARGENT ne naît qu'avec sa règle.
//
//  REVUE DE LA LIGNÉE WEG-TOLERANZ (24.10.2026, relève KW44). L'écran de la
//  demande (`components/KraftstoffAnfrage.jsx`) lit la règle du module par
//  `useQuery` et fabriquait son Vorschlag TOUT DE SUITE : tant que la lecture
//  n'était pas arrivée, il passait 0 % au fabricant. Le nombre montré, et
//  surtout celui que `einreichen` DÉPOSE, ne portait pas la tolérance — et la
//  ligne « inkl. Weg-Toleranz » se tait à 0 : rien ne nommait le manque.
//  Ce chiffre ne reste pas à l'écran : le Leitstand en tire l'Abweichung et
//  la Freigabe automatique s'y mesure (`korrekturBrauchtHand`) — un paiement
//  juste y paraissait un écart.
//
//  LA RÈGLE DE LA MAISON ÉTAIT DÉJÀ ÉCRITE, à un seul endroit : la
//  Wochenschätzung exige la lecture avant de dire un euro (`bereit`,
//  hooks.js:140, « jamais un défaut d'écran »). Cette porte la dit pour la
//  demande : sans règle lue, AUCUN chiffre. L'écran montre « — » et la
//  demande part sans montant (« Betrag offen », repository.js:642) : la
//  Disposition le pose, ou la RPC le calcule avec la MÊME règle
//  (migration 20261024150000). Un nombre muet et faux vaut moins qu'un
//  montant ouvert.
// ============================================================
import { betragVorschlag } from "./logic.js";
import { wegToleranzWert } from "./wegToleranz.js";

/**
 *  Le Tankgeld-Vorschlag d'une route, ou `null`.
 *  `regeln` est la LECTURE de `verbrauchRegeln()` : absente (pas encore
 *  arrivée, illisible) → `null`, jamais un montant sans sa tolérance.
 *  Sans km → `null` : il n'y a pas de trajet à majorer.
 */
export function vorschlagMitRegel({ kmGesamt, verbrauchL100, preisEurL, regeln } = {}) {
  if (!regeln) return null;
  if (kmGesamt == null) return null;
  return betragVorschlag(kmGesamt, verbrauchL100, preisEurL, wegToleranzWert(regeln));
}
