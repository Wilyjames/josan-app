// REVUE anforderungen 11.11 — un tout petit moteur de hooks pour les bancs de COMPORTEMENT (le dépôt n'a ni
// jsdom ni @testing-library) : il appelle les composants comme des fonctions, garde l'état par chemin, joue les
// effets, et rend un arbre où l'on trouve un bouton par attribut et où l'on appelle son onClick — comme un tap.
// S'emploie avec `vi.mock("react", () => miniReact(importOriginal))` (voir les bancs rev-*.test.jsx).
const etat = { inst: new Map(), aktuell: null, i: 0, effekte: [] };

function slot(init) {
  const s = etat.aktuell;
  if (s.slots.length <= etat.i) s.slots.push(typeof init === "function" ? init() : init);
  return etat.i++;
}
const gleich = (a, b) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));

export function miniReact(R) {
  const useState = (init) => {
    const s = etat.aktuell; const k = slot(init);
    return [s.slots[k], (v) => { s.slots[k] = typeof v === "function" ? v(s.slots[k]) : v; }];
  };
  const useRef = (init) => { const s = etat.aktuell; const k = slot(() => ({ current: init })); return s.slots[k]; };
  const merken = (fn, deps) => {   // pas « useMemo » : ce n'est pas un hook React, la règle d'eslint ne s'y applique pas
    const s = etat.aktuell; const k = slot(() => ({ deps: null, v: undefined }));
    if (!gleich(s.slots[k].deps, deps)) s.slots[k] = { deps, v: fn() };
    return s.slots[k].v;
  };
  const useMemo = merken;
  const useCallback = (fn, deps) => merken(() => fn, deps);
  const useEffect = (fn, deps) => {
    const s = etat.aktuell; const k = slot(() => ({ deps: null, aufraeumen: null }));
    if (!gleich(s.slots[k].deps, deps)) {
      const z = s.slots[k]; z.deps = deps;
      etat.effekte.push(() => { if (typeof z.aufraeumen === "function") z.aufraeumen(); z.aufraeumen = fn(); });
    }
  };
  const hooks = { useState, useRef, useMemo, useCallback, useEffect, useLayoutEffect: useEffect, useId: () => "id", useContext: (c) => c._currentValue, useSyncExternalStore: (_abo, lies) => lies() };
  return { ...R, ...hooks, default: { ...R.default, ...hooks } };
}

function aufloesen(el, pfad, R) {
  if (Array.isArray(el)) return el.map((x, k) => aufloesen(x, pfad + "." + (x && x.key != null ? "k" + x.key : k), R));
  if (!el || typeof el !== "object" || !el.type) return el;
  if (typeof el.type === "function") {
    const id = pfad + ":" + (el.type.name || "f");
    if (!etat.inst.has(id)) etat.inst.set(id, { slots: [] });
    const vorher = [etat.aktuell, etat.i];
    etat.aktuell = etat.inst.get(id); etat.i = 0;
    const raus = el.type(el.props);
    [etat.aktuell, etat.i] = vorher;
    return aufloesen(raus, id, R);
  }
  const kinder = el.props && el.props.children;
  return { type: el.type, props: el.props || {}, kinder: kinder === undefined ? [] : [].concat(aufloesen(kinder, pfad + "/" + String(el.type.toString()), R)) };
}

/** Rend l'élément, joue les effets, laisse les promesses se résoudre, rend de nouveau (n tours). */
export async function rendern(element, R, tours = 4) {
  let baum = null;
  for (let t = 0; t < tours; t++) {
    baum = aufloesen(element, "w", R);
    const e = etat.effekte.splice(0); e.forEach((f) => f());
    for (let k = 0; k < 10; k++) await Promise.resolve();
  }
  return baum;
}
export function zuruecksetzen() { etat.inst.clear(); etat.effekte.length = 0; }

/** Tous les nœuds hôtes qui portent l'attribut donné (valeur exacte ou test). */
export function finden(baum, attr, wert) {
  const raus = [];
  const geh = (n) => {
    if (Array.isArray(n)) return n.forEach(geh);
    if (!n || typeof n !== "object") return;
    const v = n.props && n.props[attr];
    if (v !== undefined && (wert === undefined || (typeof wert === "function" ? wert(v) : v === wert))) raus.push(n);
    (n.kinder || []).forEach(geh);
  };
  geh(baum);
  return raus;
}
export function text(n) {
  if (Array.isArray(n)) return n.map(text).join("");
  if (n == null || n === false || n === true) return "";
  if (typeof n !== "object") return String(n);
  return (n.kinder || []).map(text).join("");
}
