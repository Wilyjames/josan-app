// Z2 26.12.2026 (Chef : « Wily et son moteur doivent être optimisés ») — EIN SATZ, EIN LAUF.
// Bis zur Antwort lesen viele Leser denselben Satz mit denselben Angaben. Während EINES Laufs wird nichts zweimal gerechnet : dieselbe Lesung gibt dasselbe Ergebnis zurück.
// Der Speicher lebt nur, solange `lauf` läuft (ohne Warten, ohne Uhr). Danach ist er weg : neue Daten, ein anderer Schalter, ein anderer Satz werden immer frisch gelesen. Außerhalb eines Laufs rechnet jeder Leser wie bisher.
let R = null; const NR = new WeakMap(); let zahl = 0;
export const nr = (o) => { let n = NR.get(o); if (!n) { n = ++zahl; NR.set(o, n); } return n; };
const einfach = (o) => { const p = Object.getPrototypeOf(o); return p === Object.prototype || p === null; };
/** Der Schlüssel einer Angabe : ein Wert als Wert, ein Gegenstand als er selbst. Ein loses Bündel (`{ welt, kontext, jetzt }`) wird Feld für Feld gelesen : es entsteht bei jedem Aufruf neu. */
const marke = (v, tief) => v === null ? "0" : v === undefined ? "u" : typeof v === "string" ? `"${v}` : typeof v === "object" ? (v instanceof Date ? `d${Math.floor(v.getTime() / 60000)}` : typeof v[0] === "string" && Array.isArray(v) && v.length < 1000 ? `[${v.join("\u0003")}]` : tief && einfach(v) ? `{${Object.keys(v).map((k) => `${k}:${marke(v[k], false)}`).join("\u0002")}}` : `#${nr(v)}`) : typeof v === "function" ? `#${nr(v)}` : `${typeof v}${v}`;
export function lauf(f) { if (R) return f(); R = new Map(); try { return f(); } finally { R = null; } }
/** `f()`, einmal je Lauf und Angaben. Bricht `f`, bricht es wie bisher, und nichts wird gemerkt. `buendel` : die letzte Angabe ist ein loses Bündel. */
export function merk(name, angaben, f, buendel = false) {
  if (!R) return f(); let m = R.get(name); if (!m) R.set(name, m = new Map());
  const k = angaben.map((v, i) => marke(v, buendel && i === angaben.length - 1)).join("\u0001"); if (m.has(k)) return m.get(k);
  const e = f(); m.set(k, e); return e;
}
/** Eine reine Umformung eines kurzen Wortes (putzen, klein schreiben) : dieselben Namen des Hauses kommen je Satz hunderte Male vorbei. Der Speicher bleibt klein, denn er leert sich, wenn er voll ist. */
export const wort = (f) => { const m = new Map(); return (v) => { if (typeof v !== "string" || v.length > 60) return f(v); let e = m.get(v); if (e === undefined) { e = f(v); if (m.size >= 5000) m.clear(); m.set(v, e); } return e; }; };
