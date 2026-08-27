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
  offeneVon } from "./logic.js";
export { ablehnungGrundFehler, bestaetigungErneutNoetig, relanceStufe } from "./versionierung.js";
