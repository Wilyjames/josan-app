// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — ein kleiner Baum für die Bänke.
//  Das Haus hat weder jsdom noch einen Test-Renderer ; `renderToStaticMarkup`
//  kennt weder Klick noch zweiten Durchgang. Hier : die Funktions-Komponenten
//  werden als Funktionen gerufen, `useState`/`useRef` leben in Zellen, die
//  ZWISCHEN den Durchgängen bleiben (Reihenfolge der Aufrufe = Identität, wie
//  bei React), `useEffect` läuft nicht. Genug, um zu tippen und neu zu malen.
//  Die Bank stellt `react` selbst um (vi.mock, `reactErsatz`).
// ============================================================
export const zellen = { werte: [], i: 0 };
export function reactErsatz(R) {
  const useState = (init) => {
    const k = zellen.i++;
    if (!(k in zellen.werte)) zellen.werte[k] = typeof init === "function" ? init() : init;
    return [zellen.werte[k], (v) => { zellen.werte[k] = typeof v === "function" ? v(zellen.werte[k]) : v; }];
  };
  const useRef = (init) => { const k = zellen.i++; if (!(k in zellen.werte)) zellen.werte[k] = { current: init }; return zellen.werte[k]; };
  const ersatz = { useState, useRef, useEffect: () => {}, useContext: (c) => (c && c._currentValue !== undefined ? c._currentValue : null),
    useMemo: (f) => f(), useCallback: (f) => f };
  return { ...R, ...ersatz, default: { ...R.default, ...ersatz } };
}
export function zellenLeeren() { zellen.werte = []; zellen.i = 0; }

/** Ein Durchgang : der Elementbaum, alle Funktions-Komponenten aufgelöst. */
export function malen(el) {
  zellen.i = 0;
  const geh = (e) => {
    if (e == null || typeof e === "boolean") return null;
    if (typeof e !== "object") return String(e);
    if (Array.isArray(e)) return e.map(geh);
    if (typeof e.type === "function") return geh(e.type(e.props || {}));
    if (e.type && typeof e.type === "object" && e.type._context) return geh(e.props && e.props.children);   // Provider
    return { type: e.type, props: e.props || {}, kinder: geh(e.props && e.props.children) };
  };
  return geh(el);
}
/** Malen, bis ein setState im Durchgang nichts mehr ändert (höchstens fünf). */
export function stabilMalen(el) {
  let b = null, vorher = null;
  for (let n = 0; n < 5; n++) { b = malen(el); const jetzt = JSON.stringify(zellen.werte, (k, v) => (v instanceof Set ? [...v] : v)); if (jetzt === vorher) break; vorher = jetzt; }
  return b;
}
export function alle(b, pred, aus = []) {
  if (b == null || typeof b === "string") return aus;
  if (Array.isArray(b)) { for (const x of b) alle(x, pred, aus); return aus; }
  if (pred(b)) aus.push(b);
  alle(b.kinder, pred, aus);
  return aus;
}
export function text(b) {
  if (b == null) return "";
  if (typeof b === "string") return b;
  if (Array.isArray(b)) return b.map(text).join("");
  return text(b.kinder);
}
export const klick = { stopPropagation() {}, preventDefault() {} };
