// PLANSPIEL 1222 · ville-passation (K5) — la passation SUR la ville : un lien du bâtiment qui part vers celui qui reprend, avec la date
// et ce qui est ouvert. Une couche propre dans le dessin existant ; rien de la ville n'est modifié. Un clic sur l'écriteau ouvre le bâtiment de celui qui part.
import { bisText } from "./modell.js";

const NS = "http://www.w3.org/2000/svg", f1 = (x) => Math.round(x * 10) / 10;
const el = (n, a, el0) => { const x = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a || {})) x.setAttribute(k, v); if (el0) el0.appendChild(x); return x; };
/** Ce que l'écriteau dit : au plus deux lignes courtes. */
export function schildText(p, name) {
  const an = p.an ? name(p.an) : p.an === null ? "niemand" : "nicht gelesen";
  const kopf = p.phase === "zurueck" ? `${name(p.von)} ist zurück` : p.phase === "geplant" ? `Übergabe an ${an}` : `Vertretung: ${an}`;
  const offen = p.lohn ? "" : p.offen == null ? "Dossiers nicht gelesen" : `${p.offen} offen`;
  return [kopf, [p.phase === "geplant" ? `ab ${p.beginn.slice(8, 10)}.${p.beginn.slice(5, 7)}.` : p.phase === "zurueck" ? "Rückgabe" : bisText(p).replace(/\.\d{4}$/, "."), offen].filter(Boolean).join(" · ")];
}
export const farbe = (p) => (p.warnungen.length ? "#FFD08A" : p.phase === "geplant" ? "#9FB6C6" : p.phase === "zurueck" ? "#7FF0CC" : "#C9B8FF");

/** Peint la couche ; `karte` = window.PL.karte, `welt` = le groupe du dessin. Rend le nombre de liens. */
export function malen(welt, karte, passationen, { name, oeffnen }) {
  const alt = welt.querySelector(":scope > .vp-ebene"); if (alt) alt.remove();
  const g = el("g", { class: "vp-ebene" }), je = new Set(); let n = 0;
  for (const p of passationen) {
    if (je.has(p.von)) continue;                       // une seule par bâtiment : celle qui court d'abord (déjà triée)
    const a = karte.ORT[`prof.${p.von}`]; if (!a) continue;
    je.add(p.von);
    const b = p.an ? karte.ORT[`prof.${p.an}`] : null, f = farbe(p), [z1, z2] = schildText(p, name);
    const G = el("g", { class: `vp-lien vp-${p.phase}`, "data-vp": p.id, role: "button", tabindex: "0", "aria-label": `${name(p.von)}: ${z1}, ${z2}` }, g);
    const auf = (e) => { e.preventDefault(); e.stopPropagation(); oeffnen(`prof.${p.von}`); };
    G.addEventListener("click", auf); G.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") auf(e); });
    let mx = a.x, my = a.y - 150;
    if (b) {
      const [von, nach] = p.phase === "zurueck" ? [b, a] : [a, b], cx = (von.x + nach.x) / 2, cy = (von.y + nach.y) / 2 - Math.min(190, Math.hypot(nach.x - von.x, nach.y - von.y) * 0.4);
      const y0 = von.y - 26, y1 = nach.y - 26, l = Math.hypot(nach.x - cx, y1 - cy) || 1, ux = (nach.x - cx) / l, uy = (y1 - cy) / l, d = `M${f1(von.x)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(nach.x - ux * 12)} ${f1(y1 - uy * 12)}`;
      el("path", { d, fill: "none", stroke: "#07131C", "stroke-width": 9, "stroke-opacity": 0.7 }, G);
      el("path", { d, fill: "none", stroke: f, "stroke-width": 4, "stroke-linecap": "round", ...(p.phase === "geplant" ? { "stroke-dasharray": "10 9" } : {}) }, G);
      el("path", { d: `M${f1(nach.x)} ${f1(y1)}L${f1(nach.x - ux * 18 - uy * 8)} ${f1(y1 - uy * 18 + ux * 8)}L${f1(nach.x - ux * 18 + uy * 8)} ${f1(y1 - uy * 18 - ux * 8)}z`, fill: f }, G);
      mx = (von.x + 2 * cx + nach.x) / 4; my = (y0 + 2 * cy + y1) / 4;
    }
    const S = el("g", { class: "vp-schild", "data-x": f1(mx), "data-y": f1(my) }, G), w = Math.max(z1.length * 7.4, z2.length * 6.8) + 24;
    // la ville prend le pointeur pour glisser et choisir : sur l'écriteau, le clic est à lui
    for (const n of ["pointerdown", "pointerup"]) S.addEventListener(n, (e) => e.stopPropagation());
    el("rect", { x: f1(-w / 2), y: -22, width: f1(w), height: 44, rx: 10, fill: "#0A1823", stroke: f, "stroke-width": 1.6 }, S);
    el("text", { x: 0, y: -4, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#F2F7FA" }, S).textContent = z1;
    el("text", { x: 0, y: 13, "text-anchor": "middle", "font-size": 12, fill: p.warnungen.length ? "#FFD08A" : "#C6D6E2" }, S).textContent = z2;
    n += 1;
  }
  if (n) { welt.appendChild(g); stellen(welt); }
  return n;
}
/** Les écriteaux gardent leur taille à l'écran (même règle que les liens de la ville : au plus 2,4 fois). */
export function stellen(welt) {
  const m = /scale\(([\d.]+)/.exec(welt.getAttribute("transform") || "") || /matrix\(([\d.]+)/.exec(welt.getAttribute("transform") || ""), k = m ? Number(m[1]) : 1;
  const s = Math.max(1, Math.min(2.4, 0.8 / (k || 1)));
  welt.querySelectorAll(":scope > .vp-ebene .vp-schild").forEach((x) => x.setAttribute("transform", `translate(${x.dataset.x} ${x.dataset.y}) scale(${s.toFixed(3)})`));
}
