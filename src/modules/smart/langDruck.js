// S4-VERBUNDEN · 23.12.2026 — L'APPUI LONG (V5 §9 : « appui long au téléphone, "Warum ?" au bureau »). Au doigt seulement ; un doigt qui
// glisse fait défiler, un bouton garde son geste. Rend la fonction qui débranche.
export const LANG_MS = 500, SCHLUPF = 10;
export function langDruck(el, tun) {
  if (!el || !el.addEventListener) return () => {};
  let uhr = null, x = 0, y = 0, getan = false;
  const aus = () => { clearTimeout(uhr); uhr = null; };
  const ab = (e) => { getan = false; if (e.pointerType === "mouse" || (e.target.closest && e.target.closest("button,a,input,textarea,[role=button]"))) return; x = e.clientX; y = e.clientY; aus();
    uhr = setTimeout(() => { uhr = null; getan = true; try { globalThis.getSelection && globalThis.getSelection().removeAllRanges(); } catch { /* sans sélection */ } tun(); }, LANG_MS); };
  const zieh = (e) => { if (uhr && (Math.abs(e.clientX - x) > SCHLUPF || Math.abs(e.clientY - y) > SCHLUPF)) aus(); };
  const menue = (e) => { if (uhr || getan) e.preventDefault(); };
  const H = [["pointerdown", ab], ["pointermove", zieh], ["pointerup", aus], ["pointercancel", aus], ["contextmenu", menue]];
  H.forEach(([n, f]) => el.addEventListener(n, f));
  return () => { aus(); H.forEach(([n, f]) => el.removeEventListener(n, f)); };
}
