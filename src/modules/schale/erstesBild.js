// ============================================================
//  F10 · A10 (D5, COORD2 21:15Z, lot c3/f10-erstes-bild-1219) — LE PREMIER ÉCRAN PAR PROFIL, selon
//  ARBITRAGE.erstesBild (src/modules/v2/zeit/glossar.js) :
//    leitung → « Entscheidungen » · feld → « nächster Einsatz » · sachbearbeitung → « datierte Pflichten ».
//
//  Clé concept:v2_erstes_bild_1219, livrée AUS. Elle n'agit qu'avec concept:v2_echte_daten_1217 AN aussi.
//  AUS (absente, illisible, toute valeur ≠ « an ») ou données réelles AUS : `erstesBildAnsicht` rend null, et
//  l'enveloppe (startWahl.js) rend exactement ce qu'elle rendait.
//
//  OÙ : src/lib/roles.js est gelé (T44 · P47b) et App.jsx est épinglé. Le choix passe donc par l'enveloppe
//  startWahl.js, que App.jsx appelle déjà au démarrage (sous schale:qcm_p1_schirm, « an » en prod).
//  La coche « direkt auf den Plan » du profil passe AVANT : un choix personnel l'emporte.
//
//  LES GROUPES. leitung = chefin, master (v2/pilot/plan.js LEITUNG). feld = comptes Mitarbeiter (plan.js
//  MITARBEITER) : ils n'entrent pas par la Disposition ; leur app ouvre déjà le plan sur la Schicht du jour,
//  sinon la prochaine (lib/maStartPlan.js) — rien ne change ici pour eux. sachbearbeitung : NON DÉFINI dans
//  le code — PROPOSITION ci-dessous (profils à écran de métier). teamleiter, einsatzleiter : non définis,
//  inchangés. lohn : hors (Lohn manuell), inchangé.
//
//  Les écrans visés existent déjà : « entscheidungen » (vue D5) et « todos » (Meine Aufgaben, Fristen). Un
//  écran absent du menu VIVANT (ansichtenVon, role_permissions) n'est jamais l'accueil : null, rien ne change.
//  PUR : aucune lecture réseau, aucune écriture.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { ansichtenVon, istProfil } from "../../lib/roles.js";
import { ARBITRAGE } from "../v2/zeit/glossar.js";

export const ERSTES_BILD_SCHALTER = "concept:v2_erstes_bild_1219";
export const ECHTE_DATEN_SCHALTER = "concept:v2_echte_daten_1217";

/** Les groupes d'A10. `sachbearbeitung` est une PROPOSITION (non défini dans le code). */
export const ERSTES_BILD_GRUPPE = Object.freeze({
  leitung: Object.freeze(["chefin", "master"]),
  feld: Object.freeze([]),
  sachbearbeitung: Object.freeze(["statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]),
});

/** Le libellé d'ARBITRAGE → l'écran existant qui le porte. « nächster Einsatz » : l'app Mitarbeiter (plan), pas d'écran ici. */
export const ERSTES_BILD_ANSICHT = Object.freeze({ "Entscheidungen": "entscheidungen", "datierte Pflichten": "todos" });

let forciert = null;
/** Banc seulement : `true`/`false` force les deux clés, `null` rend la main à la carte. */
export function erstesBildSetzen(an) { forciert = an == null ? null : !!an; }

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** Vrai seulement si concept:v2_erstes_bild_1219 ET concept:v2_echte_daten_1217 sont « an ». */
export function erstesBildAn() {
  if (forciert !== null) return forciert;
  return an(ERSTES_BILD_SCHALTER) && an(ECHTE_DATEN_SCHALTER);
}

/** Le groupe d'un profil, ou null (non défini → inchangé). */
export function erstesBildGruppe(drole) {
  for (const g of Object.keys(ERSTES_BILD_GRUPPE)) if (ERSTES_BILD_GRUPPE[g].includes(drole)) return g;
  return null;
}

/** L'écran d'arrivée selon A10, ou null (clé AUS, groupe non défini, écran absent du menu vivant). */
export function erstesBildAnsicht(drole) {
  if (!erstesBildAn()) return null;
  if (!istProfil(drole)) return null;
  const g = erstesBildGruppe(drole);
  const bild = g ? ARBITRAGE.erstesBild[g] : null;
  const v = bild ? ERSTES_BILD_ANSICHT[bild] : null;
  if (!v) return null;
  let menu = null;
  try { menu = ansichtenVon(drole); } catch { return null; }
  return Array.isArray(menu) && menu.includes(v) ? v : null;
}
