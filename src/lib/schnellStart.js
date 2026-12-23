// MA-3 · 23.12.2026 — ein Tipp in « Schnell melden » (Team) startet die Meldung auf einem anderen Schirm : einmal, gleich danach.
let wunsch = null;
export const SCHNELL_MS = 20000;   // danach gilt der Tipp nicht mehr (Schirm verlassen, Daten nie gekommen)
export function schnellStartSetzen(art, jetzt = Date.now()) { wunsch = art ? { art, ts: jetzt } : null; }
export const schnellStartWartet = (art, jetzt = Date.now()) => !!wunsch && wunsch.art === art && jetzt - wunsch.ts < SCHNELL_MS;
/** Rend true UNE fois. */
export function schnellStartNehmen(art, jetzt = Date.now()) { const da = schnellStartWartet(art, jetzt); if (da) wunsch = null; return da; }
