// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — die reinen Teile des schlanken
//  MA-Einstiegs (src/ma/MaSchlank.jsx). KEINE Importe : nur MaSchlank.jsx
//  importiert diese Datei, sie bleibt in dessen Chunk.
// ============================================================

// App.jsx l.19915 (Reihenfolge, IDs, Wörter) ; adresse.js MA_ADRESS_TABS
export const MA_REITER = Object.freeze([["heute", "Heute"], ["plan", "Plan"], ["stunden", "Stunden"], ["chat", "Chat"], ["material", "Material"], ["antr", "Anträge"], ["profil", "Profil"]]);

/** Nimmt der Einstieg die Schale, oder gleich die volle App ? */
export function schaleFuer(account) {
  if (!account || account.role !== "mitarbeiter") return false;
  if (Array.isArray(account.droles) && account.droles.some((r) => r && r !== "mitarbeiter")) return false;
  return true;
}
