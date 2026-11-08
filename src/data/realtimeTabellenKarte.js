// La carte table → racines TanStack du temps réel v2 (déplacée telle quelle
// depuis realtimeTabellen.js, 29.10.2026 · EGRESS-TOUT). Module pur, sans
// import : `lib/versionsTout.js` la lit pour invalider les racines des tables à
// chaque tour du filet, que `aenderungenSeit` (app_state seul) ne voit pas.
export const KARTE = {
  notifications: ["notifications"],
  konversationen: ["chat", "chat-unread"],
  konversation_teilnehmer: ["chat", "chat-unread"],
  nachrichten: ["chat", "chat-unread"],
  schichten: ["bestaetigung", "unbestaetigt"],
  zuweisungen: ["bestaetigung", "unbestaetigt"],
  kraftstoff_anfragen: ["kraftstoff"],
  kraftstoff_transaktionen: ["kraftstoff"],
  tankbelege: ["kraftstoff"],
  fahrzeuge: ["fuhrpark", "kraftstoff"],
  fahrzeug_zuordnungen: ["fuhrpark"],
};

/** Les racines distinctes, dans l'ordre de la carte. */
export const TABELLEN_WURZELN = [...new Set(Object.values(KARTE).flat())];
