// ============================================================
//  Module notation (PLAN-V2 §7-P5, §2.6).
//  Note de fiabilité (zuverlaessigkeit) OBJECTIVE (bestätigt-Quote +
//  Pünktlichkeit via check-in) + note manuelle, Stellungnahme (chantier +
//  Verursacher → baisse la note) et bandeau de rappel à la planification.
//  Visible Disposition/direction — jamais le Mitarbeiter (§3.4 DSGVO).
// ============================================================
// 26.10.2026 · P20 : StellungnahmeBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as StellungnahmeBanner } from "./components/StellungnahmeBanner.jsx";
// 05.09.2026 (ÉCART ABBILDUNG) — L'ÉCRAN DU TÉLÉPHONE : le Mitarbeiter répond
// lui-même, par une lecture ÉTROITE qui ne charge PAS le magasin des notes
// chez lui (Wortlaut n°32 / n°205 / S65).
export { default as MaStellungnahme } from "./components/MaStellungnahme.jsx";
export { useNotation, useMeineStellungnahmen } from "./hooks.js";
export { notationRepository, notationBackend, seedeDemoNotation, NOTATION_KEY } from "./repository.js";
export {
  NOTE_START, BEWERTUNG_QUELLE, AUTO_QUELLEN, DELTA_STANDARD,
  // 05.09.2026 — décision n°20 de le propriétaire : la ponctualité QUITTE AUTO_QUELLEN
  // et devient une proposition qu'un homme tranche. Ce qu'un module ne montre
  // pas à sa porte n'existe pas pour ses voisins — et c'est un banc voisin
  // (`agenten-axe-r20-t-frontieres`) qui lit cette liste-ci.
  VORSCHLAG_QUELLEN, VORSCHLAG_STATUS, offeneVorschlaege, vorschlagEntscheidungFehler,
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
