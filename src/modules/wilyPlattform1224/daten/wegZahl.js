// 25.12.2026 · DIE ZAHL AM REITER « SMART » (zwilling:dossier_1225) : dieselbe wie « Noch 2, dann ist deine Woche fertig ». Der Reiter zählte die Vorschläge (1), die Liste darunter die Schritte (2).
//  Gezählt wird nur einmal, in der Liste (WegZurNull.jsx → stadtListe1225.js#wegSicht) ; sie legt ihre Zahl hier ab. Vorher, bei einer anderen Person, oder wenn sich « Heute » seitdem geändert hat : keine Zahl statt einer alten.
import { useSyncExternalStore } from "react";

let stand = null; const hoerer = new Set(), abonnieren = (f) => { hoerer.add(f); return () => hoerer.delete(f); }, lesen = () => stand;
/** `n` null : die Liste ist noch nicht ganz da. */
export function wegZahlMerken(profil, heute, n) {
  if (stand && stand.profil === profil && stand.heute === heute && stand.n === n) return;
  stand = { profil, heute, n }; for (const f of [...hoerer]) f();
}
/** PUR. 0 heißt : kein Schildchen. */
export const wegZahlAus = (x, profil, heute) => (x && x.profil === profil && x.heute === heute && x.n > 0 ? x.n : null);
export const useWegZahl = (profil, heute) => wegZahlAus(useSyncExternalStore(abonnieren, lesen, lesen), profil, heute);
