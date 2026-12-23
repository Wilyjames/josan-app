// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — SUR LA CARTE : l'étiquette de chacun des deux nœuds dit combien et la prochaine chose à faire ;
//  le chemin de la personne choisie est tracé de lieu en lieu dans la ville d'aujourd'hui. Rien n'est retiré ni déplacé.
// ============================================================
import { villeTerrainNamenAn } from "./schalter.js";
import { KNOTEN } from "./wege.js";
import { FARBE } from "./stil.js";

const NS = "http://www.w3.org/2000/svg";
const el = (tag, at, eltern, text) => { const n = document.createElementNS(NS, tag); for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]); if (text != null) n.textContent = text; if (eltern) eltern.appendChild(n); return n; };
const NG = "nicht gelesen", zahl = (n, e, v) => `${n} ${n === 1 ? e : v}`;

/** Les deux lignes que l'étiquette de chaque nœud porte. PUR. Une personne choisie remplace les nombres par SON état et SA prochaine action. */
export function fahnen(lage, wege = {}) {
  const m = lage && lage.mitarbeiter, s = lage && lage.sakra;
  const eine = (w, sonst) => (w ? { titel: w.titel, zeile: w.naechste ? w.naechste.verb : w.bereit ? "nichts offen" : `ein Teil ${NG}`, art: w.naechste ? "offen" : w.bereit ? "ok" : "ungemessen" } : sonst);
  return {
    mitarbeiter: eine(wege.mitarbeiter, m ? { titel: `heute ${zahl(m.heute, "Person", "Personen")}`, zeile: m.offen == null ? `Bestätigung ${NG}` : m.offen ? `${zahl(m.offen, "Schicht", "Schichten")} bestätigen` : "alles bestätigt", art: m.offen == null ? "ungemessen" : m.offen ? "offen" : "ok" } : { titel: "", zeile: `Wochenplan ${NG}`, art: "ungemessen" }),
    sakra: eine(wege.sakra, s ? { titel: `heute ${s.heute} vor Ort`, zeile: s.offen == null ? `Nachweise ${NG}` : s.offen ? `${zahl(s.offen, "Nachweis", "Nachweise")} hochladen` : "kein Nachweis offen", art: s.offen == null ? "ungemessen" : s.offen ? "offen" : "ok" } : { titel: "", zeile: `Wochenplan ${NG}`, art: "ungemessen" }),
  };
}
/** Les lieux d'un chemin, dans l'ordre, un seul arrêt par lieu. PUR. */
export function stationen(weg) {
  const out = [];
  for (const h of (weg && weg.halte) || []) { const v = out.find((x) => x.ort === h.ort); if (v) { if (v.stand === "kommt" || v.stand === "ok" || v.stand === "info") v.stand = h.stand === "kommt" ? v.stand : h.stand; } else out.push({ ort: h.ort, stand: h.stand }); }
  return out;
}

