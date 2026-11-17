// 17.11.2026 · ui:kaskade_leiste_kompakt (AUS) — la clé et la mesure du téléphone de KaskadeListe.jsx (fichier .js : react-refresh).
export const KASKADE_LEISTE_KOMPAKT_SCHALTER = "ui:kaskade_leiste_kompakt";
export const KASKADE_TELEFON_MEDIA = "(max-width: 640px)";

/** Au téléphone ? Sans fenêtre (banc, rendu serveur) : non. */
export function kaskadeTelefon(fenster = (typeof window !== "undefined" ? window : null)) {
  try { return !!(fenster && typeof fenster.matchMedia === "function" && fenster.matchMedia(KASKADE_TELEFON_MEDIA).matches); } catch { return false; }
}

