// 24.12.2026 (point 11, vu à l'écran) — « Bei dir: 25 Zeilen · 357 Fälle » en haut de la Lage, « 24 Zeilen · 356 Fälle » plus bas : deux lectures de la même file
// (la liste commune, à jour avec le serveur, et le Kompass de l'appareil). Le nombre du haut vaut pour toute la page ; seul, sans ce haut, un bloc garde le sien.
import { createContext, useContext } from "react";

export const LageBestand = createContext(null);
/** CSS-BUERO (26.12.2026) : « Keine Kette wartet auf dich » plus haut, « Laufende Abläufe 3 » plus bas. Les Abläufe de la liste commune, { liste, oeffnen } ; null hors de la Lage neuve. */
export const LageAblaeufe = createContext(null);
/** JUMEAU-2 (25.12.2026) : oben « zuständig sind andere », darunter « Deine Aufgaben » für dieselben Zeilen. Gehört keine Zeile der Person, heißt die Liste, was sie ist. */
export const LageFremd = createContext(false);
/** A6 26.12 : diese Seite zeigt « So denkt Wily mit ». Die sieben Dimensionen der alten Lage zählten daneben anders (Kompass 171 und 108) : dann stehen sie nur einmal da, und nur wenn die neue alles zeigt, was sie zeigten (DimensionFuss.jsx). */
export const LageNeuDa = createContext(false);
export const aufgabenTitel = (fremd) => (fremd ? "Das siehst du mit" : "Deine Aufgaben");
/** `eigen` { zeilen, faelle } ; rend le nombre du haut de la page quand il est lu en entier, sinon le sien. */
export function gleicherBestand(oben, eigen) {
  return eigen && oben && oben.offen > 0 && Number.isFinite(oben.faelle) ? { zeilen: oben.offen, faelle: oben.faelle } : eigen;
}
export const useGleicherBestand = (eigen) => gleicherBestand(useContext(LageBestand), eigen);
