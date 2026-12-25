// WILY ANTWORTET IN DER STADT · DIE BRÜCKE (S2, 25.12.2026, clé zwilling:wily_antwortet_1225, livrée AUS). Zwischen dem Rahmen der Stadt (anschluss.js) und dem echten Assistenten, den App.jsx dahinter hält (WilyStadt.jsx).
import { schalterAn } from "../../../lib/schalterKarte.js";
export const WILY_STADT_SCHALTER = "zwilling:wily_antwortet_1225";
export function wilyStadtAn(an = schalterAn) { try { return an(WILY_STADT_SCHALTER) === true; } catch { return false; } }
let wily = null; const wartet = new Set();
/** WilyStadt.jsx meldet sich hier an : { fragen(text), wurzel() }. */
export function wilyAnmelden(w) { wily = w; if (w) for (const f of [...wartet]) f(w); return () => { if (wily === w) wily = null; }; }
/** Der Assistent, sobald er da ist ; null nach `ms`. */
export const wilyHolen = (ms = 4000) => (wily ? Promise.resolve(wily) : new Promise((ok) => { const f = (w) => { wartet.delete(f); clearTimeout(t); ok(w); }, t = setTimeout(() => { wartet.delete(f); ok(null); }, ms); wartet.add(f); }));
export const wilyJetzt = () => wily;
