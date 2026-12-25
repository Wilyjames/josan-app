// 25.12.2026 · DIE RUHIGE ANTWORT — das Feld bleibt am Fuß des Schirms, auch wenn die neue Antwort kurz ist : sie steht direkt darüber, nichts von der
// Seite darunter schiebt sich herein und es gibt kein Loch. Nur nach einer neuen Frage, höchstens vier Sekunden, und die Hand der Person geht vor.
import { useEffect } from "react";

const HAND = ["wheel", "touchstart", "pointerdown", "keydown"];
/** Um wie viel die Seite zurück muss, damit das Feld am Fuß liegt (px, nie vorwärts) : `feld` ist sein unterer Rand, `abstand` sein Platz über dem Fuß (sticky `bottom`). */
export const zurueckUm = ({ feld, hoehe, abstand = 0, oben }) => Math.max(0, Math.min(Math.round(hoehe - abstand - feld), Math.round(oben)));

export function useFeldUnten(ref, an, anzahl) {
  useEffect(() => {
    const s = an && anzahl > 1 && ref.current ? ref.current.closest(".ja") : null; if (!s || typeof ResizeObserver !== "function") return undefined;
    let bild = 0, uhr = 0;
    const setz = () => { cancelAnimationFrame(bild); bild = requestAnimationFrame(() => { const f = s.querySelector(".ja-eingabe"); if (!f) return; const um = zurueckUm({ feld: f.getBoundingClientRect().bottom, hoehe: window.innerHeight, abstand: parseFloat(getComputedStyle(f).bottom) || 0, oben: window.scrollY }); if (um > 1) window.scrollBy({ top: -um, behavior: "instant" }); }); };
    const ro = new ResizeObserver(setz), aus = () => { ro.disconnect(); cancelAnimationFrame(bild); clearTimeout(uhr); HAND.forEach((h) => window.removeEventListener(h, aus, true)); };
    HAND.forEach((h) => window.addEventListener(h, aus, { capture: true, passive: true })); ro.observe(s); uhr = setTimeout(aus, 4000); setz();
    return aus;
  }, [ref, an, anzahl]);
}
