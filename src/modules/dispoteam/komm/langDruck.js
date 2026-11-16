// 08.11.2026 · KOMM-DESIGN-9 — MJ-B5a : l'appui long qui ouvre le menu d'une bulle au toucher (voir BlasenMenue.jsx).
export const LANGDRUCK_MS = 450;
const RUTSCH = 10;   // au-delà de ce glissé (px CSS), c'est un défilement, pas un appui long
const laufend = new WeakMap();

/** Les gestionnaires à poser sur la bulle (.m). Souris : rien (⌄ / 🙂 au survol). */
export function langDruck(onMenu) {
  const stopp = (el) => { const z = laufend.get(el); if (z) { clearTimeout(z.t); laufend.delete(el); } return z; };
  return {
    onPointerDown: (e) => {
      if (e.pointerType === "mouse" || typeof onMenu !== "function") return;
      const el = e.currentTarget; stopp(el);
      const z = { x: e.clientX, y: e.clientY, fertig: false };
      z.t = setTimeout(() => { z.fertig = true; onMenu(); }, LANGDRUCK_MS);
      laufend.set(el, z);
    },
    onPointerMove: (e) => { const z = laufend.get(e.currentTarget); if (z && !z.fertig && Math.hypot(e.clientX - z.x, e.clientY - z.y) > RUTSCH) stopp(e.currentTarget); },
    onPointerUp: (e) => { const z = laufend.get(e.currentTarget); if (z && !z.fertig) stopp(e.currentTarget); },
    onPointerCancel: (e) => { stopp(e.currentTarget); },
    onClickCapture: (e) => { const z = laufend.get(e.currentTarget); if (z && z.fertig) { stopp(e.currentTarget); e.preventDefault(); e.stopPropagation(); } },
    onContextMenu: (e) => { const z = laufend.get(e.currentTarget); if (z) e.preventDefault(); },
  };
}
