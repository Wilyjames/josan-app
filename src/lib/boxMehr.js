// ============================================================
//  boxMehr (24.12.2026) — « il y a encore des lignes dessous ».
//  Une boîte qui défile porte `data-lb-mehr` tant qu'il reste des lignes sous son bord ; au bout, ou si rien ne déborde, elle ne le porte pas.
//  Le style (une ombre au bas de la boîte) : styles/listenBox1224.js. Mesuré quand quelqu'un défile, touche ou change la fenêtre, jamais en boucle.
//  Pas d'animation CSS liée au défilement : elle figeait Chromium (banc hint-rot-urlaub-zahlfeld-chromium, 30 s → sans fin).
// ============================================================
import { BOXEN_1224 } from "../styles/listenBox1224.js";

const REST = 24;   // moins d'une ligne : on est au bout
export function boxMessen(b) {
  const mehr = b.clientHeight > 120 && b.scrollHeight - b.clientHeight - b.scrollTop > REST && /auto|scroll/.test(getComputedStyle(b).overflowY);
  if (mehr !== b.hasAttribute("data-lb-mehr")) b.toggleAttribute("data-lb-mehr", mehr);
}
export function boxMehrStarten(doc = typeof document === "undefined" ? null : document) {
  if (!doc || !doc.addEventListener || doc.__boxMehr) return;
  doc.__boxMehr = true;
  let wartet = 0;
  const alle = () => { wartet = 0; for (const b of doc.querySelectorAll?.(BOXEN_1224.map((x) => `.content ${x}`).join(",")) || []) boxMessen(b); };
  const bald = (ms) => { if (!wartet) wartet = setTimeout(alle, ms); };
  const opt = { capture: true, passive: true };
  doc.addEventListener("scroll", () => bald(120), opt);
  doc.addEventListener("click", () => bald(700), opt);
  doc.addEventListener("input", () => bald(700), opt);
  if (typeof window !== "undefined") window.addEventListener("resize", () => bald(200), opt);
  for (const ms of [1500, 4000]) setTimeout(alle, ms);
}
boxMehrStarten();
