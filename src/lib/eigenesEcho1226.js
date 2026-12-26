// ============================================================
//  A6 · 26.12.2026 (Auftrag COORD) — DIE EIGENE SCHREIBUNG KLINGELT AUCH OHNE DEN SERVER. Schlüssel echtzeit:eigenes_echo_1226 (AUS : wie gestern).
//  Bis heute erfuhr die App von ihrer eigenen Schreibung nur durch das Signal des Servers (app_state_signal). Blieb es aus, stand Erledigtes weiter in der Liste
//  (zwei freigegebene Tankanfragen, am Banc nach 80 s noch da). Jetzt : kommt für diesen Schlüssel ECHO_MS lang nichts, gibt sich die App dasselbe Signal selbst.
//  Kommt es, geschieht nichts : keine Lesung mehr als heute. Ohne Netz wartet es, bis das Netz zurück ist. Es trägt nur den Schlüssel, nie einen Wert.
// ============================================================
import { aufSchreiben } from "./storage.js";
import { schalterAn } from "./schalterKarte.js";

export const ECHO_SCHALTER = "echtzeit:eigenes_echo_1226", ECHO_MS = 2500;
const an0 = () => { try { return schalterAn(ECHO_SCHALTER) === true; } catch { return false; } };
const online0 = () => typeof navigator === "undefined" || navigator.onLine !== false;

/** @param melden (key) => void : dasselbe wie ein Signal des Servers ; @returns { da(key) : das Signal des Servers ist gekommen, stop() } */
export function eigenesEcho(melden, { hoeren = aufSchreiben, an = an0, online = online0, planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t), fenster = typeof window === "undefined" ? null : window } = {}) {
  const wartet = new Map(), ohneNetz = new Set();
  const los = (key) => { wartet.delete(key); if (!online()) { ohneNetz.add(key); return; } melden(key); };
  const ab = hoeren((key) => { if (typeof key !== "string" || !key || !an()) return; if (wartet.has(key)) abbrechen(wartet.get(key)); wartet.set(key, planen(() => los(key), ECHO_MS)); });
  const netzDa = () => { const l = [...ohneNetz]; ohneNetz.clear(); for (const k of l) los(k); };
  if (fenster && fenster.addEventListener) fenster.addEventListener("online", netzDa);
  return {
    da(key) { ohneNetz.delete(key); if (!wartet.has(key)) return; abbrechen(wartet.get(key)); wartet.delete(key); },
    stop() { if (typeof ab === "function") ab(); for (const t of wartet.values()) abbrechen(t); wartet.clear(); ohneNetz.clear(); if (fenster && fenster.removeEventListener) fenster.removeEventListener("online", netzDa); },
  };
}
