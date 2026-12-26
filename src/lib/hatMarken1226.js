// ============================================================
//  K7 · 26.12.2026 — perf:hat_marken_1226 : ce qu'un grand cadre de la page contient, dit par un attribut.
//  Le CSS demandait au navigateur « body contient-il .maapp ? » avec `:has()`. Chaque élément ajouté lui faisait alors refaire le style de toute la page.
//  Ici, l'app le dit elle-même : `<body data-hat-…>`. Le build traduit les règles (scripts/lib/css-hat-marken-1226.mjs) ; la table est commune.
//  Un MutationObserver répond après le geste et AVANT le dessin : l'écran ne montre jamais l'état d'avant.
//  Interrupteur de build VITE_PERF_HAT_MARKEN_1226 : éteint, rien ne tourne.
// ============================================================
import { HAT_MARKEN } from "./hatMarken1226.gen.js";

const BOOT = ["data-hat-boot0", "html", "#boot0"];   // l'écran de chargement : écrit d'avance dans index.html par le build

/** `:has(> a, .b c)` → la même question pour querySelector : chaque choix part du cadre. */
export const frage = (arg) => { const l = []; let t = 0, c = ""; for (const x of arg) { if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--; if (!t && x === ",") { l.push(c); c = ""; } else c += x; } l.push(c); return l.map((s) => ":scope " + s).join(","); };
/** Les attributs que les questions lisent. */
export const gelesen = (marken) => [...new Set(["class", "id", ...marken.flatMap(([, , a]) => [...a.matchAll(/\[([\w-]+)/g)].map((m) => m[1]))])];

/** Tout ce que les questions nomment : une classe, un id, un attribut. Un changement qui n'y touche pas ne coûte qu'une comparaison. */
export function gemeint(marken) {
  const klassen = new Set(), rest = new Set();
  for (const [, r, a] of marken) { const ohne = a.replace(/\[([\w-]+)[^\]]*\]/g, (_, n) => { if (n !== "style") rest.add(`[${n}]`); return ""; }); for (const m of ohne.matchAll(/([.#])([\w-]+)/g)) if (m[1] === ".") klassen.add(m[2]); else rest.add("#" + m[2]); for (const x of r.split(",")) if (x[0] === ".") klassen.add(x.slice(1)); }
  return { klassen, sel: [...[...klassen].map((k) => "." + k), ...rest].join(",") };
}

export function hatMarkenStarten(doc = document, marken = [BOOT, ...HAT_MARKEN]) {
  if (!doc || !doc.documentElement || typeof MutationObserver === "undefined") return () => {};
  const jeRahmen = new Map(), eltern = [];
  for (const [name, rahmen, arg] of marken) { if (rahmen === "*") { eltern.push([name, arg.replace(/^>/, ""), new Set()]); continue; } for (const r of rahmen.split(",")) { const l = jeRahmen.get(r) || []; l.push([name, frage(arg)]); jeRahmen.set(r, l); } }
  const stellen = (e, name, an) => { if (e.hasAttribute(name) !== an) { if (an) e.setAttribute(name, ""); else e.removeAttribute(name); } };
  const pruefen = () => {
    for (const [r, l] of jeRahmen) for (const e of r === "html" ? [doc.documentElement] : r === "body" ? (doc.body ? [doc.body] : []) : doc.getElementsByClassName(r.slice(1))) for (const [name, q] of l) stellen(e, name, !!e.querySelector(q));
    for (const x of eltern) { const neu = new Set(); for (const k of doc.querySelectorAll(x[1])) if (k.parentElement) neu.add(k.parentElement); for (const e of x[2]) if (!neu.has(e)) stellen(e, x[0], false); for (const e of neu) stellen(e, x[0], true); x[2] = neu; }
  };
  const { klassen, sel } = gemeint(marken), trifft = (e) => e.nodeType === 1 && e.matches(sel), alteKlasse = (t) => !!t && t.split(/\s+/).some((k) => klassen.has(k));
  const betrifft = (m) => m.type === "childList" ? (trifft(m.target) && (m.addedNodes.length || m.removedNodes.length)) || [m.addedNodes, m.removedNodes].some((l) => [...l].some((e) => e.nodeType === 1 && (e.matches(sel) || !!e.querySelector(sel))))
    : m.attributeName === "class" ? m.oldValue !== m.target.getAttribute("class") && (trifft(m.target) || alteKlasse(m.oldValue)) : m.attributeName === "style" ? trifft(m.target) : true;
  const w = new MutationObserver((l) => { if (l.some(betrifft)) pruefen(); });
  w.observe(doc, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: gelesen(marken) }); pruefen();
  return () => w.disconnect();
}
if (typeof document !== "undefined" && import.meta.env && import.meta.env.VITE_PERF_HAT_MARKEN_1226 === "an") hatMarkenStarten();