let G = null, GN = null, WACHE = null, LETZT = null;
const skala = (svg) => { const c = svg.querySelector('.chip[data-o="prof.mitarbeiter"]'), m = c && /scale\(([\d.]+)\)/.exec(c.getAttribute("transform") || ""); return m ? +m[1] : 1; };
// L'étiquette d'aujourd'hui, complétée : la ville la mesure, l'écarte de ses voisines et la replie comme les autres (p3-karte.js).
const ZART = { ok: "z-ok", offen: "z-gelb", ungemessen: "z-leer" };
/** Une seule enveloppe par ville : la marque passe aux enveloppes posées par-dessus, et chacune garde SA pastille d'avant (une variable commune finissait par s'appeler elle-même). */
export function etiketten(PL) {
  if (!PL.app || typeof PL.app.chip !== "function" || PL.app.chip.vt) return;
  const alt = PL.app.chip;
  const neu = (id, o, I) => { alt(id, o, I); const r = Object.keys(KNOTEN).find((k) => KNOTEN[k] === id); if (!r || !I || !LETZT) return;
    const f = fahnen(LETZT.lage, LETZT.wege)[r]; I.farbe = FARBE[f.art] || I.farbe; if (I.name) I.zeilen = [...(f.titel ? [[f.titel, "z-leise"]] : []), [f.zeile, ZART[f.art]]]; };
  Object.assign(neu, alt, { vt: true }); PL.app.chip = neu;
}
function weg(K, w, SK) {
  const S = stationen(w), start = K.pos(KNOTEN[w.rolle]); if (!start || !S.length) return;
  const g = el("g", { class: "vt-stadtweg", "data-vt-stadtweg": w.rolle, "aria-hidden": "true" }, G), farbe = FARBE[w.rolle];
  const oben = el("g", {}); let v = { x: start.x, y: start.y };   // les numéros au-dessus de toute la route
  S.forEach((s, i) => {
    const q = K.pos(s.ort); if (!q) return; const z = { x: q.x, y: q.y + q.h * 0.18 }, d = Math.hypot(z.x - v.x, z.y - v.y);
    if (d > 4) { const mx = (v.x + z.x) / 2, my = (v.y + z.y) / 2 - Math.min(90, d * 0.18), fertig = s.stand === "ok" || s.stand === "info", bogen = `M${v.x} ${v.y}Q${mx} ${my} ${z.x} ${z.y}`;
      el("path", { d: bogen, fill: "none", stroke: "#06101A", "stroke-width": 9 * SK, opacity: 0.8 }, g); el("path", { d: bogen, fill: "none", stroke: farbe, "stroke-width": 4 * SK, "stroke-dasharray": fertig ? null : `${10 * SK} ${8 * SK}` }, g); }
    const n = el("g", { transform: `translate(${z.x} ${z.y}) scale(${SK})`, "data-vt-ort": s.ort, "data-stand": s.stand }, oben);
    el("circle", { r: 13, fill: "#0A1826", stroke: FARBE[s.stand], "stroke-width": 3 }, n); el("text", { y: 5, "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: "#F2F7FA" }, n, String(i + 1));
    v = z;
  });
  g.appendChild(oben);
}
const NAME = { mitarbeiter: "Mitarbeiter", sakra: "Sakra" }, treffen = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -2 && Math.min(a.u, b.u) - Math.max(a.o, b.o) > -2;
const RASTER = Array.from({ length: 41 * 41 }, (_, i) => [(i % 41 - 20) * 7, (Math.floor(i / 41) - 20) * 7]).map(([x, y]) => [x, y, Math.hypot(x, y)]).filter((z) => z[2] <= 140).sort((a, b) => a[2] - b[2]);   // en px, du plus près au plus loin
/** La première place libre pour une plaque w × h autour de `um`, sinon autour de `haus` (cadres l/r/o/u) : jamais sur un obstacle. PUR. */
export function platzFuer({ w, h, um = null, haus, hindernisse, frei = () => true, luft = 4 }) {
  const um4 = (z) => { const mx = (z.l + z.r) / 2, my = (z.o + z.u) / 2; return [...[0, -0.35, 0.35, -0.7, 0.7].flatMap((v) => [[z.r + luft, my - h / 2 + v * h], [z.l - luft - w, my - h / 2 + v * h]]), [mx - w / 2, z.u + luft], [mx - w / 2, z.o - luft - h], [z.r + luft, z.u + luft], [z.l - luft - w, z.u + luft], [z.r + luft, z.o - luft - h], [z.l - luft - w, z.o - luft - h]]; };
  // plus loin seulement si rien n'est libre à côté : la plaque reçoit alors une tige vers son bâtiment
  const hx = (haus.l + haus.r) / 2, hy = (haus.o + haus.u) / 2, weiter = RASTER.map(([dx, dy]) => [hx + dx - w / 2, hy + dy - h / 2]);
  for (const [l, o] of [...(um ? um4(um) : []), ...um4(haus), ...weiter]) { const b = { l, o, r: l + w, u: o + h }; if (!hindernisse.some((x) => treffen(b, x)) && frei(b)) return b; }
  return null;
}
const neben = (a, b) => Math.max(b.l - a.r, a.l - b.r, 0) < 8 && Math.max(b.o - a.u, a.o - b.u, 0) < 8;
/** De loin, la ville replie l'étiquette d'un nœud en icône ou la retire : son nom reste lisible sur une plaque, là où rien n'est couvert. */
function namen(K, svg, wurzel) {
  const m = svg.getScreenCTM(); if (!m) return; const ek = m.a, SK = 1 / ek, kasten = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, o: b.top, u: b.bottom }; };
  const buehne = kasten(wurzel), alle = [...wurzel.querySelectorAll(".chips .chip")].filter((c) => c.style.display !== "none" && !c.classList.contains("pl-unter") && c.childElementCount), hindernisse = [...alle.flatMap((c) => [...c.querySelectorAll(".chip-r, .zst rect")]), ...[...wurzel.querySelectorAll("text:not(.t-boden)")].filter((e) => !e.closest(".chip") && !G.contains(e) && !GN.contains(e))].map(kasten).filter((b) => b.r > b.l);
  const frei = (b) => b.l > Math.max(buehne.l, 0) + 4 && b.r < Math.min(buehne.r, window.innerWidth) - 4 && b.o > buehne.o + 4 && b.u < buehne.u - 4 && [[b.l, b.o], [b.r, b.o], [b.l, b.u], [b.r, b.u]].every(([x, y]) => { const e = document.elementFromPoint(x, y); return !e || wurzel.contains(e); });
  for (const r of ["sakra", "mitarbeiter"]) {   // le nom court d'abord : il laisse sa place à l'autre
    const id = KNOTEN[r], c = alle.find((x) => x.dataset.o === id), q = K.pos(id); if (!q || (c && c.querySelector(".chip-n")) || wurzel.querySelector(`.o.aus[data-o="${id}"]`)) continue;   // estompé par la ville (fokus) : pas de plaque
    const f = fahnen(LETZT.lage, LETZT.wege)[r], text = NAME[r], w = text.length * 7.6 + 18, h = 22, x = m.a * q.x + m.e, y = m.d * q.y + m.f, t = 14 * ek * 2;
    const b = platzFuer({ w, h, um: c && c.querySelector(".chip-r") ? kasten(c.querySelector(".chip-r")) : null, haus: { l: x - t, r: x + t, o: y - t * 2, u: y + t }, hindernisse, frei }); if (!b) continue; hindernisse.push(b);
    const g = el("g", { class: "o vt-name", "data-o": id, "data-vt-name": r, transform: `translate(${(b.l - m.e) / m.a} ${(b.o - m.f) / m.d}) scale(${SK})`, style: "cursor:pointer" }, GN);
    const zx = x - b.l, zy = y - t / 2 - b.o, kx = Math.max(0, Math.min(w, zx)), ky = Math.max(0, Math.min(h, zy)); if (Math.hypot(zx - kx, zy - ky) > 12 && !(c && neben(b, kasten(c)))) el("line", { transform: g.getAttribute("transform"), x1: kx, y1: ky, x2: zx, y2: zy, stroke: FARBE[f.art], "stroke-width": 1.5, opacity: 0.8 }, G);   // la tige sous les étiquettes
    el("rect", { width: w, height: h, rx: 7, fill: "#0A1826", stroke: FARBE[f.art], "stroke-width": 1.5 }, g); el("text", { x: w / 2, y: 15.5, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: "#F2F7FA" }, g, text);
  }
}
/** Peint : les étiquettes des deux nœuds, et le chemin choisi SOUS les étiquettes. `daten` : { lage, wege, rolle }. false : la ville n'est pas là. */
export function kartePeindre(daten, dok = document) {
  const PL = window.PL, K = PL && PL.karte, svg = dok.querySelector(".ps1215 svg .welt"), wurzel = svg && svg.ownerSVGElement; if (!K || !svg || !K.pos(KNOTEN.mitarbeiter)) return false;
  LETZT = daten; etiketten(PL); K.neuZeichnen(); ebene(K, svg, wurzel);
  const chip = wurzel.querySelector('.chip[data-o="prof.mitarbeiter"]');
  if (chip && (!WACHE || WACHE.chip !== chip)) { if (WACHE) WACHE.mo.disconnect(); let alt = skala(wurzel); const mo = new MutationObserver(() => { const s = skala(wurzel); if (Math.abs(s - alt) > 0.004) { alt = s; ebene(K, svg, wurzel); } }); mo.observe(chip, { attributes: true, attributeFilter: ["transform"] });
    // les étiquettes se replacent quand la caméra s'arrête : la plaque de nom se replace après elles, une fois
    let uhr = 0; const spaeter = () => { clearTimeout(uhr); uhr = setTimeout(() => ebene(K, svg, wurzel), 160); }, mn = new MutationObserver(spaeter); mn.observe(chip.parentNode, { childList: true, subtree: true, attributes: true, attributeFilter: ["transform", "style", "class"] }); mn.observe(svg, { attributes: true, attributeFilter: ["transform"] });
    WACHE = { chip, mo: { disconnect: () => { mo.disconnect(); mn.disconnect(); clearTimeout(uhr); } } }; }
  return true;
}
function ebene(K, svg, wurzel) {
  if (!G || G.parentNode !== svg) { G = el("g", { class: "vt-ebene" }); svg.insertBefore(G, svg.querySelector(":scope > .chips")); }
  if (!GN || GN.parentNode !== svg) { GN = el("g", { class: "vt-namen", "aria-hidden": "true" }); svg.appendChild(GN);
    // toucher la plaque ouvre SON nœud, jamais la maison dessinée derrière : même porte que la touche Entrée de la ville
    GN.addEventListener("pointerdown", (e) => e.stopPropagation()); GN.addEventListener("click", (e) => { const o = e.target.closest(".vt-name"); if (o) o.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }); }   // au-dessus : leur zone de toucher ne se cache pas sous celle d'une voisine
  G.textContent = ""; GN.textContent = ""; const w = LETZT.wege && LETZT.wege[LETZT.rolle || "mitarbeiter"]; if (w) weg(K, w, skala(wurzel)); if (villeTerrainNamenAn()) namen(K, svg, wurzel);
}
/** Montre tout le chemin d'une personne : seuls ses lieux restent allumés, la caméra les cadre. */
export function wegZeigen(w) {
  const K = window.PL && window.PL.karte; if (!K || !w) return;
  const ids = [KNOTEN[w.rolle], ...stationen(w).map((s) => s.ort)];
  K.bezuege([]); K.fokus(ids); K.zeigen(ids, { rand: 150, ms: 500 });
}
