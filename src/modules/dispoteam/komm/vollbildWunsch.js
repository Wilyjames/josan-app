// ============================================================
//  HOTFIX 11.11 · BOUTON TEAM DE LA KOPFLEISTE → TEAM EN VOLLBILD (ordre de Wilfrid).
//  Le clic sur [data-anker="dispoteam.kopf"] ouvre Team ET le plein écran en un seul geste, au bureau.
//  La sortie « Zurück » (ou Échap) de ce plein écran ramène à l'écran d'où l'on vient, et rend le choix
//  Vollbild de la session tel qu'il était avant le clic (le menu latéral garde son comportement).
//  Module minuscule, sans React : la Kopfleiste (bundle de départ) l'importe sans tirer Team (chunk faul).
// ============================================================
export const BUREAU = "(min-width:761px) and (min-height:600px)";
export const SCHLUESSEL = "komm.team.vollbild";
export const VERLANGT = "komm:vollbild-verlangt";

let rueckweg = null;   // { zurueck: () => void, vorher: string|null } — le chemin du retour d'un clic Kopf

export const istBureau = () => {
  try { return !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia(BUREAU).matches); } catch { return false; }
};
const lesenRoh = () => { try { return sessionStorage.getItem(SCHLUESSEL); } catch { return null; } };
const setzenRoh = (v) => { try { if (v === null) sessionStorage.removeItem(SCHLUESSEL); else sessionStorage.setItem(SCHLUESSEL, v); } catch { /* sans stockage */ } };

// Le clic Kopf : « Vollbild an » pour la session, et le retour vers `zurueck` (null : on est déjà sur Team).
export function vollbildVerlangen(zurueck) {
  const vorher = rueckweg ? rueckweg.vorher : lesenRoh();
  rueckweg = typeof zurueck === "function" ? { zurueck, vorher } : null;
  setzenRoh("an");
  if (typeof window !== "undefined" && typeof Event === "function") window.dispatchEvent(new Event(VERLANGT));
}
// On a quitté Team par un autre chemin : le retour n'a plus de sens.
export function rueckwegVergessen() { rueckweg = null; }
// La sortie : vrai si un retour Kopf était en cours (déjà exécuté), faux sinon (sortie normale).
export function rueckwegNehmen() {
  if (!rueckweg) return false;
  const r = rueckweg; rueckweg = null;
  setzenRoh(r.vorher);
  try { r.zurueck(); } catch (e) { console.warn("[komm] vollbild zurück", e); }
  return true;
}
