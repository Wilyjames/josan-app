// Z1 · 26.12.2026 — steht die Tabelle als Karten da (unter 620 px, `ts-karten`) ? Dann gehört die Kette in die Karte, sonst in eine eigene Zeile über die ganze Breite.
import { useSyncExternalStore } from "react";
const Q = "(max-width: 620px)", mm = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(Q) : null);
const horch = (f) => { const m = mm(); if (!m || !m.addEventListener) return () => {}; m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
export const useSchmal = () => useSyncExternalStore(horch, () => !!(mm() || {}).matches, () => false);
