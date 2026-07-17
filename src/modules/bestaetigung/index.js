// ============================================================
//  Module bestaetigung (PLAN-V2 §4.1 : un module par domaine).
//  Surface publique : composants MA, hook, repository, seed démo.
// ============================================================
export { default as SchichtBestaetigung } from "./components/SchichtBestaetigung.jsx";
export { default as GanzeWocheLeiste } from "./components/GanzeWocheLeiste.jsx";
export { useBestaetigung } from "./hooks.js";
export { bestaetigungRepository, bestaetigungBackend, seedeDemoBestaetigung } from "./repository.js";
export { farbeFuer, wochenStatus, wochenBilanz } from "./logic.js";
