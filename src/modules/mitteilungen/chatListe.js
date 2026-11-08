// ============================================================
//  04.11.2026 · MITTEILUNGEN — Chat mit Mitarbeitern, die Liste links.
//  Inhaber (Profil LN) : « ce n'est pas beau du tout cette fenêtre, ça doit
//  être optimisé et hyper méga mieux designé ».
//
//  Zwei reine Funktionen, ohne React, ohne Speicher — getestet in
//  __tests__/chatListe.test.js :
//   · avatarTon(name)       → 0 … AVATAR_TOENE-1, deterministisch aus dem
//                             Namen (gleicher Name, gleicher Ton — überall,
//                             in beiden Themen). Die Farben selbst leben in
//                             der Feuille (styles/mitteilungenChat.js,
//                             .mc-ton-0 … .mc-ton-5), nur aus Jetons.
//   · sortiereChatListe(z)  → wer Nachrichten hat, steht oben (Ungelesene
//                             zuerst, dann die jüngste zuerst), danach alle
//                             übrigen nach Namen. Die Zeilen werden nicht
//                             verändert, nur neu geordnet.
// ============================================================

export const AVATAR_TOENE = 6;

/** Deterministischer Ton (0 … AVATAR_TOENE-1) aus dem Namen. */
export function avatarTon(name) {
  const s = String(name || "").trim().toLowerCase();
  // FNV-1a (32 bit) + Endmischung : streut auch kurze, ähnliche Namen
  // ( * 31 tat es nicht — 31 ≡ 1 mod 6, der Ton war die Quersumme).
  let h = 0x811c9dc5;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  // Endmischung : die unteren Bits von FNV hängen sonst am letzten Zeichen.
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
  return (h >>> 0) % AVATAR_TOENE;
}

/** Die Klasse, die die Feuille kennt. */
export const avatarTonKlasse = (name) => "mc-ton-" + avatarTon(name);

/**
 * Ordnet die Zeilen `{ m:{name}, u:Zahl, last:{ts}|undefined }` :
 *  1. mit Nachrichten vor ohne Nachrichten,
 *  2. mehr Ungelesene zuerst,
 *  3. jüngste letzte Nachricht zuerst,
 *  4. Name (A → Z).
 * Gibt eine NEUE Liste zurück ; die Eingabe bleibt unberührt.
 */
export function sortiereChatListe(zeilen) {
  const name = (z) => String((z && z.m && z.m.name) || "");
  const ts = (z) => String((z && z.last && z.last.ts) || "");
  return [...(zeilen || [])].sort((a, b) =>
    ((b.last ? 1 : 0) - (a.last ? 1 : 0))
    || ((b.u || 0) - (a.u || 0))
    || ts(b).localeCompare(ts(a))
    || name(a).localeCompare(name(b)));
}
