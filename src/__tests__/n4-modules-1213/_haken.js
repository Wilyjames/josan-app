// N4 (13.12) — un mini-moteur de hooks pour les bancs node (pas de jsdom dans le dépôt).
// `vi.mock("react", () => hakenReact())` puis `const h = haken(() => useX(...))` ;
// `h.wert` = dernier rendu, `await h.ruhe()` laisse partir les promesses et rend à nouveau.
let aktuell = null;
export function hakenReact(orig = {}) {
  const useState = (init) => {
    const z = aktuell, i = z.i++;
    if (!(i in z.st)) z.st[i] = typeof init === "function" ? init() : init;
    return [z.st[i], (v) => { z.st[i] = typeof v === "function" ? v(z.st[i]) : v; }];
  };
  const useEffect = (fn, deps) => {
    const z = aktuell, i = z.i++;
    const alt = z.st[i];
    const neu = !alt || !deps || deps.length !== alt.length || deps.some((d, k) => !Object.is(d, alt[k]));
    if (neu) { z.st[i] = deps || []; z.fx.push(fn); }
  };
  const useSyncExternalStore = (_an, lesen) => lesen();   // 24.12. : le veilleur Unterkunft lit aussi une mémoire (panne ou pas)
  const useRef = (v) => { const [r] = useState(() => ({ current: v })); return r; };
  return { ...orig, default: { ...(orig.default || {}), useState, useEffect, useRef, useSyncExternalStore, useCallback: (f) => f, useMemo: (f) => f() },
    useState, useEffect, useLayoutEffect: useEffect, useRef, useSyncExternalStore, useCallback: (f) => f, useMemo: (f) => f() };
}
export function haken(fn) {
  const z = { st: {}, i: 0, fx: [] };
  const h = {
    wert: undefined,
    render() { aktuell = z; z.i = 0; z.fx = []; h.wert = fn(); aktuell = null; for (const f of z.fx) f(); return h.wert; },
    async ruhe() { for (let k = 0; k < 5; k++) await new Promise((r) => setTimeout(r, 0)); return h.render(); },
  };
  h.render();
  return h;
}
