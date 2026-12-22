// ============================================================
//  T4 (QUELLEN, 19.12.2026, ordre COORD) — LE RÉSULTAT de la semaine affichée, calculé par l'HÔTE pour la Lage V2.
//  Avant : V2LageKopf.jsx et lage/V2LageVoll.jsx importaient `leitstandRechnen` (modell.js), dont la chaîne atteint la paie
//  (modell.js → stundenKette.js → lib/woche.js : tuyau T4 de keine-paie-jsx). Maintenant l'hôte Leitstand.jsx (ligne 343,
//  complément nommé T4 de LEITSTAND_ERGAENZUNGEN) passe à <V2LageKopf> la prop `lage` = CE RÉSULTAT ; la Lage ne calcule plus.
//  Règle COORD : un résultat, jamais une fonction ; lecture seule (rien n'est écrit).
//  Même calcul qu'avant, mot pour mot : `leitstandRechnen(daten, faelle || [], heute, "woche")`, erreur → null.
//  Même mémoire qu'avant (useMemo [daten, faelle, heute]) : mêmes références → le MÊME objet est rendu.
//  Lage invisible pour ce compte (même porte que V2LageKopf : v2SichtbarFuerIch(V2_ECRAN_LAGE)) → rien n'est calculé
//  (undefined) : clé AUS = aucun calcul de plus, app identique à l'octet.
// ============================================================
import { leitstandRechnen } from "./modell.js"; import { startZeitraum } from "../../../lib/einFenster1222.js";   // PLAN 1222 ; AUS : "woche"
import { einsatzWeltStand } from "../../../lib/einsatzWelt.js";
import { v2SichtbarFuerIch, V2_ECRAN_LAGE } from "../../v2/ansicht/schalter.js";

let letzte = null;

/** Le résultat de la semaine pour la Lage V2 ; undefined si la Lage n'est pas visible (rien n'est calculé). */
export function lageErgebnis(daten, faelle, heute) {
  if (!v2SichtbarFuerIch(V2_ECRAN_LAGE)) return undefined;
  if (letzte && letzte.daten === daten && letzte.faelle === faelle && letzte.heute === heute && letzte.welt === einsatzWeltStand()) return letzte.r;
  let r;
  try { r = leitstandRechnen(daten, faelle || [], heute, startZeitraum(heute)); } catch { r = null; }
  letzte = { daten, faelle, heute, r, welt: einsatzWeltStand() };   // les confirmations arrivées depuis : recalculer (jamais 100 % d'avant)
  return r;
}

/** Bancs seulement : oublie la dernière semaine calculée. */
export function _lageErgebnisVergessen() { letzte = null; }
