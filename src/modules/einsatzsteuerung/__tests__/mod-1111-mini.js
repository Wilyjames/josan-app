// 11.11.2026 · audit einsatzsteuerung — MINI-RENDU SANS DOM pour les bancs mod-1111-*.test.jsx :
// le dépôt n a ni jsdom ni testing-library. Les hooks de React sont remplacés par un magasin par
// instance (chemin), l arbre est parcouru, un clic est l appel de `props.onClick`.
export const welt = { speicher: new Map(), pfad: "", i: 0, effekte: [], schmutzig: false };
export function reactMock(vrai) {
  const zelle = (init) => {
    const k = welt.pfad + "#" + (welt.i++);
    if (!welt.speicher.has(k)) welt.speicher.set(k, init());
    return k;
  };
  const useState = (anfang) => {
    const k = zelle(() => ({ v: typeof anfang === "function" ? anfang() : anfang }));
    const z = welt.speicher.get(k);
    if (!z.set) z.set = (n) => { z.v = typeof n === "function" ? n(z.v) : n; welt.schmutzig = true; };
    return [z.v, z.set];
  };
  const useRef = (a) => welt.speicher.get(zelle(() => ({ current: a })));
  const depsGleich = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  const useMemo = (fn, deps) => {
    const z = welt.speicher.get(zelle(() => ({ deps: null, v: undefined })));
    if (!depsGleich(z.deps, deps)) { z.v = fn(); z.deps = deps || null; }
    return z.v;
  };
  const useEffect = (fn, deps) => {
    const z = welt.speicher.get(zelle(() => ({ deps: null, auf: null, nie: true })));
    if (z.nie || !deps || !depsGleich(z.deps, deps)) { z.nie = false; z.deps = deps || null; welt.effekte.push(() => { if (z.auf) z.auf(); z.auf = fn() || null; }); }
  };
  const api = { ...vrai, useState, useRef, useMemo, useEffect, useLayoutEffect: useEffect,
    useCallback: (fn, deps) => useMemo(() => fn, deps),   // eslint-disable-line react-hooks/exhaustive-deps -- faux React du banc : ce useMemo est celui d'en haut, il reçoit la liste telle quelle
    useId: () => "id" + zelle(() => ({})),
    useSyncExternalStore: (_s, get) => get(), useReducer: undefined };
  return { ...api, default: { ...(vrai.default || vrai), ...api } };
}
const FRAG = Symbol.for("react.fragment");
function lauf(el, pfad, aus) {
  if (el == null || el === false || el === true) return;
  if (typeof el === "string" || typeof el === "number") { aus.push({ text: String(el) }); return; }
  if (Array.isArray(el)) { el.forEach((c, i) => lauf(c, pfad + "/" + ((c && c.key) != null ? "k" + c.key : i), aus)); return; }
  const t = el.type;
  if (typeof t === "function") {
    const p = pfad + "/" + (t.name || "C");
    welt.pfad = p; welt.i = 0;
    const r = t(el.props);
    lauf(r, p, aus); return;
  }
  if (t === FRAG || typeof t === "symbol") { lauf(el.props.children, pfad + "/f", aus); return; }
  if (t && typeof t === "object" && t.type) { lauf({ ...el, type: t.type }, pfad, aus); return; }
  if (typeof t === "string") {
    const knoten = { tag: t, props: el.props, kinder: [] };
    aus.push(knoten);
    lauf(el.props.children, pfad + "/" + t, knoten.kinder);
    aus.push(...knoten.kinder.filter((k) => k.tag));
  }
}
export function zeichnen(el) {
  let aus = [];
  for (let n = 0; n < 20; n++) {
    aus = []; welt.schmutzig = false; welt.effekte = [];
    lauf(el, "", aus);
    const eff = welt.effekte; welt.effekte = [];
    eff.forEach((f) => f());
    if (!welt.schmutzig) break;
  }
  const text = (k) => (k.text != null ? k.text : (k.kinder || []).map(text).join(""));
  const alle = aus.filter((k) => k.tag);
  return { alle, text: (k) => text(k),
    anker: (a) => alle.filter((k) => k.props["data-anker"] === a),
    finde: (f) => alle.filter(f), allesText: () => aus.map(text).join(" ") };
}
export function zuruecksetzen() { welt.speicher.clear(); welt.pfad = ""; welt.i = 0; }
/** Démontage : les nettoyages d effets tournent, puis le magasin se vide. */
export function abbauen() { for (const z of welt.speicher.values()) if (z && typeof z.auf === "function") { try { z.auf(); } catch { /* démontage */ } } zuruecksetzen(); }
export const ruhe = async (n = 5) => { for (let i = 0; i < n; i++) await Promise.resolve(); await new Promise((r) => setTimeout(r, 0)); };
