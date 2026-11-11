// ============================================================
//  11.11.2026 · REVUE PROJEKTE — rendu SUPERFICIEL d'un composant (le dépôt
//  n'a ni DOM ni @testing-library) : un dispatcher de hooks minimal, l'arbre
//  rendu, et les VRAIS gestionnaires (onClick) qu'on appelle. Même méthode
//  que src/modules/ln/__tests__/coquille-app-lnview.test.jsx.
// ============================================================
import React from "react";

//  `zustand` : { <rang du useState>: valeur } — un état de départ choisi
//  (p. ex. un panneau ouvert) ; `kontexte` : Map(contexte → valeur).
export function flach(Comp, props, { zustand = {}, kontexte = new Map() } = {}) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const alt = I.H;
  const init = (v) => (typeof v === "function" ? v() : v);
  let rang = 0;
  I.H = {
    useState: (v) => { const i = rang++; return [i in zustand ? zustand[i] : init(v), () => {}]; },
    useReducer: (r, a, i) => [i ? i(a) : a, () => {}],
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
    useEffect: () => {}, useLayoutEffect: () => {}, useInsertionEffect: () => {},
    useContext: (c) => (kontexte.has(c) ? kontexte.get(c) : c._currentValue), useId: () => ":r0:", useDebugValue: () => {},
    useSyncExternalStore: (s, g) => g(), useTransition: () => [false, (f) => f()], useDeferredValue: (v) => v,
  };
  try { return Comp(props); } finally { I.H = alt; }
}
const kinder = (n) => (n && n.props ? React.Children.toArray(n.props.children) : []);
export function alle(n, test, out = []) {
  if (Array.isArray(n)) { n.forEach((x) => alle(x, test, out)); return out; }
  if (!n || typeof n !== "object" || !n.props) return out;
  if (test(n)) out.push(n);
  kinder(n).forEach((x) => alle(x, test, out));
  for (const v of Object.values(n.props)) if (v && typeof v === "object" && v.props && v !== n.props.children) alle(v, test, out);
  return out;
}
