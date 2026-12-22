// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — SUR LA CARTE : l'étiquette de chacun des deux nœuds dit combien et la prochaine chose à faire ;
//  le chemin de la personne choisie est tracé de lieu en lieu dans la ville d'aujourd'hui. Rien n'est retiré ni déplacé.
// ============================================================
import { KNOTEN } from "./wege.js";
import { FARBE } from "./stil.js";

const NS = "http://www.w3.org/2000/svg";
const el = (tag, at, eltern, text) => { const n = document.createElementNS(NS, tag); for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]); if (text != null) n.textContent = text; if (eltern) eltern.appendChild(n); return n; };
const NG = "nicht gelesen", zahl = (n, e, v) => `${n} ${n === 1 ? e : v}`;

/** Les deux lignes que l'étiquette de chaque nœud porte. PUR. Une personne choisie remplace les nombres par SON état et SA prochaine action. */
export function fahnen(lage, wege = {}) {
  const m = lage && lage.mitarbeiter, s = lage && lage.sakra;
  const eine = (w, sonst) => (w ? { titel: w.titel, zeile: w.naechste ? w.naechste.verb : w.bereit ? "nichts zu tun" : `ein Teil ${NG}`, art: w.naechste ? "offen" : w.bereit ? "ok" : "ungemessen" } : sonst);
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

let G = null, WACHE = null, LETZT = null;
const skala = (svg) => { const c = svg.querySelector('.chip[data-o="prof.mitarbeiter"]'), m = c && /scale\(([\d.]+)\)/.exec(c.getAttribute("transform") || ""); return m ? +m[1] : 1; };
// L'étiquette d'aujourd'hui, complétée : la ville la mesure, l'écarte de ses voisines et la replie comme les autres (p3-karte.js).
const ZART = { ok: "z-ok", offen: "z-gelb", ungemessen: "z-leer" };
let ALT = null;
function etiketten(PL) {
  if (!PL.app || typeof PL.app.chip !== "function" || PL.app.chip.vt) return;
  ALT = PL.app.chip;
  const neu = (id, o, I) => { ALT(id, o, I); const r = Object.keys(KNOTEN).find((k) => KNOTEN[k] === id); if (!r || !I || !LETZT) return;
    const f = fahnen(LETZT.lage, LETZT.wege)[r]; I.farbe = FARBE[f.art] || I.farbe; if (I.name) I.zeilen = [...(f.titel ? [[f.titel, "z-leise"]] : []), [f.zeile, ZART[f.art]]]; };
  neu.vt = true; PL.app.chip = neu;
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
/** Peint : les étiquettes des deux nœuds, et le chemin choisi SOUS les étiquettes. `daten` : { lage, wege, rolle }. false : la ville n'est pas là. */
export function kartePeindre(daten, dok = document) {
  const PL = window.PL, K = PL && PL.karte, svg = dok.querySelector(".ps1215 svg .welt"), wurzel = svg && svg.ownerSVGElement; if (!K || !svg || !K.pos(KNOTEN.mitarbeiter)) return false;
  LETZT = daten; etiketten(PL); K.neuZeichnen(); ebene(K, svg, wurzel);
  const chip = wurzel.querySelector('.chip[data-o="prof.mitarbeiter"]');
  if (chip && (!WACHE || WACHE.chip !== chip)) { if (WACHE) WACHE.mo.disconnect(); let alt = skala(wurzel); const mo = new MutationObserver(() => { const s = skala(wurzel); if (Math.abs(s - alt) > 0.004) { alt = s; ebene(K, svg, wurzel); } }); mo.observe(chip, { attributes: true, attributeFilter: ["transform"] }); WACHE = { chip, mo }; }
  return true;
}
function ebene(K, svg, wurzel) {
  if (!G || G.parentNode !== svg) { G = el("g", { class: "vt-ebene" }); svg.insertBefore(G, svg.querySelector(":scope > .chips")); }
  G.textContent = ""; const w = LETZT.wege && LETZT.wege[LETZT.rolle || "mitarbeiter"]; if (w) weg(K, w, skala(wurzel));
}
/** Montre tout le chemin d'une personne : seuls ses lieux restent allumés, la caméra les cadre. */
export function wegZeigen(w) {
  const K = window.PL && window.PL.karte; if (!K || !w) return;
  const ids = [KNOTEN[w.rolle], ...stationen(w).map((s) => s.ort)];
  K.bezuege([]); K.fokus(ids); K.zeigen(ids, { rand: 150, ms: 500 });
}
