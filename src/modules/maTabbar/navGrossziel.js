// ============================================================
//  T44 · P58 (b) — LA CIBLE TACTILE DES SEPT BOUTONS DE LA NAVIGATION MA.
//
//  Mesuré au navigateur (banc src/__tests__/t44-p58/p58-48px.nav.test.jsx,
//  Chromium, vraies feuilles : styles/ma-app.js#MA_APP_CSS et
//  maTabbar/maquette-tabbar.css) :
//   · téléphone 390 px, barre du bas `.mx-tabbar`, six boutons → déjà ≥ 48 px ;
//   · bureau 1280 px, menu de gauche `.mx-side`, six onglets + profil = SEPT
//     boutons → 40 px de haut. Sous la cible.
//
//  La règle de la maison est 48 px (celle du `.jd-knopf`) ; WCAG 2.2 AA 2.5.8
//  n'exige que 24. Le bureau n'est pas que la souris : une tablette en paysage
//  passe les 1024 px et reçoit le menu de gauche.
//
//  CE QUE CE MODULE NE FAIT PAS : il ne change ni le NOMBRE ni l'ORDRE des
//  boutons (décision M3 du 17.11, 07:14Z : aucun onglet ajouté). Il ne pose
//  qu'un attribut, que la feuille de placement lit.
//
//  Interrupteur `ma:nav_grossziel`, livré ÉTEINT : sans lui, aucun attribut,
//  aucune règle, la barre d'aujourd'hui à l'octet.
//  Fiche : docs/schalter/ma-nav-grossziel.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const NAV_GROSSZIEL_SCHALTER = "ma:nav_grossziel";

let FORCE = null;   // forçage de banc seulement ; `null` = on lit la carte
export function navGrosszielSetzen(an) { FORCE = an == null ? null : !!an; }

/** La cible agrandie est-elle demandée ? Éteinte par défaut. */
export function navGrosszielAn() {
  if (FORCE !== null) return FORCE;
  try { return schalterAn(NAV_GROSSZIEL_SCHALTER) === true; } catch { return false; }
}

/** L'attribut à poser sur `.mx-side` / `.mx-tabbar` — `undefined` quand la clé
 *  est éteinte, pour que le marquage reste identique à celui d'aujourd'hui. */
export function grosszielAttr() { return navGrosszielAn() ? "" : undefined; }
