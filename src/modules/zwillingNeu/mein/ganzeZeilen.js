// ZWILLING NEU — DER RAHMEN ENDET NACH EINER GANZEN ZEILE (Prod, 24.12.2026 : unten stand ein halber Satz). Wie hoch er höchstens ist, sagt mein.css ;
// hier wird er nur bis zum Ende der letzten Zeile gekürzt, die ganz hineinpasst. Wer schon rollt, dem ändert sich nichts unter dem Finger.
/** Die Höhe bis zum Ende der letzten ganzen Zeile ; null : nichts zu kürzen. `enden` : untere Kanten der Zeilen, von oben. */
export function ganzeHoehe(enden, hoch, inhalt) {
  if (inhalt <= hoch + 1) return null;
  const e = enden.filter((x) => x <= hoch + 0.5).at(-1);
  return e && e >= hoch * 0.5 && e < hoch - 0.5 ? e : null;   // eine einzige hohe Zeile : lieber der ganze Rahmen als ein Schlitz
}
/** Hält den Rahmen passend, solange er da ist ; → stopp() */
export function ganzeZeilen(el) {
  if (!el || typeof ResizeObserver === "undefined") return () => {};
  const mass = () => {
    if (el.scrollTop > 0) return;
    el.style.maxHeight = ""; const oben = el.getBoundingClientRect().top + el.clientTop, h = ganzeHoehe([...el.querySelectorAll(".zn-zeile")].map((z) => z.getBoundingClientRect().bottom - oben), el.clientHeight, el.scrollHeight);
    if (h !== null) el.style.maxHeight = `${h / (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)}rem`;
  };
  // der Inhalt, nicht der Rahmen : sonst antwortete die Messung auf sich selbst
  const ro = new ResizeObserver(mass), sehen = () => { ro.disconnect(); for (const k of el.children) ro.observe(k); mass(); }, mo = new MutationObserver(sehen);
  sehen(); mo.observe(el, { childList: true }); window.addEventListener("resize", mass);
  return () => { ro.disconnect(); mo.disconnect(); window.removeEventListener("resize", mass); el.style.maxHeight = ""; };
}
