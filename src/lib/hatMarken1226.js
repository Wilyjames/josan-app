// ============================================================
//  K7 · 26.12.2026 — perf:hat_marken_1226 : ce qu'un cadre de la page contient, dit par un attribut.
//  Le CSS demandait au navigateur « body contient-il .maapp ? » avec `:has()`. Chaque élément ajouté lui faisait alors refaire le style de toute la page.
//  Ici, l'app le dit elle-même : `<body data-hat-…>`. Le build traduit les règles (scripts/lib/css-hat-marken-1226.mjs) ; la table est commune.
//  Un MutationObserver répond après le geste et AVANT le dessin : l'écran ne montre jamais l'état d'avant. Il ne repose que les questions qui nomment
//  ce qui vient de bouger.
//  Interrupteur de build VITE_PERF_HAT_MARKEN_1226 : éteint, rien ne tourne.
// ============================================================
import { HAT_MARKEN } from "./hatMarken1226.gen.js";

const BOOT = ["data-hat-boot0", "html", "#boot0"];   // l'écran de chargement : écrit d'avance dans index.html par le build

/** `:has(> a, .b c)` → la même question pour querySelector : chaque choix part du cadre. */
export const frage = (arg) => { const l = []; let t = 0, c = ""; for (const x of arg) { if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--; if (!t && x === ",") { l.push(c); c = ""; } else c += x; } l.push(c); return l.map((s) => ":scope " + s).join(","); };
/** Les attributs que les questions lisent. */
export const gelesen = (marken) => [...new Set(["class", "id", ...marken.flatMap(([, , a]) => [...a.matchAll(/\[([\w-]+)/g)].map((m) => m[1]))])];

/** `>tbody>.a .b` → [[">","tbody"],[">",".a"],[" ",".b"]] : le chemin du cadre à ce qu'il contient. */
export function schritte(arg) {
  const aus = []; let t = 0, k = " ", c = ""; const zu = () => { if (c) aus.push([k, c]); c = ""; };
  for (const x of arg) { if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--; if (!t && (x === ">" || x === "+" || x === "~" || x === " ")) { zu(); k = x; } else c += x; }
  zu(); return aus;
}
/** Tous les éléments E de la page pour lesquels `E:has(arg)` est vrai : on part de ce qui est dedans et on remonte. */
export function traeger(doc, arg, rahmen) {
  const l = schritte(arg); let menge = new Set(doc.querySelectorAll(arg.replace(/^[>+~]/, "")));
  for (let i = l.length - 1; i >= 0; i--) {
    const neu = new Set(), passt = i ? l[i - 1][1] : rahmen, dazu = (e) => { if (e && (!passt || e.matches(passt))) neu.add(e); };
    if (l[i][0] === ">") { const eltern = new Set(); for (const e of menge) eltern.add(e.parentElement); eltern.forEach(dazu); }
    else if (l[i][0] === "+") for (const e of menge) dazu(e.previousElementSibling);
    else { const nach = l[i][0] === "~" ? "previousElementSibling" : "parentElement", schon = new Set(); for (const e of menge) for (let v = e[nach]; v && !schon.has(v); v = v[nach]) { schon.add(v); dazu(v); } }
    menge = neu;
  }
  return menge;
}

/** Tout ce que les questions nomment : une classe, un id, un attribut, une balise en bout de chemin. Un changement qui n'y touche pas ne coûte qu'une comparaison. */
export function gemeint(marken) {
  const klassen = new Map(), rest = new Map(), dazu = (m, k, i) => { const s = m.get(k); if (s) s.add(i); else m.set(k, new Set([i])); };
  marken.forEach(([, r, a], i) => {
    const ohne = (a + " " + r).replace(/\[([\w-]+)[^\]]*\]/g, (_, n) => { if (n !== "style") dazu(rest, `[${n}]`, i); return ""; });
    for (const m of ohne.matchAll(/([.#])([\w-]+)/g)) if (m[1] === ".") dazu(klassen, m[2], i); else dazu(rest, "#" + m[2], i);
    if (/:is\(input,select,textarea\)$/.test(a)) for (const t of ["input", "select", "textarea"]) dazu(rest, t, i);
  });
  return { klassen, rest, sel: [...[...klassen.keys()].map((k) => "." + k), ...rest.keys()].join(",") };
}
/** Les questions que la seule place d’un voisin sans nom peut changer (`:only-child`) : reposées à chaque fois que quelque chose de nommé bouge. Les voisins `+` et `~` passent par le bloc qui les tient. */
const weit = (a) => /:(?:empty|first-child|last-child|only-child)/.test(a);

export function hatMarkenStarten(doc = document, marken = [BOOT, ...HAT_MARKEN]) {
  if (!doc || !doc.documentElement || typeof MutationObserver === "undefined") return () => {};
  const { klassen, rest, sel } = gemeint(marken), alle = marken.map((_, i) => i), weite = alle.filter((i) => weit(marken[i][2])), traegt = marken.map(() => new Set());
  const rang = [], vorher = [];   // `tr:nth-child(5)` : [i, 5, "tr", "tr:nth-child(5)"] · `~.drow` : [i, ".drow"]
  marken.forEach(([, r, a], i) => { const n = /(?:^|[\s>])([\w.-]*):nth-child\((\d+)\)$/.exec(a); if (n) rang.push([i, +n[2], n[1], n[0].trim().replace(/^>/, "")]); if (r[0] === "*" && a[0] === "~") vorher.push([i, schritte(a).at(-1)[1]]); });
  const stellen = (e, name, an) => { if (e.hasAttribute(name) !== an) { if (an) e.setAttribute(name, ""); else e.removeAttribute(name); } };
  const rahmenAlle = (r) => r === "html" ? [doc.documentElement] : r === "body" ? (doc.body ? [doc.body] : []) : doc.getElementsByClassName(r.slice(1)), fragen = marken.map(([, r, a]) => r[0] === "*" ? "" : frage(a));
  const pruefen = (l) => {
    for (const i of l) {
      const [name, r, a] = marken[i];
      if (r[0] !== "*") { for (const k of r.split(",")) for (const e of rahmenAlle(k)) stellen(e, name, !!e.querySelector(fragen[i])); continue; }
      const neu = traeger(doc, a, r.slice(1)); for (const e of traegt[i]) if (!neu.has(e)) stellen(e, name, false); for (const e of neu) stellen(e, name, true); traegt[i] = neu;
    }
  };
  /** Ce que cet élément porte de nommé. */
  const merken = (e, l, klasse = e.getAttribute("class")) => { if (klasse) for (const k of klasse.split(/\s+/)) klassen.get(k)?.forEach((i) => l.add(i)); };
  const merkenGanz = (e, l) => { merken(e, l); const d = (k) => rest.get(k)?.forEach((i) => l.add(i)); d(e.localName); if (e.id) d("#" + e.id); for (const x of e.attributes) d(`[${x.name}]`); };
  const betroffen = (liste) => {
    const l = new Set(), orte = new Map();
    for (const m of liste) {
      if (m.type === "childList") {
        orte.set(m.target, (orte.get(m.target) || 0) + m.removedNodes.length);
        for (const n of [m.addedNodes, m.removedNodes]) for (const e of n) { if (e.nodeType !== 1) continue; if (e.matches(sel)) merkenGanz(e, l); if (e.firstElementChild) { const f = e.querySelectorAll(sel); if (f.length > 400) return alle; for (const x of f) merkenGanz(x, l); }
          for (const [i, , , q] of rang) if (!l.has(i) && (e.matches(q) || e.querySelector(q))) l.add(i); }   // un tableau arrivé d'un bloc, avec ses lignes
      } else if (m.attributeName === "class") { if (m.oldValue !== m.target.getAttribute("class")) { merken(m.target, l); merken(m.target, l, m.oldValue); } }
      else if (m.attributeName === "id") { rest.get("#" + m.oldValue)?.forEach((i) => l.add(i)); rest.get("#" + m.target.id)?.forEach((i) => l.add(i)); }
      else if (m.attributeName === "style") { if (m.target.matches(sel)) merkenGanz(m.target, l); }
      else rest.get(`[${m.attributeName}]`)?.forEach((i) => l.add(i));
    }
    for (const [o, weg] of orte) {
      if (o.nodeType !== 1) continue; if (o.matches(sel)) merkenGanz(o, l); const n = o.childElementCount + weg;
      for (const [i, z, t] of rang) if (n >= z && !l.has(i) && (!t || t[0] === "." || !o.firstElementChild || o.firstElementChild.localName === t || o.lastElementChild.localName === t)) l.add(i);
      for (const [i, s] of vorher) if (!l.has(i)) for (let e = o.lastElementChild; e; e = e.previousElementSibling) if (e.matches(s)) { l.add(i); break; }
    }
    if (l.size) for (const i of weite) l.add(i); return l;
  };
  const w = new MutationObserver((l) => pruefen(betroffen(l)));
  w.observe(doc, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: gelesen(marken) }); pruefen(alle);
  return () => w.disconnect();
}
if (typeof document !== "undefined" && import.meta.env && import.meta.env.VITE_PERF_HAT_MARKEN_1226 === "an") hatMarkenStarten();
