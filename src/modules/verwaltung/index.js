// ============================================================
//  Module verwaltung (PLAN-V2 §7-P5 : profil administratif RH +
//  coûts véhicules — décision 18.07). Surface publique : écran à
//  cinq menus (Dokumente/Scheine, Schulungen, Urlaub, Kosten,
//  medizinisch), hooks, repository, logic, seed démo.
//  Les Kfz-Kosten remonteront au Statistiker (P7) ; le blocage
//  planbar (J-30/J-7) est piloté ici.
// ============================================================
export { default as VerwaltungBereich } from "./components/VerwaltungBereich.jsx";
export { useVerwaltung } from "./hooks.js";
export { verwaltungRepository, verwaltungBackend, seedeDemoVerwaltung, VERWALTUNG_KEY } from "./repository.js";
export {
  DOKUMENT_KATEGORIEN, DOKUMENT_STATUS, WARNUNG_STANDARD, KOSTEN_KATEGORIEN, KOSTEN_VERTEILUNG,
  tageBis, kategorieLabel, istMedizinisch, dokumentStatus, statusInfo,
  istVoraussetzung, maPlanbar, funktionenVon, nichtPlanbar, laeuftAbListe, dokumenteVon,
  dokumentPruefung, PRUEF_STATUS, PRUEF_LABEL, PRUEF_STICHTAG,
  dokumentFehler, dokumentTypFehler,
  schulungFehler, schulungenKosten, schulungenAngereichert,
  urlaubRest, uebertragVerfaelltAm, uebertragGueltig, urlaubFehler,
  kostenKategorieLabel, verteilungLabel, kostenFehler, kostenSumme, kostenNachKategorie, kostenLabel,
  PSA_BESTELL_STATUS, psaStatusLabel, psaStatusInfo, psaArtikelFehler, psaBestellungFehler,
  psaUnterMindest, psaBestellungenSumme,
} from "./logic.js";
