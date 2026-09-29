// ============================================================
//  Module verwaltung (PLAN-V2 §7-P5 : profil administratif RH +
//  coûts véhicules — décision 18.07). Surface publique : écran à
//  cinq menus (Dokumente/Scheine, Schulungen, Urlaub, Kosten,
//  medizinisch), hooks, repository, logic, seed démo.
//  Les Kfz-Kosten remonteront au Statistiker (P7) ; le blocage
//  planbar (J-30/J-7) est piloté ici.
// ============================================================
export { default as VerwaltungBereich } from "./components/VerwaltungBereich.jsx";
// 29.09.2026 · update 5 — l'onglet « Kunden » des Stammdaten, écran n°7 de la
// section 5 du concept. Entrée NEUVE : aucun onglet existant n'est retiré,
// renommé ni fusionné (menus sacrés, n°60). C5 le câble dans `App.jsx`.
export { default as KundenStammdaten } from "./components/KundenStammdaten.jsx";
export { useVerwaltung } from "./hooks.js";
export { verwaltungRepository, verwaltungBackend, seedeDemoVerwaltung, VERWALTUNG_KEY } from "./repository.js";
export {
  DOKUMENT_KATEGORIEN, DOKUMENT_STATUS, WARNUNG_STANDARD, KOSTEN_KATEGORIEN, KOSTEN_VERTEILUNG,
  tageBis, kategorieLabel, istMedizinisch, dokumentStatus, statusInfo,
  // S22 (05.09.2026) — l'escalier d'échéance : le palier atteint, et la
  // grammaire du champ « Warnung (Tage vor Ablauf) » du registre.
  warnStufe, warnungTageParsen, warnungTageText,
  istVoraussetzung, maPlanbar, funktionenVon, nichtPlanbar, laeuftAbListe, dokumenteVon,
  // 11.09.2026 — le blocage est PRO FUNKTION : la liste des fonctions qu'un
  // type conditionne, et celles qu'un motif ferme réellement.
  voraussetzungsFunktionen, betroffeneFunktionen, funktionsSchluessel,
  // …et l'état de CHAQUE fonction d'un homme, pour son dossier.
  funktionsLage,
  // …et le jugement d'un MOIS DÉJÀ TRAVAILLÉ (la porte de la paie).
  maPlanbarFuerEinsaetze, sperrChipText,
  dokumentPruefung, PRUEF_STATUS, PRUEF_LABEL, PRUEF_STICHTAG,
  dokumentFehler, dokumentTypFehler,
  // S23 (05.09.2026) — l'argent de la formation s'impute : `ALLGEMEIN` est le
  // « chantier » de ce qui n'en nomme aucun (le coût général).
  schulungFehler, schulungenKosten, schulungenAngereichert, ALLGEMEIN,
  urlaubRest, uebertragVerfaelltAm, uebertragGueltig, urlaubFehler,
  kostenKategorieLabel, verteilungLabel, kostenFehler, kostenSumme, kostenNachKategorie, kostenLabel,
  PSA_BESTELL_STATUS, psaStatusLabel, psaStatusInfo, psaArtikelFehler, psaBestellungFehler,
  psaUnterMindest, psaBestellungenSumme,
} from "./logic.js";
