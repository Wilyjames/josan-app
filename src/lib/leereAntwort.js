// 24.12.2026 · MA-1 — welche Schlüssel der Server zuletzt OHNE Inhalt beantwortet hat (es gibt sie nicht, oder dieses Konto darf sie nicht lesen :
// die Antwort ist dieselbe). Geschrieben nur von lib/storage.js, gelesen von lib/leseAbgelehnt.js, das den Unterschied erfragt. Blatt, ohne Import.
const LEER = new Set(), HOERER = new Set(), DARF = new Map();   // DARF : key → wann der Server « darf lesen » gesagt hat
const grund = (k) => String(k || "").replace(/^demo:/, "");
const melden = () => { for (const f of [...HOERER]) { try { f(); } catch { /* ein Hörer bricht nichts */ } } };
export function leerMelden(key) { const k = grund(key); if (k && !LEER.has(k)) { LEER.add(k); melden(); } }
export function leerWeg(key) { if (LEER.delete(grund(key))) melden(); }
export const serverLeer = (key) => LEER.has(grund(key));
export function aufServerLeer(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** Ein « ja » gilt 10 Minuten, je Konto (ein Kontowechsel vergisst alles). Ein « nein » wird nie gemerkt : das Recht kann gleich kommen. */
export const DARF_MS = 600000;
export const darfGemerkt = (key) => { const t = Date.now() - (DARF.get(grund(key)) || 0); return t >= 0 && t < DARF_MS; };
export const darfMerken = (key) => { DARF.set(grund(key), Date.now()); };
export function leerVergessen() { DARF.clear(); if (LEER.size) { LEER.clear(); melden(); } }
