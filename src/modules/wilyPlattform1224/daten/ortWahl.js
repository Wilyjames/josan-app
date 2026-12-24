// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — QUELLE ÉPINGLE EST OUVERTE. L'épingle est dans la tête (Kopf.jsx), sa liste sous
//  le champ (Start.jsx) : deux pièces sœurs, un seul état, en mémoire. Une maison ou rien ; « Start » quitté : rien.
// ============================================================
import { useSyncExternalStore } from "react";

let offen = null;
const hoerer = new Set();
export function ortWaehlen(haus) { const neu = haus || null; if (neu === offen) return; offen = neu; for (const f of [...hoerer]) f(); }
export const ortOffen = () => offen;
const abonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const useOrtWahl = () => useSyncExternalStore(abonnieren, ortOffen, ortOffen);
