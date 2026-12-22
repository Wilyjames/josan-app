// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — LES SIGNES SUR LA CARTE, avec les fonctions de dessin de la ville (PL.karte : lauf, gleisWeg, bogen).
//  Tout passe SOUS les étiquettes (ebeneUnten) : un mouvement ne traverse jamais un nom. Un signe porte sa forme, pas seulement sa
//  couleur. Rien ne boucle. Mouvement réduit : le repère d'arrivée apparaît, sans trajet.
// ============================================================
const NS = "http://www.w3.org/2000/svg";
const el = (tag, at, in_) => { const n = document.createElementNS(NS, tag); for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]); if (in_) in_.appendChild(n); return n; };
export const TON = Object.freeze({ gruen: "#4FDDA0", orange: "#FFB547", rot: "#FF857A", wahl: "#9FEAFF", hand: "#F2C45A", dunkel: "#06141D" });
const ton = (f) => (f.form === "hand" ? TON.hand : f.form === "brief" || f.form === "antwort" || f.form === "korrektur" ? TON.wahl : TON[f.zustand] || TON.gruen);

/** Les formes, centrées sur 0/0, dans un disque sombre : lisibles sur toute la ville. */
const FORM = {
  weiter: "M-7 0H5M0 -6L6 0L0 6", start: "M-4 -7L7 0L-4 7Z", schranke: "M-8 -3H8V3H-8ZM-6 3V8M6 3V8", uhr: "M0 -8A8 8 0 1 0 .01 -8M0 -4V0L4 2.5",
  frei: "M-7 6L5 -6M-7 6V9M-9 9H7", ende: "M-7 0L-2 5L7 -5", korrektur: "M-7 -3H4L1 -6M7 3H-4L-1 6", brief: "M-8 -6H8V6H-8ZM-8 -6L0 1L8 -6", antwort: "M-8 -6H8V4H1L-4 9V4H-8Z",
  hand: "M-5 1V-4M-1.5 0V-7M2 0V-6M5.5 1V-4M-5 1C-5 7 -2 9 1 9S6 6 5.5 1",
};
export function zeichen(g, f, { hohl = false } = {}) {
  const t = ton(f);
  el("circle", { r: 15, fill: hohl ? "none" : TON.dunkel, stroke: t, "stroke-width": f.kritisch ? 4 : 2.5 }, g);
  el("path", { d: FORM[f.form] || FORM.weiter, fill: "none", stroke: t, "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  if (f.anzahl > 1) { const s = String(f.anzahl), w = 12 + s.length * 9; el("rect", { x: 9, y: -25, width: w, height: 19, rx: 9.5, fill: t }, g); const x = el("text", { x: 9 + w / 2, y: -10.5, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: TON.dunkel }, g); x.textContent = s; }
}

const plan = () => (typeof window !== "undefined" ? window.PL : null) || null;
const karte = () => { const P = plan(); return P && P.karte && P.karte.ebeneUnten ? P.karte : null; };
const ort = (b) => { const P = plan(); return (P && P.flussOrt && b ? P.flussOrt(b) : null) || null; };
export const VON_FEHLT = Object.freeze({ hand: "org.haende", ende: null, start: "org.haende" });
/** D'où à où un paquet va sur la carte ; pas de lieu connu → null (le texte de la ligne reste). */
export function wegVon(f) {
  const von = ort(f.von) || VON_FEHLT[f.form] || null, nach = ort(f.nach) || (f.form === "ende" ? "org.gedaechtnis" : von);
  return nach ? { von: von && von !== nach ? von : null, nach } : null;
}
const gruppe = (name) => { const K = karte(); if (!K) return null; const e = K.ebeneUnten(); let g = e.querySelector(`:scope > .leben-${name}`); if (!g) g = el("g", { class: `leben-${name}` }, e); return g; };

/** Le repère d'arrivée : fixe, il reste jusqu'au fait suivant. */
function ankunft(f, wo) {
  const K = karte(), g = gruppe("ankunft"), p = K && K.wo(wo); if (!g || !p) return;
  g.textContent = ""; g.dataset.fakt = f.id;
  el("ellipse", { cx: p.x, cy: p.y + p.h * 0.1, rx: 46, ry: 23, fill: "none", stroke: ton(f), "stroke-width": 3 }, g);
}
/** Montrer un paquet UNE fois. `wiederholung` : la personne a demandé de le revoir — signe creux, il ne ressemble pas à un fait nouveau. */
export function zeigen(f, { spaeter = 0, wiederholung = false } = {}) {
  const K = karte(), P = plan(), w = wegVon(f); if (!K || !w) return false;
  if (P.ruhig() || !w.von) { ankunft(f, w.nach); return true; }
  const p = K.wo(w.von), q = K.wo(w.nach); if (!p || !q) return false;
  const d = K.gleisWeg(w.von, w.nach) || K.bogen({ x: p.x, y: p.y - p.h / 2 }, { x: q.x, y: q.y - q.h / 2 }, 60);
  K.lauf(d, (g) => { g.classList.add("leben-fakt"); g.dataset.fakt = f.id; if (wiederholung) g.classList.add("leben-wieder"); zeichen(g, f, { hohl: wiederholung }); }, { cls: "sp-leben", dauer: 2.4, spaeter, ebene: K.ebeneUnten() });
  setTimeout(() => ankunft(f, w.nach), (spaeter + 2.4) * 1000);
  K.wecken();
  return true;
}
/** Montrer où, à la demande de la personne : la caméra ne va là que sur son clic. */
export function hinsehen(f) { const K = karte(), w = wegVon(f); if (K && w) K.zeigen([w.von, w.nach].filter(Boolean), { nurWennNoetig: true, kMax: 1.1, rand: 120 }); }

/** Le témoin de l'autopilote : allumé ou absent, jamais en mouvement. */
export function zeuge(an) {
  const K = karte(), g = gruppe("zeuge"), p = K && K.wo("org.haende"); if (!g) return;
  if ((an === true) === (g.childNodes.length > 0)) return;
  g.textContent = ""; if (an !== true || !p) return;
  const h = el("g", { transform: `translate(${p.x + p.w / 2 - 2} ${p.y - p.h / 2 + 4})` }, g);
  el("title", {}, h).textContent = "Autopilot ist an. Das heißt nicht, dass er gerade etwas tut.";
  zeichen(h, { form: "hand" });
}

/** Sur le petit train d'un Vorgang : la porte fermée ou l'horloge, avec son délai ; l'anneau si on le suit. */
export function zug(g, x, y, m, gefolgt) {
  if (gefolgt) el("ellipse", { cx: x, cy: y - 2, rx: 27, ry: 15, fill: "none", stroke: TON.wahl, "stroke-width": 3, class: "leben-folge" }, g);
  if (!m) return;
  const t = m.art === "schranke" ? TON.rot : TON.orange, w = 24 + m.text.length * 7, s = el("g", { class: `leben-marke leben-${m.art}`, transform: `translate(${x} ${y - 26})` }, g);
  el("rect", { x: -11, y: -11, width: w, height: 22, rx: 11, fill: TON.dunkel, stroke: t, "stroke-width": 1.6 }, s);
  el("path", { d: FORM[m.art], transform: "scale(.72)", fill: "none", stroke: t, "stroke-width": 2.6, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
  el("text", { x: 10, y: 4.5, "font-size": 12.5, "font-weight": 600, fill: "#F2F7FA" }, s).textContent = m.text;
}
