// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LA CARTE en mode « Vorschau » (maquette H4 ; contrat des modes : trait en pointillés fins, ambre).
//  Une couche à nous, sous les étiquettes : sur chaque gare, une pastille « rund 12 Std. » ; de la Vorausschau à la gare la plus exposée, puis au
//  service responsable, un trait pointillé avec une horloge fixe à 46 % du chemin. Les étiquettes du direct ne changent pas. Rien ne bouge.
// ============================================================
import { LINIE, MODI } from "../leben/modus.js";
import { PROGNOSE_ORT } from "./schalter.js";
import { rund } from "./worte.js";
import { minutenText } from "./modell.js";

const NS = "http://www.w3.org/2000/svg", f = (n) => Math.round(n * 10) / 10;
const el = (n, a, eltern) => { const x = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) x.setAttribute(k, v); if (eltern) eltern.appendChild(x); return x; };
const PROFIL_ORT = { lohn: "g6" };
export const serviceOrt = (profil) => PROFIL_ORT[profil] || `prof.${profil}`;
/** Ce que la carte montre d'un horizon : les pastilles des gares et le chemin. PUR. */
export function kartenPlan(h) {
  const marken = h.stationen.filter((s) => s.nr >= 2 && (s.wert >= 1 || s.sichtbar)).map((s) => ({ ort: `g${s.nr}`, nr: s.nr, art: s.wert >= 1 ? "erwartet" : "offen", text: s.wert >= 1 ? rund(s.wert).replace(/^rund /, "≈ ") : `${minutenText(s.sichtbar)} offen`, haupt: s.nr === h.haupt, groesse: Math.max(s.wert || 0, s.sichtbar) }));   // garde:null-ok ordre de pose
  const z = h.haupt ? h.stationen[h.haupt - 1] : null;
  return { marken, weg: z ? [[PROGNOSE_ORT, `g${z.nr}`], [`g${z.nr}`, serviceOrt(z.profil)]].filter(([a, b]) => a !== b) : [], ziel: z ? { station: `g${z.nr}`, nr: z.nr, name: z.name, profil: z.profil, ort: serviceOrt(z.profil) } : null };
}

