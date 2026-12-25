// DER ZWILLING LÖST · ALLE TÜREN IN EINEM STÜCK (JUMEAU-1, 25.12.2026) — wird erst beim ersten Druck geladen (ausfuehren.js). Eine Datei je Fenster wäre ein Stück je Fenster : assets/ hat eine Grenze (public/sw.js, MAX_ASSETS).
// Wie bisher : wer u-<bereich>-tueren.js schreibt, trägt nichts ein.
let DATEIEN = {}; try { DATEIEN = import.meta.glob("./u-*-tueren.js", { eager: true }); } catch { /* sans Vite : tuerenSetzen */ }
export const ALLE_TUEREN = Object.assign({}, ...Object.values(DATEIEN).map((m) => (m && m.TUEREN) || {}));
