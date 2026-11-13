// HOTFIX 13.11 (propriétaire) · POSTE « OHNE PAUSE » — fichier neuf (relecture M2.s-lib37 : 0 ligne insérée dans lnOptimierung.js).
import { clean } from "./format.js"; import { planPauseAus } from "./lnOptimierung.js"; import { schalterAn } from "../data/backendFlag.js";
// ---------- HOTFIX 13.11 (propriétaire) · POSTE « OHNE PAUSE » ----------
//  « Dans le Lohn, les postes de 12 h « ohne Pause » sont comptés SANS déduction de pause. »
//  Le marqueur est porté par le POSTE, dans le champ que le plan a déjà : la cellule horaire du Kasten
//  (D.uhrzeit, woche.js:837), « 06:00-18:00 P0 » (format de planPauseAus) ou « 06:00-18:00 ohne Pause ».
//  splitUhrzeit (format.js) ne lit que le début : von–bis ne changent pas. AN + marqueur : pause 0 (plan et Ist,
//  lohn.js pauseFuerSchicht / istEinsatz), sans Stichtag. AUS (défaut), carte illisible ou cellule sans marqueur :
//  rien ne change. Indépendant de ③ (PAUSE_AUS_SCHICHTMODELL reste éteint, aucun autre poste ne bouge). Pas de borne de durée : P0 sur un poste de 8 h paie aussi 8 h sans pause.
//  Interrupteur : app_config read_from["lohn:ohne_pause_schicht"] === "an", lu à chaque calcul (le cache de
//  weekEinsaetze le prend dans sa clé). Fiche : docs/schalter/lohn-ohne-pause-schicht.md.
export const OHNE_PAUSE_SCHICHT_SCHALTER = "lohn:ohne_pause_schicht";
var OHNE_PAUSE_SCHICHT;   // undefined = la carte app_config ; true/false = forcé par un banc
export function ohnePauseSchichtAn() {
  if (OHNE_PAUSE_SCHICHT !== undefined) return OHNE_PAUSE_SCHICHT;
  try { return schalterAn(OHNE_PAUSE_SCHICHT_SCHALTER) === true; } catch { return false; }
}
export function ohnePauseSchichtSetzen(an) { OHNE_PAUSE_SCHICHT = an == null ? undefined : !!an; }
/** La cellule du poste dit-elle « sans pause » (P0, Pause 0, ohne Pause) ? Un nombre n'est pas un marqueur. */
export function ohnePauseMarke(quelle) {
  if (typeof quelle !== "string") return false;
  return /(?:^|[\s(,;/])ohne\s*pause\s*\)?\s*$/i.test(clean(quelle)) || planPauseAus(quelle) === 0;
}
/** Pause 0 pour ce poste ? (marqueur ET interrupteur AN) */
export function ohnePauseSchicht(quelle) { return ohnePauseMarke(quelle) && ohnePauseSchichtAn(); }
/** L'heure du poste sans le marqueur (pour les contrôles de format de l'écran) ; sans marqueur : la cellule telle quelle. */
export function uhrzeitOhnePauseMarke(u) {
  const s = u == null ? "" : String(u);
  return ohnePauseMarke(s) ? s.replace(/[\s(,;/]+(?:ohne\s*pause|p(?:ause)?\s*[:=]?\s*\d{1,3}\s*(?:min\.?|['′])?)\s*\)?\s*$/i, "") : s;
}
