// ============================================================
//  Module bestaetigung (PLAN-V2 §4.1 : un module par domaine).
//  Surface publique : composants MA, hook, repository, seed démo.
// ============================================================
export { default as SchichtBestaetigung } from "./components/SchichtBestaetigung.jsx";
export { default as GanzeWocheLeiste } from "./components/GanzeWocheLeiste.jsx";
export { default as UnbestaetigtBoard } from "./components/UnbestaetigtBoard.jsx";
export { useBestaetigung, useUnbestaetigt } from "./hooks.js";
export { bestaetigungRepository, rueckRepository, bestaetigungBackend, seedeDemoBestaetigung } from "./repository.js";
export { farbeFuer, wochenStatus, wochenBilanz, sKey, wKey, schnappschuss, alleSchichtenVon, selbstAntwortErlaubt,
  // n°201 : la Noten-Übersicht lit le SILENCE de la semaine (offen/pendeln)
  // pour calculer le taux de réponse — le refus motivé n'en est pas.
  offeneVon,
  // A16 (22.10.2026) : le juge unique du compte des confirmations. Trois
  // ecrans le demandaient ; aucun ne pouvait le lire. Il vit a cote de
  // `zaehlende`, et STAND_WORT porte les mots de ses cinq etats.
  zaehlungVon, unbestaetigteVon, bestaetigteVon, standProPerson, STAND_WORT, FARBE } from "./logic.js";
export { ablehnungGrundFehler, bestaetigungErneutNoetig, relanceStufe } from "./versionierung.js";
