// ============================================================
//  Module fuhrpark (PLAN-V2 §4.1 : un module par domaine).
//  P3 « fahrzeuge embryonnaire » → P5 : profil Fuhrpark COMPLET,
//  SÉPARÉ de Kraftstoff (Wortlaut 17.07/18.07). Surface publique :
//  écran view-routé (6 menus), hooks, repository, seed, logic.
//  Le Stepper MA (④) et le Leitstand Kraftstoff lisent la même
//  liste via kraftstoffRepository.fahrzeuge() → fuhrparkRepository.
// ============================================================
export { default as FuhrparkBereich } from "./components/FuhrparkBereich.jsx";
export { default as FuhrparkWaechter } from "./components/FuhrparkWaechter.jsx";
export { default as FahrzeugProtokollSheet } from "./components/FahrzeugProtokollSheet.jsx";
export { useFuhrpark, useVerbrauchEinstellungen, useFuhrparkVorschauQuellen } from "./hooks.js";
export { fuhrparkRepository, fuhrparkBackend, seedeDemoFuhrpark, FUHRPARK_KEY } from "./repository.js";
export {
  FAHRZEUG_STATUS, VERBRAUCH_STANDARD, statusInfo, tuevInfo, fahrzeugNutzungssperre,
  fuehrerscheinStatus, fuehrerscheinSperre, fuehrerscheinSperrText, fahrerOptionLabel,
  // S48 (05.09.2026) — le refus du permis, en pièces, avec sa date lisible.
  FS_SEIT_WORT, fuehrerscheinDatumLabel, fuehrerscheinSperrGrund,
  // S45 KONF2 (05.09 au soir) — les PIÈCES d'une serrure déjà décidée :
  // l'écran traduit le mot et laisse la date en clair (décision 26c).
  fuehrerscheinSperrTeile,
  effektiverVerbrauch, einstellungenFehler, kennzeichenNorm, fahrzeugFehler,
  zuordnungenAktualisiert, historieVon, fahrzeugeSortiert, listeFuerAnfrage,
  // P5
  WARTUNG_WARNUNG, tuevWartungInfo, wartungFaellig,
  EREIGNIS_TYPEN, ereignisTypLabel, ereignisTypInfo, ereignisFehler,
  ereignisseAngereichert, ereignisseKosten,
  KFZ_KOSTEN_ART, kfzKostenArtLabel, kfzKostenFehler, kfzKostenSumme,
  kfzKostenNachArt, kfzKostenNachFahrzeug, kfzKostenAngereichert,
  fahrtenJeFahrzeug, periodenKey, periodenLabel,
  // SIM5 · ABW-FUHRPARK-03 (25.10.2026) — « BEI MIR » SE LIT SUR L'ACTE.
  // Les deux règles existaient depuis le train 4, avec leur banc, mais
  // n'étaient pas sur la surface : l'écran du salarié (App.jsx,
  // MaFahrzeugPanel) ne pouvait donc PAS les appeler, et continuait à lire
  // le seul miroir `fahrzeug.mitarbeiterId`. Un remède que rien ne peut
  // appeler ne soigne personne.
  meinFahrzeug, meineFahrzeugProtokolle,
} from "./logic.js";
