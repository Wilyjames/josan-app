// FONCTIONS-1, 24.12.2026 — welche Zahl offen ist (ZahlAuf.jsx) : eine je Tabelle. `zahlZeigen` : ein anderer Block derselben Seite öffnet eine Zahl der Rentabilität.
import { useEffect, useState } from "react"; import { zahlOeffnetAn } from "./zahlTeile1224.js";

const hoerer = new Set();
export const zahlZeigen = (k, s) => { hoerer.forEach((f) => f({ k, s, z: k })); };

/** → { an, auf: {k, s, z} | null, um(k, s, z), zu() }. `k` : Baustelle oder SUMME ; `s` : Spalte ; `z` : die Zeile, unter der es aufgeht (sonst `k`). */
export function useZahlAuf({ hoert = false } = {}) {
  const [auf, setAuf] = useState(null), an = zahlOeffnetAn();
  useEffect(() => { if (!hoert || !an) return undefined; hoerer.add(setAuf); return () => { hoerer.delete(setAuf); }; }, [hoert, an]);
  return { an, auf: an ? auf : null, um: (k, s, z = k) => setAuf((a) => (a && a.k === k && a.s === s && a.z === z ? null : { k, s, z })), zu: () => setAuf(null) };
}