/** `panele()` : les cadres d'écran des panneaux ouverts ; ni pastille ni horloge dessous. */
export function vorschauMaler(K, { panele = () => [] } = {}) {
  let plan = null;
  const weg = () => { const s = K.svg(); if (s) s.querySelectorAll(".vpg-karte").forEach((n) => n.remove()); };
  const punkt = (id) => { const p = K.wo(id); return p ? { x: p.x, y: p.y - (p.h || 0) * 0.2 } : null; };
  function malen() {
    weg(); const s = K.svg(), fx = s && K.ebeneFx(); if (!plan || !fx || !fx.parentNode) return;
    const welt = fx.parentNode, chips = welt.querySelector(":scope>.chips"), g = el("g", { class: "vpg-karte", "aria-hidden": "true", "pointer-events": "none" });
    welt.insertBefore(g, chips || fx);
    const k = K.kamera().k || 1, skal = Math.max(0.8, Math.min(3.4, 0.95 / k)), linie = LINIE[MODI.vorschau.linie].split(" ").map((x) => f(x * Math.max(1, skal * 0.8))).join(" ");
    const m = welt.getScreenCTM(); if (!m) return;
    const inv = m.inverse(), rahmen = (r) => { const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv); return { l: a.x, r: b.x, o: a.y, u: b.y }; };
    const schilder = chips ? [...chips.children].map((n) => ({ ort: n.dataset.o, r: n.getBoundingClientRect() })).filter((x) => x.r.width).map((x) => ({ ort: x.ort, ...rahmen(x.r) })) : [], rand = panele().map(rahmen), belegt = [...schilder, ...rand];
    const frei = (x, y, w, h) => !belegt.some((r) => x - w / 2 < r.r && x + w / 2 > r.l && y - h / 2 < r.u && y + h / 2 > r.o);
    plan.weg.forEach(([von, nach], i) => {
      const p = punkt(von), q = punkt(nach); if (!p || !q) return;
      const d = Math.hypot(q.x - p.x, q.y - p.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 - Math.min(150, d * 0.2), bahn = `M${f(p.x)} ${f(p.y)}Q${f(mx)} ${f(my)} ${f(q.x)} ${f(q.y)}`;
      el("path", { d: bahn, class: "vpg-schein", fill: "none", "stroke-width": f(13 * skal) }, g); el("path", { d: bahn, class: "vpg-weg", fill: "none", "stroke-width": f(4 * skal), "stroke-dasharray": linie }, g);
      const auf = (t) => { const u = 1 - t; return [u * u * p.x + 2 * u * t * mx + t * t * q.x, u * u * p.y + 2 * u * t * my + t * t * q.y]; };
      // l'horloge : à 46 % du chemin (maquette) ; une étiquette y est déjà : le point libre le plus proche du même chemin
      if (i === 0) { const r = 28 * skal, [x, y] = [0.46, 0.4, 0.52, 0.34, 0.58, 0.28, 0.64, 0.22, 0.7].map(auf).find(([a, b]) => frei(a, b, r, r)) || auf(0.46), uhr = el("g", { class: "vpg-uhr", transform: `translate(${f(x)} ${f(y)}) scale(${f(skal)})` }, g);
        el("circle", { r: 14 }, uhr); el("path", { d: "M0 -8V0L6 4" }, uhr); belegt.push({ l: x - r / 2, r: x + r / 2, o: y - r / 2, u: y + r / 2 }); }
    });
    // les pastilles : contre l'étiquette de leur gare, sinon au plus près de la gare ; jamais sur une étiquette, un panneau ou une autre pastille
    for (const z of [...plan.marken].sort((a, b) => b.haupt - a.haupt || b.groesse - a.groesse)) {
      const p = K.wo(z.ort); if (!p) continue;
      const e = el("g", { class: `vpg-marke${z.haupt ? " haupt" : ""}`, "data-vpg-marke": z.nr, "data-art": z.art }, g), box = el("rect", { y: -13, height: 26, rx: 13 }, e), t = el("text", { y: 5, "text-anchor": "middle" }, e); t.textContent = z.text;
      const b = (t.getComputedTextLength() || z.text.length * 8) + 22, w = b * skal, h = 28 * skal; box.setAttribute("x", f(-b / 2)); box.setAttribute("width", f(b));
      const c = schilder.find((x) => x.ort === z.ort), am = c ? [[(c.l + c.r) / 2, c.u + h * 0.6], [(c.l + c.r) / 2, c.o - h * 0.6], [c.r + w / 2 + 4, (c.o + c.u) / 2], [c.l - w / 2 - 4, (c.o + c.u) / 2], [c.l + w / 2, c.u + h * 0.6], [c.r - w / 2, c.u + h * 0.6]] : [];
      const rund8 = [1, 1.9, 2.8, 3.8, 5, 6.4, 8, 10].flatMap((n) => [[0, 1], [0, -1], [1, 0], [-1, 0], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]].map(([dx, dy]) => [p.x + dx * (w * 0.45 + n * h * 0.6), p.y + dy * n * h]));
      // la gare principale a toujours sa pastille : faute de place libre, sous sa gare, hors des panneaux
      const platz = [...am, ...rund8].find(([x, y]) => frei(x, y, w, h)) || (z.haupt ? [...am, ...rund8].find(([x, y]) => !rand.some((r) => x - w / 2 < r.r && x + w / 2 > r.l && y - h / 2 < r.u && y + h / 2 > r.o)) : null);
      if (!platz) { e.remove(); continue; }   // pas de place : le nombre reste écrit dans la leiste et dans le bâtiment
      const [x, y] = platz; if (Math.hypot(x - p.x, y - p.y) > h * 3) g.insertBefore(el("path", { d: `M${f(p.x)} ${f(p.y)}L${f(x)} ${f(y)}`, class: "vpg-faden", "data-art": z.art, "stroke-width": f(1.6 * skal) }), g.firstChild);
      belegt.push({ l: x - w / 2, r: x + w / 2, o: y - h / 2, u: y + h / 2 }); e.setAttribute("transform", `translate(${f(x)} ${f(y)}) scale(${f(skal)})`);
    }
  }
  return { setzen(p) { plan = p; malen(); }, malen, an: () => !!plan };
}
