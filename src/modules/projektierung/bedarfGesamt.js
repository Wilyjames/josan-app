// ============================================================
//  PROJEKTIERUNG · LE MATÉRIEL ENTIER D'UN DOSSIER (calcul pur)
//
//  `bedarf.js` rassemble le matériel du plan calculé ; trois autres calculs
//  du dossier ont leur propre liste : la Lf-Signalisierung (lfAusPlan.js),
//  la planification des Feste Absperrungen (faPlanung.js) et les cas
//  spéciaux (sonderfaelle.js). Ce fichier les réunit, pour que l'écran
//  « Material », le PDF ET le contrôle de la planification (planKontrolle.js)
//  comptent LA MÊME liste. Avant lui, le contrôle ne recevait que la
//  première ; une Schicht pouvait donc sortir « conforme » sans les
//  Lf-Signale ni les éléments de la Feste Absperrung.
// ============================================================
import { bedarfVon } from "./bedarf.js";
import { lfBerechnen } from "./lfAusPlan.js";
import { faPlanung } from "./faPlanung.js";
import { sonderMaterial } from "./sonderfaelle.js";

/**
 * Les listes des autres calculs du dossier, dans la forme que `bedarfVon()`
 * attend (`weitereListen`). `lfErgebnis` : le rendu de `lfBerechnen()` s'il
 * est déjà calculé (l'écran le tient), sinon il est calculé ici.
 * @param {object} modell   le plan lu corrigé
 * @param {object} plan     le plan calculé (planVon)
 * @param {object} optionen dossier.optionen : lf, fa, sonder, betra
 * @param {{haus?:object, lfErgebnis?:object}} [mehr]
 * @returns {{lf:Array, fa:Array, sonder:Array}|null}  null sans plan ou sans modèle
 */
export function weitereListenVon(modell, plan, optionen, { haus, lfErgebnis = null } = {}) {
  if (!plan || !modell) return null;
  const o = optionen || {};
  const lf = lfErgebnis || lfBerechnen(modell, plan, o.lf, o.betra);
  const fa = Array.isArray(plan.festeAbsperrungen) && plan.festeAbsperrungen.length ? faPlanung(modell, plan, o.fa, { haus }).material : [];
  return { lf: lf ? lf.material : [], fa, sonder: sonderMaterial(modell, plan, o.sonder, { haus }) };
}

/**
 * Le matériel entier du dossier : plan calculé + Lf + Feste Absperrung + cas spéciaux.
 * @param {object} plan
 * @param {{optionen?:object, modell?:object, haus?:object, schichten?:Array, lfErgebnis?:object}} [mehr]
 */
export function materialGesamt(plan, { optionen = {}, modell = null, haus, schichten, lfErgebnis = null } = {}) {
  return bedarfVon(plan, { optionen, modell, schichten, haus, weitereListen: weitereListenVon(modell, plan, optionen, { haus, lfErgebnis }) });
}
