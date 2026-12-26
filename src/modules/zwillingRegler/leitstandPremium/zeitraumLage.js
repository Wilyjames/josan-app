// 26.12.2026 · A4 (COORD, Auftrag des Chefs « alle Schirme zurück ») : in der Lage steht die Wahl der Woche wieder oben, bei der Kette, wie am 17.12.
// Die Lage zeigt den Leitstand in zwei Stücken (« oben » : Kette und Kacheln ; « rest » : alles Weitere). Beide zeigen dieselbe Woche : eine Wahl für beide.
// Ohne `teil` (der ganze Schirm) gilt wie bisher die eigene Wahl des Schirms. Verlässt man die Lage, beginnt sie wieder mit ihrer ersten Woche.
import { useState, useSyncExternalStore } from "react";

let wahl = null; const hoerer = new Set();
const setzen = (k) => { wahl = k; for (const h of [...hoerer]) h(); };
const hoeren = (h) => { hoerer.add(h); return () => { hoerer.delete(h); if (!hoerer.size) wahl = null; }; };

/** @returns {[string, (k: string) => void]} */
export function useZeitraumLage(teil, start) {
  const [eigen, setEigen] = useState(start), [erste] = useState(start); const geteilt = useSyncExternalStore(hoeren, () => wahl, () => null);
  return teil ? [geteilt == null ? erste : geteilt, setzen] : [eigen, setEigen];
}
