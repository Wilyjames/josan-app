// ============================================================
//  Module fuhrpark (PLAN-V2 §4.1 : un module par domaine, P3
//  « fahrzeuge embryonnaire » — le cockpit complet arrive en P5).
//  Surface publique : écran gestionnaire, hooks, repository, seed.
//  Le Stepper MA (④) et le Leitstand Kraftstoff lisent la même
//  liste via kraftstoffRepository.fahrzeuge() → fuhrparkRepository.
// ============================================================
export { default as FuhrparkBereich } from "./components/FuhrparkBereich.jsx";
export { useFuhrpark, useVerbrauchEinstellungen } from "./hooks.js";
export { fuhrparkRepository, fuhrparkBackend, seedeDemoFuhrpark, FUHRPARK_KEY } from "./repository.js";
export {
  FAHRZEUG_STATUS, VERBRAUCH_STANDARD, statusInfo, tuevInfo,
  effektiverVerbrauch, einstellungenFehler, kennzeichenNorm, fahrzeugFehler,
  zuordnungenAktualisiert, historieVon, fahrzeugeSortiert, listeFuerAnfrage,
} from "./logic.js";
