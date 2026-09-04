// ============================================================
//  Module notation (PLAN-V2 §7-P5, §2.6).
//  Note de fiabilité (zuverlaessigkeit) OBJECTIVE (bestätigt-Quote +
//  Pünktlichkeit via check-in) + note manuelle, Stellungnahme (chantier +
//  Verursacher → baisse la note) et bandeau de rappel à la planification.
//  Visible Disposition/direction — jamais le Mitarbeiter (§3.4 DSGVO).
// ============================================================
export { default as StellungnahmeBereich } from "./components/StellungnahmeBereich.jsx";
export { default as StellungnahmeBanner } from "./components/StellungnahmeBanner.jsx";
export { useNotation } from "./hooks.js";
export { notationRepository, notationBackend, seedeDemoNotation, NOTATION_KEY } from "./repository.js";
export {
  NOTE_START, BEWERTUNG_QUELLE, AUTO_QUELLEN, DELTA_STANDARD,
  noteSumme, zuverlaessigkeitWert, objektiveNote, objektiveNoteAusQuoten, antwortQuote,
  NOTE_FARBE, noteStufe100, noteSichtbar, puenktlichkeitDelta,
  STELLUNGNAHME_STATUS, stellungnahmeFehler, offeneStellungnahmen,
  stellungnahmenFuerBaustelle, hatOffeneStellungnahme, verursacherFuerBaustelle,
  verursacherEreignis, notationFuerMa,
  SCHULD_STATUS, SCHULD_WORT, schuldStand, offeneSchuldfragen, schuldEntscheidungFehler,
  maStellungnahmeHinweise, hinweiseFuerPersonen,
  NOTATION_REGELN_STANDARD, notationRegelnMitStandard, regelnFehler,
  deltaFuer, objektivAktionen,
  NOTATION_KORREKTUR_ROLLEN, darfNoteKorrigieren, bewertungKorrekturFehler, bewertungMonat,
} from "./logic.js";
