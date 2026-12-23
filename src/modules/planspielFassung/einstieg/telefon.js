// ============================================================
//  PLANSPIEL-FASSUNG · AU TÉLÉPHONE ET SUR TABLETTE (ligne 25) : ce que le cadre de l'hôte (.pfh) ne peut pas laisser à
//  la page, parce qu'une page dans une iframe ne le voit pas.
//   . marges sûres (encoche, barre du bas, côtés en mode couché) : l'iframe est rentrée d'autant ;
//   . clavier : le cadre suit la partie visible de la fenêtre (visualViewport), rien ne reste dessous ;
//   . retour : le geste retour du téléphone, le bouton du navigateur et Échap ferment le cadre, pas l'écran d'en dessous.
// ============================================================
import { useCallback, useEffect, useRef } from "react";

export const CSS = `.pfh.psf{bottom:auto;top:var(--psf-oben,0rem);height:var(--psf-hoch,100%);overscroll-behavior:contain;outline:none}
.pfh.psf iframe{top:env(safe-area-inset-top,0rem);left:env(safe-area-inset-left,0rem);width:calc(100% - env(safe-area-inset-left,0rem) - env(safe-area-inset-right,0rem));height:calc(100% - env(safe-area-inset-top,0rem) - env(safe-area-inset-bottom,0rem))}
.pfh.psf.psf-tastatur iframe{height:calc(100% - env(safe-area-inset-top,0rem))}
.pfh.psf .pfh-mitte{padding:calc(2rem + env(safe-area-inset-top,0rem)) calc(2rem + env(safe-area-inset-right,0rem)) calc(2rem + env(safe-area-inset-bottom,0rem)) calc(2rem + env(safe-area-inset-left,0rem));overflow:auto}`;

export const MARKE = "psfRahmen";

/** La partie visible de la fenêtre, posée sur le cadre (clavier ouvert : la hauteur diminue). */
export function fensterFolgen(el, w = typeof window === "undefined" ? null : window) {
  const v = w && w.visualViewport;
  if (!el || !v) return () => {};
  const messen = () => {
    if (v.scale > 1.01) return;   // zoom à deux doigts : le cadre ne suit pas, sinon il rétrécirait
    const hoch = v.height, oben = v.offsetTop, ganz = w.innerHeight;   // tout lire avant d'écrire : chaque lecture après une écriture recalcule toute l'app (280 ms sur un téléphone lent)
    el.style.setProperty("--psf-hoch", `${hoch / 16}rem`);
    el.style.setProperty("--psf-oben", `${oben / 16}rem`);
    el.classList.toggle("psf-tastatur", ganz - hoch > 120);
  };
  messen();
  v.addEventListener("resize", messen);
  v.addEventListener("scroll", messen);
  return () => { v.removeEventListener("resize", messen); v.removeEventListener("scroll", messen); };
}

/** Une entrée d'historique à soi, à la même adresse : « retour » la retire et ferme. Rend la fonction « fermer ». */
export function verlaufBinden(zu, w = window) {
  const h = w.history, da = () => !!(h.state && h.state[MARKE]);
  if (!da()) h.pushState({ ...(h.state || {}), [MARKE]: true }, "");
  const zurueck = () => { if (!da()) zu(); };
  w.addEventListener("popstate", zurueck);
  return { schliessen: () => (da() ? h.back() : zu()), loesen: () => w.removeEventListener("popstate", zurueck) };
}

export const RAHMEN = '[data-anker="planspiel-fassung.host"]';
/** Le cadre de l'hôte, dès qu'il est à l'écran (il est chargé à la demande) : `mit(element)` une fois ; rend l'arrêt. */
export function beiRahmen(mit, doc = document, Beobachter = window.MutationObserver) {
  const da = doc.querySelector(RAHMEN);
  if (da) return mit(da) || (() => {});
  let ab = null;
  const o = new Beobachter(() => { const el = doc.querySelector(RAHMEN); if (el) { o.disconnect(); ab = mit(el); } });
  o.observe(doc.body, { childList: true, subtree: true });
  return () => { o.disconnect(); if (ab) ab(); };
}

/** Habille le cadre `el` (marges sûres, clavier, focus, Échap) ; rend ce qui le défait. */
export function anziehen(el, schliessen) {
  const vorher = document.activeElement;
  const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
  el.classList.add("psf"); el.tabIndex = -1;
  try { el.focus({ preventScroll: true }); } catch { /* sans focus */ }
  const ab = fensterFolgen(el);
  const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); schliessen(); } };
  el.addEventListener("keydown", taste);
  return () => {
    el.removeEventListener("keydown", taste); ab(); s.remove();
    try { if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); } catch { /* parti */ }
  };
}

/** Autour du cadre de l'hôte, sans le modifier : rend la fonction « fermer » à lui donner. */
export function useTelefon(onZu) {
  const zu = useRef(onZu), V = useRef(null);
  useEffect(() => { zu.current = onZu; }, [onZu]);
  const schliessen = useCallback(() => (V.current ? V.current.schliessen() : zu.current && zu.current()), []);
  useEffect(() => {
    V.current = verlaufBinden(() => zu.current && zu.current());
    const ab = beiRahmen((el) => anziehen(el, schliessen));
    return () => { ab(); if (V.current) { V.current.loesen(); V.current = null; } };
  }, [schliessen]);
  return schliessen;
}
