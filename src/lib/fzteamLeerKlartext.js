// ============================================================
//  HOTFIX 19.11 (propriétaire, capture 08:14 Berlin) — l'écran « Fahrzeuge meines Teams » (vue fzteam)
//  disait seulement « Kein Mitarbeiter im Team. », sans dire à quoi il sert ni pourquoi il est vide.
//  Clé NEUVE, ÉTEINTE : `ui:fzteam_leer_klartext_1119`.
//   AUS (absente, autre valeur, carte illisible) : l'écran d'aujourd'hui, mot pour mot.
//   AN : une ligne d'aide sous le titre, et à vide le motif en clair (compte sans akte, pas de bloc à soi
//        cette semaine, seul dans son bloc, vue éteinte). Lecture seule, aucune donnée de plus : le motif
//        vient de ce que la RPC team_fahrzeuge_lesen rend déjà (`grund`, `woche`).
//  Fiche : docs/schalter/ui-fzteam-leer-klartext-1119.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const FZTEAM_LEER_SCHALTER = "ui:fzteam_leer_klartext_1119";

let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function fzteamLeerKlartextAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(FZTEAM_LEER_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function fzteamLeerKlartextSetzen(an) { forciert = an == null ? null : !!an; }

export const FZTEAM_HILFE = "Welches Fahrzeug die Kollegen aus Ihrem Einsatz dieser Woche fahren – mit TÜV, Führerschein und letzter Kontrolle.";
export const FZTEAM_LEER = {
  aus: "Diese Ansicht ist ausgeschaltet.",
  keine_akte: "Ihr Konto ist mit keiner Mitarbeiter-Akte verbunden. Diese Ansicht braucht Ihren Eintrag im Wochenplan.",
  kein_einsatz: "Sie sind diese Woche in keinem Einsatz des Wochenplans eingeteilt.",
  allein: "In Ihrem Einsatz dieser Woche ist kein weiterer Mitarbeiter eingeteilt.",
};

/** Le motif d'un écran vide : `grund` ('aus' | 'keine_akte' | absent) puis `woche` (null = pas de bloc à soi). */
export function fzteamLeerMotiv({ grund = null, woche = null } = {}) {
  if (grund === "aus") return "aus";
  if (grund === "keine_akte") return "keine_akte";
  return woche ? "allein" : "kein_einsatz";
}
