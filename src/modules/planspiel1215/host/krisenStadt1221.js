// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P1 (21.12.2026) — LA MARQUE DE LA CRISE SUR LA VILLE (pas de React ; chargé seulement avec
//  host/KonzeptKrise1221.jsx, clé planspiel:konzept_krise_1221 AN). Le lieu « Störungen » et les maisons des Baustellen de la
//  nuit la plus tendue reçoivent l'attribut data-krise-1221 et un titre « nur Probe » ; un style est posé une fois dans <head>.
//  La ville redessine ses maisons : la marque est reposée toutes les 1,5 s jusqu'à « entfernen » ou la fermeture du Planspiel.
//  Rien n'est écrit ailleurs que dans le dessin de la page.
// ============================================================
import { KRISE_ORT } from "./konzeptKrise1221.js";

export const STADT_STIL_ID = "ps-krise-1221-stil";
const STADT_CSS = `.ps1215 g.o[data-krise-1221] .treffer{fill:rgba(242,163,58,.32)!important;stroke:#F2A33A!important;stroke-width:4!important;stroke-dasharray:8 4}.ps1215 text[data-krise-1221]{fill:#F2A33A;font-weight:700;paint-order:stroke;stroke:#071018;stroke-width:3;pointer-events:none}`;

const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();

let MARKE = null;   // { baustellen, uhr }
const DOK = () => (typeof document !== "undefined" ? document : null);
/** Pose (ou repose : la ville redessine ses maisons) les marques de la crise sur la ville. → nombre d'éléments marqués. */
export function stadtMarkieren(baustellen, { wurzel = DOK(), dok = DOK(), etikett = null, ort = KRISE_ORT, bauEtikett = null } = {}) {   // P3 : `ort` = le lieu marqué (défaut « Störungen »), `bauEtikett` = l'étiquette des maisons
  if (!wurzel || typeof wurzel.querySelectorAll !== "function") return 0;
  const namen = [...new Set((Array.isArray(baustellen) ? baustellen : []).map(norm).filter(Boolean))];
  try { if (dok && !dok.getElementById(STADT_STIL_ID)) { const s = dok.createElement("style"); s.id = STADT_STIL_ID; s.textContent = STADT_CSS; dok.head.appendChild(s); } } catch { /* sans style */ }
  let n = 0;
  for (const g of wurzel.querySelectorAll(".ps1215 g.o[data-o]")) {
    if (g.classList && g.classList.contains("chip")) continue;   // la puce d'un lieu : sa maison porte déjà la marque
    const id = g.getAttribute("data-o"), lab = norm(g.getAttribute("aria-label"));
    const bau = g.classList && g.classList.contains("o-bau") && namen.some((x) => lab === x || lab.includes(x));
    const art = id === ort ? "stoerung" : bau ? "baustelle" : null;
    if (!art) continue;
    if (g.getAttribute("data-krise-1221") !== art) g.setAttribute("data-krise-1221", art);
    try {
      if (dok && !g.querySelector("title[data-krise-1221]")) { const t = dok.createElementNS("http://www.w3.org/2000/svg", "title"); t.setAttribute("data-krise-1221", ""); t.textContent = art === "stoerung" ? "Krise durchgespielt (nur Probe)" : "In der engsten Nacht betroffen (nur Probe)"; g.appendChild(t); }
      const r = g.querySelector(".treffer");
      const alt = g.querySelector("text[data-krise-1221]");
      if (alt && art === "stoerung" && etikett && alt.textContent !== etikett) alt.textContent = etikett;   // P2 : le plan choisi (Probe)
      if (dok && r && !alt) {   // l'étiquette visible, au-dessus de la zone du lieu
        const x = Number(r.getAttribute("x")), y = Number(r.getAttribute("y")), w = Number(r.getAttribute("width"));
        if (Number.isFinite(x) && Number.isFinite(y)) { const t = dok.createElementNS("http://www.w3.org/2000/svg", "text"); t.setAttribute("data-krise-1221", ""); t.setAttribute("x", String(x + (Number.isFinite(w) ? w / 2 : 0))); t.setAttribute("y", String(y - 6)); t.setAttribute("text-anchor", "middle"); t.setAttribute("font-size", "13"); t.textContent = art === "stoerung" ? etikett || "Krise · nur Probe" : bauEtikett || "betroffen · Probe"; g.appendChild(t); }
      }
    } catch { /* sans titre */ }
    n += 1;
  }
  return n;
}
/** Retire toutes les marques de la crise de la ville. */
export function stadtLeeren({ wurzel = DOK() } = {}) {
  if (MARKE && MARKE.uhr) clearInterval(MARKE.uhr);
  MARKE = null;
  if (!wurzel || typeof wurzel.querySelectorAll !== "function") return;
  for (const g of wurzel.querySelectorAll("[data-krise-1221]")) { const tag = String(g.tagName || "").toLowerCase(); if (tag === "title" || tag === "text") g.remove(); else g.removeAttribute("data-krise-1221"); }
}
/** Marque la ville et la tient marquée (la ville redessine ses maisons) jusqu'à « entfernen » ou la fermeture du Planspiel. */
export function stadtHalten(baustellen, { wurzel = DOK(), dok = DOK(), uhr = typeof setInterval === "function" ? setInterval : null, etikett = null, ort = KRISE_ORT, bauEtikett = null } = {}) {
  stadtLeeren({ wurzel });
  const n = stadtMarkieren(baustellen, { wurzel, dok, etikett, ort, bauEtikett });
  const u = uhr && wurzel ? uhr(() => { try { if (!wurzel.querySelector(".ps1215")) { stadtLeeren({ wurzel }); return; } stadtMarkieren(baustellen, { wurzel, dok, etikett, ort, bauEtikett }); } catch { /* ville absente */ } }, 1500) : null;
  MARKE = { baustellen, uhr: u, etikett, ort };
  return n;
}
export const stadtMarke = () => MARKE;

/** Centre la marque « Störungen » de la ville à l'écran (après la fermeture du tiroir). */
export function stadtZeigen({ wurzel = DOK() } = {}) {
  try { const g = wurzel && wurzel.querySelector('.ps1215 g[data-krise-1221="stoerung"]'); if (g && g.scrollIntoView) { g.scrollIntoView({ block: "center", behavior: "smooth" }); return true; } } catch { /* sans défilement */ }
  return false;
}
