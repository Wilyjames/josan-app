// ============================================================
//  TUTORIAL INTÉGRÉ · L'OFFRE DE REPRISE DU BOUTON D'AIDE. (Revue 11.11.2026.)
//
//  05.11.2026 · « le tutoriel doit faire attention aux updates de front end
//  en cours ». Une visite coupée par le rechargement d'une nouvelle version
//  (ou par un F5) se PROPOSE une fois, sur le bouton d'aide de l'écran où
//  elle a été coupée : une pastille « Weiter », jamais un modal. La trace est
//  lue UNE fois par chargement et effacée aussitôt (fortsetzen.js).
//
//  rev-tutorial 3 : l'offre n'est CONSOMMÉE que par le toucher qui la prend
//  (`weiterHier`). Toucher l'aide d'un autre écran la jetait : l'écran coupé
//  ne proposait plus rien.
// ============================================================
import { fortsetzenAngebot } from "../../lib/tutorial/fortsetzen.js";
import { laufendesBuendel } from "../../lib/versionsWache.js";

let angebot;

export function angebotHolen() {
  if (angebot === undefined) {
    let lager, b;
    try { lager = window.sessionStorage; } catch { lager = null; }
    try { b = laufendesBuendel(document); } catch { b = null; }
    angebot = fortsetzenAngebot(lager, { buendel: b });
  }
  return angebot;
}

/** Après un toucher sur le bouton d'aide : l'offre tombe seulement si elle a été prise. */
export function angebotNachKlick(weiterHier) {
  if (weiterHier) angebot = null;
}
