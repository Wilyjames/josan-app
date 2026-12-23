// ============================================================
//  23.12.2026 — « NICHT GELESEN » IST NICHT « AUS » : hat der Server die Karte der Schalter (app_config) je beantwortet ?
//  Der Fall : app_config antwortet beim Öffnen mit 503. Die Karte ist leer, jeder Schalter gilt als AUS, auch die, die etwas ZURÜCKHALTEN
//  (« der Server läutet », « nur beim Bearbeiten ») : die Wächter im Browser läuteten 13 falsche Glocken, eine davon bei einem Mitarbeiter.
//  Wer von selbst etwas schreibt, wartet deshalb auf die erste ANTWORT. Geantwortet ohne Zeile read_from ist auch gelesen : dann ist alles AUS.
//  Einmal gelesen bleibt gelesen (eine gefallene Nachlesung behält die alte Karte, data/backendFlag.js). Demo, Bänke, Server : nie eine Lesung, nie gewartet.
//  Eine Geste eines Menschen fragt hier nie nach. Rein, damit kein Import-Kreis entsteht : backendFlag.js setzt den Stand.
// ============================================================
import { useSyncExternalStore } from "react";
import { readFromKarte } from "./schalterKarte.js";

let gefragt = false, gelesen = false;
const hoerer = new Set();
const melden = () => { for (const f of [...hoerer]) try { f(); } catch { /* ein Hörer bricht nichts */ } };

export function karteGefragt() { gefragt = true; }
export function karteBeantwortet() { if (gelesen) return; gelesen = true; melden(); }
/** Gefragt, und noch nie eine Antwort. Stößt die erste Lesung an wie jeder Leser eines Schalters. */
export function karteFehlt() { if (gelesen) return false; readFromKarte(); return gefragt && !gelesen; }
export function aufKarte(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
const da = () => !karteFehlt();
/** Für einen Wächter in einem Schirm : false, solange die Karte fehlt ; wird von selbst true. */
export function useKarteGelesen() { return useSyncExternalStore(aufKarte, da, da); }
/** Die Wächter entstehen erst mit der Karte und rechnen dann ALLES mit den richtigen Schaltern. `children` ist eine Funktion :
 *  auch was der Aufrufer aus Schaltern ableitet (`aktiv={…}`), wird erst dann gerechnet. */
export function NurMitKarte({ children }) { return useKarteGelesen() ? children() : null; }
/** Nur für Bänke. */
export function _karteVergessen() { gefragt = false; gelesen = false; }
