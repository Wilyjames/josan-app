// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, relevé C.rel-k4 qs0z) — LE SCHICHT-CHAT BS-014 DU MONDE PALETTE (DEV seul).
//
//  heute-vor / heute-waehrend / heute-nach.png : « Schicht-Chat BS-014 · in Team · neue Nachrichten · 3 ».
//  Ici seulement la DONNÉE : trois messages des collègues du lundi, non lus par MA-13, posés au fil de la
//  Schicht (paletteVersen calcule l'id du fil, `chat:konv:<baustelleKonvId(semaine, Kasten canonique)>`, sur le
//  monde assemblé). Le compte vient de la prod (useSchichtUnread → chatBilanz).
// ============================================================
export const CHAT_PALETTE_MONTAG = "2026-11-09";

export function chatPalette() {
  const m = (id, vonId, vonName, text, uhr) => ({ id, vonId, vonName, text, ts: new Date(`${CHAT_PALETTE_MONTAG}T${uhr}:00`).toISOString(), gelesenVon: [] });
  return {
    schichtChat: {
      montag: CHAT_PALETTE_MONTAG, baustelle: "BS-014", tag: 0,
      messages: [
        m("pal-chat-014-1", "ma-2", "MA-2", "Zufahrt heute über Tor 2, die Ladestraße ist bis 9 Uhr gesperrt.", "05:40"),
        m("pal-chat-014-2", "ma-14", "MA-14", "Bin um 06:15 am Depot, Halle 2.", "05:52"),
        m("pal-chat-014-3", "ma-17", "MA-17", "Ich bringe die zweite Warnweste mit.", "06:02"),
      ],
    },
  };
}
