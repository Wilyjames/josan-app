// ZWILLING NEU · Z1 — la surface qui défile vraiment autour d'une pièce ; scrollIntoView décalerait aussi la coque de l'app.
export function flaecheVon(el) {
  if (!el || typeof getComputedStyle !== "function") return null;
  let r = el.parentElement;
  while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight)) r = r.parentElement;
  return r && r !== document.body ? r : document.scrollingElement;
}
/** Sans animation : l'app défile en douceur (scroll-behavior), et un écran qui change arrêterait le mouvement en route. */
export const hoeheSetzen = (r, top) => { if (r) r.scrollTo({ top, behavior: "instant" }); };
/** Ouvre un autre écran (`f` rend "" ou rien quand il s'ouvre, un motif sinon) et remet la surface en haut : l'écran qui arrive garderait sinon la hauteur de celui-ci. */
export function obenDanach(el, f) {
  const r = flaecheVon(el), grund = f();
  if (!grund) hoeheSetzen(r, 0);
  return grund;
}
