// R3.5.5 · EXT-27 · H7 — der Kraftstoff-Leitstand-Chunk im Leerlauf nach « bedienbar »
// (Rollen mit der Ansicht `fuel`, App.jsx). Dasselbe Modul wie App.jsx (faul) : derselbe
// Chunk, `faul()` findet ihn geladen. Nur Code. Banc : src/__tests__/r355-kraftstoff-vorladen.test.js
let gestartet = false;
export function kraftstoffLeitstandVorladen(lade = () => import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx")) {
  if (gestartet) return false;
  gestartet = true;
  Promise.resolve().then(lade).catch(() => {});
  return true;
}
/** Pour les bancs. */
export function _kraftstoffVergessen() { gestartet = false; }
