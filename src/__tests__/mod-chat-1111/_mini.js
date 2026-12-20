// ============================================================
//  11.11.2026 · audit du domaine chat — un rendu MINIMAL sans DOM.
//  La maison n'a ni jsdom ni testing-library : les bancs d'écran appellent le
//  composant comme une fonction, avec des hooks React remplacés par un petit
//  magasin d'état (même idée que EXT-04 · CH1, avec l'état en plus). Un geste
//  = on appelle le `onClick` trouvé dans l'arbre, puis on rend de nouveau.
//  Les effets ne tournent pas : seuls les GESTES sont joués.
// ============================================================
import { vi } from "vitest";

export function miniReact() {
  const lager = { st: [], ref: [], memo: [], i: 0, r: 0, m: 0 };
  const gleich = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const hooks = {
    useState: (init) => {
      const i = lager.i++;
      if (!(i in lager.st)) lager.st[i] = typeof init === "function" ? init() : init;
      return [lager.st[i], (v) => { lager.st[i] = typeof v === "function" ? v(lager.st[i]) : v; }];
    },
    useRef: (init) => { const i = lager.r++; if (!(i in lager.ref)) lager.ref[i] = { current: init }; return lager.ref[i]; },
    useMemo: (f, deps) => { const i = lager.m++; const alt = lager.memo[i]; if (alt && gleich(alt.deps, deps)) return alt.wert; const wert = f(); lager.memo[i] = { deps, wert }; return wert; },
    useCallback: (f) => f,
    useEffect: () => {},
    useSyncExternalStore: (abo, lesen) => lesen(),   // K-PREEX-5 (20.12) : useLeseFehler (lib/leseFehlerHook.js) — l'état du magasin, lu une fois par rendu
  };
  const start = () => { lager.i = 0; lager.r = 0; lager.m = 0; };
  return { hooks, start, lager };
}

/** Remplace les hooks de `react` (à appeler AVANT l'import dynamique du composant). */
export function reactErsetzen(mini) {
  vi.doMock("react", async (orig) => ({ ...(await orig()), ...mini.hooks }));
}

/** Tous les éléments de l'arbre rendu (les composants enfants ne sont pas déroulés). */
export function alleKnoten(el, aus = []) {
  if (el == null || typeof el === "boolean") return aus;
  if (Array.isArray(el)) { for (const x of el) alleKnoten(x, aus); return aus; }
  if (typeof el !== "object") { aus.push(el); return aus; }
  aus.push(el);
  if (el.props) alleKnoten(el.props.children, aus);
  return aus;
}
export const mitAnker = (baum, anker) => alleKnoten(baum).find((k) => k && k.props && k.props["data-anker"] === anker) || null;
export const textVon = (baum) => alleKnoten(baum).filter((k) => typeof k === "string" || typeof k === "number").join(" ");
