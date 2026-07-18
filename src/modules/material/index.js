// ============================================================
//  Module material — logique PURE du suivi Materialwirtschaft (P5).
//  La vue (Woche bearbeiten · Verlauf · Bestand & Radar · Kosten
//  besonders) reste rendue par le legacy (MaterialView) mais consomme
//  désormais ces fonctions testées ; le cockpit GF réutilise materialKachel.
// ============================================================
export {
  DRAUSSEN_STATUS, RADAR_TAGE, MAT_STATUS,
  mengeZahl, materialVerlauf, verlaufFiltern, materialBestand,
  rueckgabeRadar, radarWert, nachbestellRadar, stornoMaterial, materialKachel,
  periodenKey, periodenLabel,
} from "./logic.js";
