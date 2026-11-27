// ============================================================
//  TAGESBERICHT · LES MARQUEURS D'ÉTAT D'UN JOUR (hotfix légende, demande de la propriétaire, 27.11.2026 ;
//  clé tagesbericht:design seule — clé AUS, aucun écran ne les importe : mêmes octets).
//  « En regardant le tableau, à cause des légendes différenciées, on peut directement savoir ce qui se passe » :
//  chaque état a UN marqueur, reconnaissable d'un coup d'œil, même en noir et blanc — forme + couleur + lettre.
//    erfasst  : rond plein vert, « ✓ »            offen    : rond VIDE ambre (anneau), « ! »
//    urlaub   : carré arrondi turquoise, « U »    krank    : carré arrondi rouge, « K »
//    schulung : carré arrondi violet, « S »       frei     : carré arrondi ardoise, « F »
//    feiertag : carré arrondi brun-or, « FT »
//  Le week-end n'a pas de marqueur (sa colonne est teintée d’un voile gris) ; Heute garde son filet or.
//  Les statuts de TRAVAIL (Büro, Einsatz, Außendienst, Bereitschaft, Homeoffice) n'ont pas de marqueur propre dans
//  les grilles : un jour de travail est « erfasst » ou « offen » ; son statut est dans le title et l'aria-label.
//  Ce fichier ne lit rien et n'écrit rien : la règle (saisi, dû) reste celle de logic.js / kalenderZustand.js.
// ============================================================

/** Les marqueurs : le signe montré (aria-hidden) et le libellé (title, lecteur d'écran, légende). */
export const MARKEN = Object.freeze({
  erfasst: Object.freeze({ zeichen: "✓", label: "Erfasst" }),
  offen: Object.freeze({ zeichen: "!", label: "Offen" }),
  urlaub: Object.freeze({ zeichen: "U", label: "Urlaub" }),
  krank: Object.freeze({ zeichen: "K", label: "Krank" }),
  schulung: Object.freeze({ zeichen: "S", label: "Schulung" }),
  frei: Object.freeze({ zeichen: "F", label: "Frei" }),
  feiertag: Object.freeze({ zeichen: "FT", label: "Feiertag" }),
});

/** L'ordre de la légende. */
export const MARKEN_REIHE = Object.freeze(["erfasst", "offen", "urlaub", "krank", "schulung", "frei", "feiertag"]);

/** Les statuts du jour qui ont leur propre marqueur (ils passent avant « erfasst » : un jour Urlaub se lit « U »). */
export const MARKE_STATUS = Object.freeze(["urlaub", "krank", "schulung", "frei", "feiertag"]);

/** Le marqueur d'un jour : son statut s'il en a un propre ; sinon ✓ s'il est saisi ; sinon FT pour un férié RP ;
 *  sinon ! s'il est dû et non saisi ; sinon rien (week-end libre, jour à venir, hors affectation). */
export function markeVon({ status = "", erfasst = false, offen = false, feiertag = false } = {}) {
  if (MARKE_STATUS.includes(status)) return status;
  if (erfasst) return "erfasst";
  if (feiertag) return "feiertag";
  if (offen) return "offen";
  return null;
}
