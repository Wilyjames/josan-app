// ============================================================
//  Module statistik (PLAN-V2 §7-P7 : profil Statistiker — remontée des
//  Kosten avec Vorschlag de Zuordnung, rentabilité par chantier
//  automatique, pauschalisation carburant, analyse de déficit).
//  Surface publique : écran à quatre menus (Kosten-Zuordnung /
//  Rentabilität je Baustelle / Kostenmodell / Defizit-Analyse), hooks,
//  repository, logic, seed démo.
// ============================================================
// 26.10.2026 · P20 : StatistikBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { useStatistik } from "./hooks.js";
export { statistikRepository, statistikBackend, seedeDemoStatistik, STATISTIK_KEY } from "./repository.js";
export {
  PERIODEN, periodeLabel, periodenKey, periodenTitel, inPeriode,
  ZUORDNUNG_STATUS, zuordnungStatusInfo, kostenVorschlag, effektiveZuordnung,
  kostenZuordnungListe, offeneVorschlaege, kostenPositionLabel,
  baustellenBasis, verteileKostenPositionen, pauschalSchluessel,
  rentabilitaetJeBaustelle, sortiereRentabilitaet, SORT_FELDER,
  median, defizitAnalyse, EIGEN_KATEGORIEN, eigeneKostenFehler,
  ct, eur2, rund2,
} from "./logic.js";
