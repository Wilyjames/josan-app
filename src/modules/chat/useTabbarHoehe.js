// ============================================================
//  08.11.2026 · B.ma2 · MJ-T2 (C.rel-dt rjyy/ycwf) — LA RANGÉE D'ENVOI AU-DESSUS
//  DE LA BARRE. La barre d'onglets du MA (`[data-anker=ma-tabbar]`, App.jsx) est
//  fixe en bas ; à l'ouverture du fil, elle recouvrait 🎤 📎 ➤ (1280×800) ou la
//  zone de texte (1024×768). Ce crochet mesure la hauteur VISIBLE de la barre et
//  la pose en `--ma-tabbar-h` sur l'élément donné : le CSS du chat
//  (baustellenChat.js, `.ma-chat-eingabe`) rend la saisie collante juste au-dessus.
//  Aucune insertion dans App.jsx : on lit la barre, on ne la touche pas.
// ============================================================
import { useEffect, useState } from "react";

export function tabbarHoehe(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  const tb = doc && doc.querySelector && doc.querySelector('[data-anker="ma-tabbar"]');
  if (!tb || !win || typeof tb.getBoundingClientRect !== "function") return 0;
  const pos = win.getComputedStyle ? win.getComputedStyle(tb).position : "";
  if (pos !== "fixed" && pos !== "sticky") return 0;
  const r = tb.getBoundingClientRect();
  const h = Math.round(Math.max(0, Math.min(win.innerHeight || 0, r.bottom) - Math.max(0, r.top)));
  return h > 0 && r.bottom >= (win.innerHeight || 0) - 2 ? h : 0;
}

/** Rend une ref-rappel : l'élément qui la porte reçoit `--ma-tabbar-h` (px), tenue à jour (fenêtre, barre). */
export function useTabbarHoehe() {
  const [el, setEl] = useState(null);
  useEffect(() => {
    if (!el || typeof window === "undefined") return undefined;
    let raf = 0;
    const setzen = () => { raf = 0; el.style.setProperty("--ma-tabbar-h", tabbarHoehe() + "px"); };
    const planen = () => { if (!raf) raf = (window.requestAnimationFrame || ((f) => setTimeout(f, 16)))(setzen); };
    setzen();
    window.addEventListener("resize", planen);
    const tb = document.querySelector('[data-anker="ma-tabbar"]');
    const ro = typeof ResizeObserver === "function" && tb ? new ResizeObserver(planen) : null;
    if (ro) ro.observe(tb);
    return () => { window.removeEventListener("resize", planen); if (ro) ro.disconnect(); if (raf && window.cancelAnimationFrame) window.cancelAnimationFrame(raf); };
  }, [el]);
  return setEl;
}
