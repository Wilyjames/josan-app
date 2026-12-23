// ZWILLING NEU · Z1 — la surface qui défile vraiment autour d'une pièce ; scrollIntoView décalerait aussi la coque de l'app.
export function flaecheVon(el) {
  if (!el || typeof getComputedStyle !== "function") return null;
  let r = el.parentElement;
  while (r && r !== document.body && !(/auto|scroll/.test(getComputedStyle(r).overflowY) && r.scrollHeight > r.clientHeight)) r = r.parentElement;
  return r && r !== document.body ? r : document.scrollingElement;
}
