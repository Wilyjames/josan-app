// ============================================================
//  09.11.2026 · SUCHE-MODULE — ALLER À L'OBJET TROUVÉ, POUR TOUS LES MODULES
//  QUI BRANCHENT <ModulSuche> (Personal, Material, LN, Unterkunft, …).
//
//  Même geste que le Fuhrpark (fuhrpark/suche/ziel.js, que l'on ne touche
//  pas) : l'écran passe PAR L'ADRESSE (`adresseBauen` + `popstate`, la coque
//  juge les droits — une adresse n'est pas un droit), une seule cible attend,
//  l'écran arrivé la PREND et se pose sur `[data-such-key="<clé>"]`.
//  Différence : la cible porte un `extra` (ex. la personne dont il faut
//  ouvrir le tiroir avant que la ligne existe).
// ============================================================
import { adresseBauen } from "../../lib/navigation/adresse.js";

export const ZIEL_EREIGNIS = "josan:modul-suchziel";
export const ZIEL_FRIST_MS = 10000;
export const MARKE_MS = 2600;
/** La ligne d'une personne dans « Vertragliche Wochenstunden » : une table de l'écran « loehne », avec sa propre cible. */
export const VERTRAG_ZIEL = "loehne.vertrag";

let wartend = null;

export function zielSetzen(view, schluessel, extra = null, jetzt = Date.now()) {
  wartend = { view: String(view || ""), schluessel: String(schluessel ?? ""), extra, t: jetzt };
  return wartend;
}

/** La cible de l'un de CES écrans, une seule fois ; null sinon. */
export function zielNehmen(views, jetzt = Date.now()) {
  const liste = Array.isArray(views) ? views : [views];
  if (!wartend || !liste.includes(wartend.view)) return null;
  const z = wartend;
  wartend = null;
  return jetzt - z.t > ZIEL_FRIST_MS ? null : z;
}

/** Ouvre l'écran `view` et le pose sur `schluessel`. Rend "hier" | "weg". */
export function zuSchirm(view, schluessel, { extra = null, aktuelleView = null, fenster = globalThis.window } = {}) {
  zielSetzen(view, schluessel, extra);
  if (!fenster) return "hier";
  if (view === aktuelleView) {
    fenster.dispatchEvent(new fenster.CustomEvent(ZIEL_EREIGNIS));
    return "hier";
  }
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view })); } catch { /* la coque lit quand même */ }
  fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null }));
  return "weg";
}

const escape = (s) => (globalThis.CSS && globalThis.CSS.escape ? globalThis.CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"));

/** Se pose sur la ligne de la clé. Rend l'élément, ou null s'il n'est pas (encore) là. */
export function zielAnwenden(wurzel, schluessel, { markeMs = MARKE_MS } = {}) {
  const doc = wurzel || globalThis.document;
  if (!doc || !schluessel) return null;
  const treffer = doc.querySelector(`[data-such-key="${escape(schluessel)}"]`);
  if (!treffer) return null;
  // Une clé posée sur une CELLULE (quand la ligne ne peut pas la porter) marque sa ligne entière.
  const el = (treffer.tagName === "TD" && treffer.closest && treffer.closest("tr")) || treffer;
  // Une ligne rangée dans un <details> fermé (« déjà fait », « archive ») s'ouvre d'abord.
  for (let d = el.closest && el.closest("details"); d; d = d.parentElement && d.parentElement.closest ? d.parentElement.closest("details") : null) if (!d.open) d.open = true;
  try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* jsdom */ }
  el.setAttribute("data-suchziel", "an");
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  try { el.focus({ preventScroll: true }); } catch { /* rien */ }
  clearTimeout(el.josanSuchzielUhr); el.josanSuchzielUhr = setTimeout(() => { if (el.getAttribute("data-suchziel") === "an") el.removeAttribute("data-suchziel"); }, markeMs);
  return el;
}
