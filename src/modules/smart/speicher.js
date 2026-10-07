// ============================================================
//  SMART v2 · LOT A — LE STOCKAGE DE L'APPAREIL, OU RIEN.
//  Même geste que l'assistant (`AssistentFrage.jsx`) : `localStorage` quand
//  le navigateur le donne, `null` sinon (banc, navigation privée, stockage
//  refusé). `null` fait rendre « pas lu » aux fonctions de `lib/smart`,
//  jamais un vide qui passerait pour un fait.
// ============================================================
export function geraeteSpeicher() {
  try {
    if (typeof globalThis === "undefined" || !globalThis.localStorage) return null;
    return globalThis.localStorage;
  } catch { return null; }
}
