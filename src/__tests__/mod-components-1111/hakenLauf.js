// ============================================================
//  MOD-COMPONENTS (11.11.2026) — EIN KLEINER HAKEN-LAUF FÜR DIE BÄNKE.
//  Das Haus hat kein DOM in vitest : die Bänke rufen ein Bauteil als Funktion
//  (Muster : k1sig/pad-abbruch.test.jsx). Dieser Lauf hält dazu den Zustand
//  ZWISCHEN zwei Aufrufen — useState, useRef, useEffect (mit Abhängigkeiten
//  und Aufräumen), useMemo, useCallback, useId — damit eine Bank ein zweites
//  Rendern, ein geändertes Prop oder das Aushängen wirklich spielen kann.
//  Nur für Bauteile OHNE Kind-Bauteile mit eigenem Zustand.
// ============================================================
export function hakenLauf() {
  const zellen = [];
  let i = 0, wartend = [], neuNoetig = false;
  const gleich = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const zelle = (start) => { if (i >= zellen.length) zellen.push(start()); return zellen[i++]; };
  const haken = {
    useState(v) {
      const z = zelle(() => ({ wert: typeof v === "function" ? v() : v }));
      const setzen = (x) => { const n = typeof x === "function" ? x(z.wert) : x; if (!Object.is(n, z.wert)) { z.wert = n; neuNoetig = true; } };
      return [z.wert, setzen];
    },
    useRef(v) { return zelle(() => ({ current: v })); },
    useId() { return zelle(() => ({ id: "id" + zellen.length })).id; },
    useMemo(f, deps) { const z = zelle(() => ({ deps: null, wert: undefined })); if (!gleich(z.deps, deps)) { z.wert = f(); z.deps = deps; } return z.wert; },
    useCallback(f, deps) { return haken.useMemo(() => f, deps); },
    useEffect(f, deps) {
      const z = zelle(() => ({ deps: null, weg: null, nie: true }));
      if (z.nie || deps === undefined || !gleich(z.deps, deps)) wartend.push(() => { if (typeof z.weg === "function") z.weg(); z.weg = f(); z.deps = deps; z.nie = false; });
    },
  };
  /** Ein Rendern (und so viele weitere, wie ein setState im Rendern oder im Effekt verlangt). */
  function rendern(Bauteil, props) {
    let baum;
    for (let runde = 0; runde < 25; runde++) {
      i = 0; wartend = []; neuNoetig = false;
      baum = Bauteil(props);
      const jetzt = wartend; wartend = [];
      for (const e of jetzt) e();
      if (!neuNoetig) return baum;
    }
    throw new Error("hakenLauf : das Bauteil kommt nicht zur Ruhe");
  }
  function aushaengen() { for (const z of zellen) if (z && typeof z.weg === "function") { z.weg(); z.weg = null; } }
  return { haken, rendern, aushaengen, neuNoetig: () => neuNoetig };
}

/** Das erste Element im Baum, das `passt(el)` erfüllt (Funktions-Kinder werden nicht entfaltet). */
export function finde(el, passt) {
  if (el == null || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const c of el) { const r = finde(c, passt); if (r) return r; } return null; }
  if (passt(el)) return el;
  return finde(el.props && el.props.children, passt);
}
export function alle(el, passt, aus = []) {
  if (el == null || typeof el !== "object") return aus;
  if (Array.isArray(el)) { for (const c of el) alle(c, passt, aus); return aus; }
  if (passt(el)) aus.push(el);
  return alle(el.props && el.props.children, passt, aus);
}
