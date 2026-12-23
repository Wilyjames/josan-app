// ============================================================
//  23.12.2026 · Z4 — UN CLIC DANS LA NAVIGATION RÉPOND TOUT DE SUITE.
//  read_from["perf:nav_sofort_1223"] === "an" (AUS par défaut ; fiche docs/schalter/perf-nav-sofort-1223.md).
//
//  Le Chef : « quand on clique sur la nav c'est ultra lent, ça ne répond pas ». Mesuré (processeur ×4) : l'entrée touchée n'était
//  marquée qu'APRÈS le calcul et le dessin de tout l'écran suivant, 0,3 à 4 s sans un signe.
//  AN : l'entrée touchée prend son état « ouvert » (la classe ou l'attribut de la maison, aucun style neuf), une fine ligne court en haut,
//  le navigateur peint, puis LE MÊME clic part vers l'app. Un seul clic arrive à React ; le dernier touché gagne.
//  L'état posé ici est rendu juste avant que le clic parte : c'est l'app qui dit quel écran est ouvert (un refus de droit reste un refus).
//  AUS : l'écouteur laisse tout passer.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import "./navSofort1223.css";

export const NAV_SOFORT_SCHALTER = "perf:nav_sofort_1223";
export const navSofortAn = () => { try { return schalterAn(NAV_SOFORT_SCHALTER) === true; } catch { return false; } };

/** Les entrées de navigation : [sélecteur du bouton, la liste où l'on cherche celle qui est ouverte, classe de l'état ouvert (null = aria-current)]. */
export const NAV_ZIELE = Object.freeze([
  ["nav.side-nav button[data-view]", "nav.side-nav", "on"],
  ["nav.side-nav .nav-fav-zeile button[title]:not(.nav-fav-hoch)", "nav.side-nav", "on"],
  ["nav.mobbar button", "nav.mobbar", "on"],
  [".zentrale-glieder .zentrale-glied", ".zentrale-glieder", "an"],
  [".zentrale-team .zentrale-team-reiter", ".zentrale-team", "an"],
  ['[data-anker="ma-tabbar"] nav button, nav[data-anker="ma-tabbar"] button', '[data-anker="ma-tabbar"]', null],
]);

/** Marque `knopf` comme ouvert dans sa liste ; rend la fonction qui remet tout comme React l'avait laissé. */
export function markieren(knopf, liste, klasse) {
  const halter = knopf.closest(liste) || knopf.parentElement;
  const attr = klasse ? "class" : "aria-current";
  const alle = [...new Set([...halter.querySelectorAll(klasse ? `button.${klasse}` : "button[aria-current]"), knopf])];
  const war = alle.map((b) => [b, b.getAttribute(attr)]);
  for (const b of alle) if (klasse) b.classList.toggle(klasse, b === knopf); else if (b === knopf) b.setAttribute(attr, "page"); else b.removeAttribute(attr);
  return () => { for (const [b, w] of war) if (w == null) b.removeAttribute(attr); else b.setAttribute(attr, w); };
}

export function navSofortEinsetzen(win = window, { an = navSofortAn } = {}) {
  const doc = win.document, wurzel = doc.documentElement;
  let offen = null, spielt = false, lauf = 0;
  const abspielen = () => {
    const o = offen; if (!o) return; offen = null; win.clearTimeout(o.not); o.zurueck();
    const nr = ++lauf, fertig = () => { if (nr === lauf && !offen) wurzel.removeAttribute("data-nav-laeuft"); };
    spielt = true;
    try { if (o.ziel.isConnected) o.ziel.dispatchEvent(new win.MouseEvent("click", o.init)); } finally { spielt = false; }
    win.requestAnimationFrame(() => win.setTimeout(fertig, 0)); win.setTimeout(fertig, 4000);   // 4 s : un onglet caché ne peint pas
  };
  const klick = (ev) => {
    if (spielt || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || !ev.target || !ev.target.closest) return;
    const treffer = NAV_ZIELE.map(([s, l, k]) => [ev.target.closest(s), l, k]).find(([b]) => b);
    if (!treffer || treffer[0].disabled || doc.visibilityState === "hidden" || !an()) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    if (offen) { win.clearTimeout(offen.not); offen.zurueck(); }
    const init = { bubbles: true, cancelable: true, composed: true, view: win, detail: ev.detail, clientX: ev.clientX, clientY: ev.clientY, screenX: ev.screenX, screenY: ev.screenY };
    const o = offen = { ziel: ev.target, init, zurueck: markieren(...treffer) };
    wurzel.setAttribute("data-nav-laeuft", "");
    const los = () => { if (offen === o) abspielen(); };
    o.not = win.setTimeout(los, 150);   // pas d'image (économie d'énergie) : le clic part quand même
    win.requestAnimationFrame(() => win.setTimeout(los, 0));
  };
  win.addEventListener("click", klick, true);
  return () => { win.removeEventListener("click", klick, true); if (offen) abspielen(); };
}

if (typeof window !== "undefined" && typeof document !== "undefined" && typeof window.requestAnimationFrame === "function" && !window.__navSofort1223) {
  window.__navSofort1223 = true; navSofortEinsetzen(window);
}
