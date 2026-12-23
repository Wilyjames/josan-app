// MA-3 · 23.12.2026 — die Meldungen von « Schnell melden » (SchnellMelden.jsx) und wohin jede führt.
export const SCHNELL = Object.freeze([
  { id: "krank", wort: "Krank", ziel: { modal: "krank" } },
  { id: "unfall", wort: "Unfall", blatt: "unfall" },
  { id: "panne", wort: "Panne", ziel: { tab: "profil" }, start: "panne" },
  { id: "tausch", wort: "Tausch", lang: "Schicht tauschen", ziel: { bereich: "tausch" } },
  { id: "vorschuss", wort: "Vorschuss", ziel: { bereich: "vorschuss" } },
]);
