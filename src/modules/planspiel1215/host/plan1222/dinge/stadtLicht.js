// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES TRAITS SUR LA VILLE : une couche à nous dans la carte SVG existante, au-dessous des étiquettes.
//  La carte dessine déjà les liens entre bâtiments (K.bezuege) ; une maison de Baustelle n'y a pas de place (K.wo ne la connaît pas) :
//  cette couche lit K.haus et K.wo, ne modifie aucun élément de la ville et disparaît avec le choix.
// ============================================================
const NS = "http://www.w3.org/2000/svg", f = (n) => Math.round(n * 10) / 10;
const el = (n, a, eltern) => { const x = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) x.setAttribute(k, v); eltern.appendChild(x); return x; };

export function lichtMaler(K) {
  let plan = null, ab = null;   // ab : les textes des traits reprennent une place libre quand la ville replace ses étiquettes
  const punkt = (id) => { const h = K.haus(id); if (h && /^bau\./.test(id)) return { x: h.x, y: h.y - h.h * 0.6 }; const p = K.wo(id); return p ? { x: p.x, y: p.y - p.h * 0.2 } : null; };
  const alteWeg = () => { const s = K.svg(); if (s) s.querySelectorAll(".pdg-bezug").forEach((n) => n.remove()); };
  function malen() {
    alteWeg(); const s = K.svg(), fx = s && K.ebeneFx(); if (!plan || !fx || !fx.parentNode) return 0;
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "pdg-bezug"); g.setAttribute("aria-hidden", "true"); g.setAttribute("pointer-events", "none");
    const chips = fx.parentNode.querySelector(":scope>.chips"); fx.parentNode.insertBefore(g, chips || fx);
    for (const h of plan.haeuser) { const z = K.haus(h); if (z) el("ellipse", { cx: f(z.x), cy: f(z.y), rx: 26, ry: 13, class: "pdg-haus", fill: "none", "vector-effect": "non-scaling-stroke" }, g); }
    let n = 0; const schilder = [], skal = Math.max(0.6, Math.min(2.4, 1 / (K.kamera().k || 1)));
    for (const z of plan.linien) {
      const p = punkt(z.von), q = punkt(z.nach); if (!p || !q) continue;
      const d = Math.hypot(q.x - p.x, q.y - p.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 - Math.min(120, d * 0.22) * (n % 2 ? 1 : 0.7), weg = `M${f(p.x)} ${f(p.y)}Q${f(mx)} ${f(my)} ${f(q.x)} ${f(q.y)}`;
      el("path", { d: weg, class: "pdg-ls" }, g); el("path", { d: weg, class: "pdg-l", "data-z": z.zustand }, g); n += 1;
      if (z.text && z.zustand === "rot") schilder.push({ x: 0.25 * p.x + 0.5 * mx + 0.25 * q.x, y: 0.25 * p.y + 0.5 * my + 0.25 * q.y, t: z.text });
    }
    // au plus une étiquette par endroit : jamais deux textes l'un sur l'autre
    const belegt = [], plan1222 = typeof K.planPlatz === "function" && K.nachStellen; if (plan1222 && !ab) ab = K.nachStellen(() => { if (plan) malen(); });
    for (const s0 of schilder.reverse()) { if (plan1222) { const q = K.planPlatz([0, -26, 26, -52, 52].map((dy) => ({ x: s0.x, y: s0.y + dy * skal })), s0.t.length * 9, 22, belegt); if (!q) continue; belegt.push(q.kasten); el("text", { transform: `translate(${f(q.x)} ${f(q.y + 5 * q.skal)}) scale(${q.skal.toFixed(2)})` }, g).textContent = s0.t; continue; }
      const w = s0.t.length * 9 * skal, h = 22 * skal; if (belegt.some((r) => Math.abs(r.x - s0.x) < (r.w + w) / 2 && Math.abs(r.y - s0.y) < h)) continue; belegt.push({ x: s0.x, y: s0.y, w }); el("text", { transform: `translate(${f(s0.x)} ${f(s0.y)}) scale(${skal.toFixed(2)})` }, g).textContent = s0.t; }
    return n;
  }
  return { setzen(p) { plan = p; return malen(); }, malen, plan: () => plan };
}
