// ============================================================
//  HOTFIX CLOCHE (M6, 17.11.2026) — la clé, le contexte et la place du panneau neuf.
//  Le dessin (icônes, commande « Erinnerung ») vit dans glockeLinien.jsx ; ce fichier n'a pas de JSX.
// ============================================================
import { useEffect, useState } from "react";

export const GLOCKE_PANEL_SCHALTER = "glocke:panel_v2";

/** Pur : la place du panneau sous la cloche (px), dans la fenêtre. */
export function panelLage(knopf, fenster) {
  const b = Math.max(0, Math.round((knopf && knopf.bottom) || 0)) + 8;
  const rechts = Math.max(10, Math.round(fenster.breite - ((knopf && knopf.right) || fenster.breite)));
  return { top: Math.min(b, Math.max(0, fenster.hoehe - 160)), rechts };
}

/** Le panneau se cale sous la cloche : mesuré AVANT d'être peint (le ref par rappel s'exécute au commit),
 *  puis à chaque redimensionnement / défilement. Écrit deux variables CSS sur le panneau — aucun état React,
 *  aucun rendu de plus. Rend un ref par rappel qui porte aussi `.current` (le panneau), comme un useRef. */
export function usePanelLage(aktiv, wrapRef) {
  const [z] = useState(() => {
    const z = {};
    const ref = (el) => { ref.current = el; if (el) z.setzen(); };
    ref.current = null;
    z.ref = ref;
    z.setzen = () => {
      const p = ref.current, w = wrapRef.current;   // wrapRef : un useRef, stable
      if (!p || !w || typeof window === "undefined" || !p.hasAttribute || !p.hasAttribute("data-gl2")) return;   // clé AUS : le panneau d'avant n'est pas touché
      const k = (w.querySelector(".nbell") || w).getBoundingClientRect();
      const vv = window.visualViewport;
      const l = panelLage(k, { breite: window.innerWidth, hoehe: vv ? vv.height : window.innerHeight });
      p.style.setProperty("--gl2-top", l.top + "px");
      p.style.setProperty("--gl2-right", l.rechts + "px");
    };
    return z;
  });
  useEffect(() => {
    if (!aktiv || typeof window === "undefined") return undefined;
    const setzen = z.setzen;
    setzen();
    window.addEventListener("resize", setzen);
    window.addEventListener("scroll", setzen, true);
    const vv = window.visualViewport; if (vv) vv.addEventListener("resize", setzen);
    return () => {
      window.removeEventListener("resize", setzen);
      window.removeEventListener("scroll", setzen, true);
      if (vv) vv.removeEventListener("resize", setzen);
    };
  }, [aktiv, z]);
  return z.ref;
}
