// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — ALLER À L'OBJET TROUVÉ.
//
//  L'ÉCRAN PASSE PAR L'ADRESSE, JAMAIS À CÔTÉ. Le Fuhrpark ne tient pas
//  `go` (la porte de la coque qui juge les droits, App.jsx) ; il écrit donc
//  l'adresse de l'écran voulu (`adresseBauen`, lib/navigation/adresse.js) et
//  annonce un `popstate` — le geste même du bouton Retour, que la coque lit
//  déjà (`ortAnwenden` → `go`). Règle 1 du concept de navigation : « une
//  adresse n'est pas un droit » — un écran refusé reste refusé, et la coque
//  le dit, puis remet l'adresse d'avant.
//
//  L'OBJET : une seule cible attend (`wartend`), nommée par son écran et sa
//  clé ; l'écran arrivé la PREND (elle ne sert qu'une fois) et se pose sur la
//  ligne `[data-fuhrpark-key="<clé>"]` : défilement au centre, contour de
//  focus, focus programmatique (les lecteurs d'écran l'annoncent).
// ============================================================
import { adresseBauen } from "../../../lib/navigation/adresse.js";

/** Annoncé quand la cible vise l'écran DÉJÀ ouvert (aucune navigation). */
export const ZIEL_EREIGNIS = "josan:fuhrpark-suchziel";
/** Une cible plus vieille ne se prend plus (l'écran a été quitté entre-temps). */
export const ZIEL_FRIST_MS = 10000;
/** Le contour de l'objet retrouvé s'efface après ce temps. */
export const MARKE_MS = 2600;

let wartend = null;

export function zielSetzen(view, schluessel, jetzt = Date.now()) {
  wartend = { view: String(view || ""), schluessel: String(schluessel ?? ""), t: jetzt };
  return wartend;
}

/** La cible de CET écran, une seule fois ; null sinon. */
export function zielNehmen(view, jetzt = Date.now()) {
  if (!wartend || wartend.view !== view) return null;
  const z = wartend;
  wartend = null;
  return jetzt - z.t > ZIEL_FRIST_MS ? null : z;
}

/**
 *  Ouvre l'écran `view` et le pose sur `schluessel`.
 *  @returns "hier" (même écran) | "weg" (navigation demandée à la coque)
 */
export function zuSchirm(view, schluessel, { aktuelleView = null, fenster = globalThis.window } = {}) {
  zielSetzen(view, schluessel);
  if (!fenster) return "hier";
  if (view === aktuelleView) {
    fenster.dispatchEvent(new fenster.CustomEvent(ZIEL_EREIGNIS));
    return "hier";
  }
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view })); } catch { /* l'adresse reste ; la coque lit quand même */ }
  fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null }));
  return "weg";
}

const escape = (s) => (globalThis.CSS && globalThis.CSS.escape ? globalThis.CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"));

/** Se pose sur la ligne de la clé. Rend l'élément, ou null s'il n'est pas (encore) là. */
export function zielAnwenden(wurzel, schluessel, { markeMs = MARKE_MS } = {}) {
  const doc = wurzel || globalThis.document;
  if (!doc || !schluessel) return null;
  const el = doc.querySelector(`[data-fuhrpark-key="${escape(schluessel)}"]`);
  if (!el) return null;
  for (let d = el.closest && el.closest("details"); d; d = d.parentElement && d.parentElement.closest ? d.parentElement.closest("details") : null) if (!d.open) d.open = true; const pz = el.querySelector && el.querySelector(":scope > details.pz"); if (pz) pz.open = true; try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* jsdom */ }
  el.setAttribute("data-suchziel", "an");
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  // Le focus pour le lecteur d'écran ; la marque visible est `data-suchziel` (pas un second anneau).
  try { el.focus({ preventScroll: true, focusVisible: false }); } catch { /* rien */ }
  setTimeout(() => { if (el.getAttribute("data-suchziel") === "an") el.removeAttribute("data-suchziel"); }, markeMs);
  return el;
}
