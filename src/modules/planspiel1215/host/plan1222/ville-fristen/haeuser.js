// VILLE-FRISTEN — l'heure limite, au pied des maisons : une seule marque par Baustelle, la limite la plus proche, seulement sous 24 heures.
// Une couche à nous, posée sous les étiquettes de la carte ; aucun élément de la ville n'est modifié.
import { berlinTeile } from "../../../../v2/kern/zeit.js";
const NS = "http://www.w3.org/2000/svg", R = (n) => Math.round(n * 10) / 10;

/** Pur : [{ haus, text }], la plus urgente d'abord. */
export function markenAus(zeilen, hausVon) {
  const je = new Map();
  for (const z of zeilen) { if (z.zustand !== "dringend" || !z.baustelle) continue; const h = hausVon(z.baustelle); if (h && !je.has(h)) je.set(h, z.entscheidenBis.ganzerTag ? "bis heute Abend" : `bis ${berlinTeile(z.entscheidenBis.minute).uhr}`); }
  return [...je].map(([haus, text]) => ({ haus, text }));
}
export function hausMaler(K, zeilen, hausVon) {
  const el = (n, a, p) => { const x = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) x.setAttribute(k, v); p.appendChild(x); return x; };
  const skal = () => { const k = (K.kamera && K.kamera() && K.kamera().k) || 1; return Math.max(0.5, Math.min(2.6, 1 / k)); };
  let letzte = 0, war = null;
  function malen() {
    const svg = K.svg && K.svg(), fx = svg && K.ebeneFx && K.ebeneFx(); if (!svg) return 0;
    svg.querySelectorAll(".vf-haus").forEach((n) => n.remove());
    if (!fx || !fx.parentNode || (K.istGanz && K.istGanz())) return 0;   // vue entière : les maisons sont trop petites, « Was abläuft » suffit
    const M = markenAus(zeilen(), hausVon); if (!M.length) return 0;
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "vf-haus"); g.setAttribute("aria-hidden", "true"); g.setAttribute("pointer-events", "none");
    fx.parentNode.insertBefore(g, fx);
    const s = skal(), belegt = []; letzte = s; let n = 0;
    for (const m of M) {
      const h = K.haus(m.haus); if (!h) continue;
      const x = h.x, y = h.y + 4 + 11 * s, w = (m.text.length * 7 + 22) * s; if (belegt.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < 22 * s)) continue;
      belegt.push({ x, y, w }); n += 1;
      const e = el("g", { transform: `translate(${R(x)} ${R(y)}) scale(${s.toFixed(2)})`, "data-vf-haus": m.haus }, g), b = m.text.length * 7;
      el("path", { d: `M${R(-b / 2 - 6)} -10l5.5 10h-11Z` }, e); el("text", { x: 5, y: 0 }, e).textContent = m.text;
    }
    return n;
  }
  return { malen, groesse: () => { const ganz = !!(K.istGanz && K.istGanz()); if (ganz !== war || Math.abs(skal() - letzte) > 0.12) { war = ganz; malen(); } } };
}
