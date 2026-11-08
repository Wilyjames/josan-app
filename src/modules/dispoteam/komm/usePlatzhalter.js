// KOMM-11 · inventaire 39 — le texte indicatif de la saisie, ENTIER ou court, jamais rogné.
// Une <textarea> n'ellipse pas son placeholder (« Nachricht eingeb », « Kurzer Hinweis zum Ver… » coupés net à 320 et 390) :
// on mesure le texte long contre la largeur utile réelle du champ (police calculée, rembourrage ôté) ; s'il ne tient pas,
// on rend la version courte (TY[typ].kurz). Suit le redimensionnement (ResizeObserver).
import { useLayoutEffect, useState } from "react";

let LEINWAND = null;
export function passt(el, text) {
  if (!el || typeof document === "undefined" || typeof getComputedStyle !== "function") return true;
  const cs = getComputedStyle(el);
  const frei = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  if (!(frei > 0)) return true;
  if (!LEINWAND) LEINWAND = document.createElement("canvas").getContext("2d");
  if (!LEINWAND) return true;
  LEINWAND.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  return LEINWAND.measureText(String(text || "")).width <= frei + 0.5;
}

export function usePlatzhalter(ref, lang, kurz) {
  const [eng, setEng] = useState(false);
  useLayoutEffect(() => {
    const el = ref && ref.current;
    if (!el || !kurz || kurz === lang) { setEng(false); return undefined; }
    const pruefen = () => setEng(!passt(el, lang));
    pruefen();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(pruefen) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, [ref, lang, kurz]);
  return eng ? kurz : lang;
}
