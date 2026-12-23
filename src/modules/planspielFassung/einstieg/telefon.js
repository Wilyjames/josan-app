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
    el.style.setProperty("--psf-hoch", `${v.height / 16}rem`);
    el.style.setProperty("--psf-oben", `${v.offsetTop / 16}rem`);
    el.classList.toggle("psf-tastatur", w.innerHeight - v.height > 120);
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

/** Dans le cadre : `ref` sur l'élément `.pfh` ; rend la fonction « fermer » à donner à tous les boutons. */
export function useTelefon(ref, onZu, verlauf = true) {
  const zu = useRef(onZu), V = useRef(null);
  useEffect(() => { zu.current = onZu; }, [onZu]);
  const schliessen = useCallback(() => (V.current ? V.current.schliessen() : zu.current && zu.current()), []);
  useEffect(() => {
    const el = ref.current, vorher = document.activeElement;
    const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
    el.classList.add("psf"); el.tabIndex = -1;
    try { el.focus({ preventScroll: true }); } catch { /* sans focus */ }
    const ab = fensterFolgen(el);
    if (verlauf) V.current = verlaufBinden(() => zu.current && zu.current());
    const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); schliessen(); } };
    el.addEventListener("keydown", taste);
    return () => {
      el.removeEventListener("keydown", taste); ab(); s.remove();
      if (V.current) { V.current.loesen(); V.current = null; }
      try { if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); } catch { /* parti */ }
    };
  }, [ref, verlauf, schliessen]);
  return schliessen;
}
