// A5-MITTEILUNGEN 23.12.2026 — wofür der Mitarbeiter welcher Abteilung schreibt (INFO-STANDARD.md) : neun lignes disaient toutes « Direkt an die
// Abteilung ». Les ids sont ceux de CHAT_ABTEILUNGEN (chat/logic.js) ; un id inconnu garde la phrase d'avant.
const THEMA = Object.freeze({
  einsatzleitung: "Deine Schicht, Ablauf auf der Baustelle", lohn: "Lohn, Abrechnung, Vorschuss", kraftstoff: "Tanken, Freigabe, Tankbelege",
  material: "Werkzeug, Ausrüstung, Rückgabe", fuhrpark: "Fahrzeug, Panne, TÜV", verwaltung: "Deine Akte, Scheine, Schutzkleidung",
  ln: "Leistungsnachweise, Unterschrift", unterkunft: "Zimmer, Adresse, Schäden", fahrgemeinschaft: "Mitfahren, Fahrer, Treffpunkt", chefin: "Direkt an die Leitung der Firma",
});
export const abteilungThema = (id) => (Object.hasOwn(THEMA, id) ? THEMA[id] : "Direkt an die Abteilung");
