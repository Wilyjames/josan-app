// Eine Inline-Farbe, die im hellen Thema bleibt wie sie ist und im dunklen
// aufgehellt wird (gleiche Rechnung wie `kvFarbe` in der alten App.jsx).
// Inline-Stile schlägt keine Stylesheet-Regel ohne Zwang, darum geht die
// Aufhellung durch die Farbe selbst.
// Ohne `light-dark()` (WebView älter als Safari 17.5 / Chrome 123) würde die
// Inline-Deklaration verworfen und der Text erbte die Farbe — eine rote
// Warnung würde zur Tinte. Dort bleibt die Farbe, wie sie ist.
const ohneLightDark = () => typeof CSS !== "undefined" && !!CSS && typeof CSS.supports === "function"
  && !CSS.supports("color", "light-dark(#000,#fff)");
export const lesbar = (f) => (ohneLightDark() ? f : `light-dark(${f},color-mix(in srgb,${f} 45%,white))`);
// Für die dunkle Tinte (zu dunkel, auch aufgehellt): im dunklen Thema die Tinte des Themas.
export const lesbarTinte = (f) => (ohneLightDark() ? f : `light-dark(${f},var(--tinte))`);
// Für Text auf einer Fläche, die im dunklen Thema hell bleibt (Chip mit Pastellgrund): dort dunkler statt heller.
export const lesbarAufHell = (f) => (ohneLightDark() ? f : `light-dark(${f},color-mix(in srgb,${f} 65%,black))`);
