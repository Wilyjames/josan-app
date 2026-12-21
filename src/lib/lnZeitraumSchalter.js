// ============================================================
//  14.11.2026 · TRAIN 41 · P3 P74 — L'INTERRUPTEUR DU LN-ZEITRAUM PAR BAUSTELLE.
//  `lnZeitraum.js` reste PUR (ni lecture ni horloge) : la lecture de la carte
//  read_from vit ici.
//
//  `read_from["ln:zeitraum_baustelle"] = "an"`, AUS par défaut. À AUS :
//    · le réglage « LN-Zeitraum » n'est pas offert dans l'écran LNW ;
//    · un réglage déjà posé dans les Stammdaten n'est PAS lu (`lnZeitraum` =
//      null) : LN, Vorbereitung et Checkliste naissent comme hier.
//  À AN : le réglage s'affiche et découpe par période (lnZeitraum.js).
//  Les deux autres interrupteurs du lot restent indépendants :
//  ln:auf_kommando (naissance sur commande) et ln:menage (ménage).
//  Fiche : docs/schalter/ln-zeitraum-baustelle.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const SCHALTER_ZEITRAUM_BAUSTELLE = "ln:zeitraum_baustelle";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnZeitraumBaustelleSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : le réglage par Baustelle est offert et lu. Absent, autre valeur, carte illisible : AUS. */
export function lnZeitraumBaustelleAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(SCHALTER_ZEITRAUM_BAUSTELLE) === true; } catch { return false; }
}
