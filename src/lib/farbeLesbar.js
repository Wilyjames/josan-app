// Eine Inline-Farbe, die im hellen Thema bleibt wie sie ist und im dunklen
// aufgehellt wird (gleiche Rechnung wie `kvFarbe` in der alten App.jsx).
// Inline-Stile schlägt keine Stylesheet-Regel ohne Zwang, darum geht die
// Aufhellung durch die Farbe selbst.
export const lesbar = (f) => `light-dark(${f},color-mix(in srgb,${f} 45%,white))`;
// Für die dunkle Tinte (zu dunkel, auch aufgehellt): im dunklen Thema die Tinte des Themas.
export const lesbarTinte = (f) => `light-dark(${f},var(--tinte))`;
// Für Text auf einer Fläche, die im dunklen Thema hell bleibt (Chip mit Pastellgrund): dort dunkler statt heller.
export const lesbarAufHell = (f) => `light-dark(${f},color-mix(in srgb,${f} 65%,black))`;
