// ============================================================
//  Module material — logique PURE du suivi Materialwirtschaft (P5) +
//  INVENTAIRE réel du Lager (repository/hooks, seed démo).
//  La vue (Woche bearbeiten · Verlauf · Bestand & Radar) reste rendue par
//  le legacy (MaterialView) mais consomme ces fonctions testées ; le
//  Bestand est désormais un vrai inventaire suivi en temps réel (source
//  unique = sidecar state:material) et le cockpit GF réutilise materialKachel.
//  Kraftstoffkosten (→ profil Kraftstoff) et PSA/Kleidung (→ Verwaltung)
//  N'apparaissent plus ici (corrections Wortlaut 18.07).
// ============================================================
export {
  DRAUSSEN_STATUS, RADAR_TAGE, MAT_STATUS, MAT_KATEGORIEN, MATERIAL_STAMMDATEN, matKategorieLabel,
  MAT_LAGER, artikelLager, matLagerLabel, matLagerIcon,
  mengeZahl, normName, matKategorieIcon, materialVerlauf, materialDokumentVerlauf, verlaufFiltern, materialBestand,
  planDraussenVorwochen, nachbestellRadar, stornoMaterial, keinMaterialAusgang, materialKachel,
  bestandJeBaustelle, mengeDraussen, lagerInventar, inventarRadar,
  inventarKennzahlen, inventarArtikelFehler, artikelLoeschreichweite,
  periodenKey, periodenLabel,
  // Suivi QR (Lager ↔ Baustelle)
  MAT_BEWEGUNG_TYP, matArtikelCode, matEinheitCode, scanArtikelId, scanTreffer, artikelStand,
  baustelleEnde, offeneRueckgaben, verfolgungKennzahlen, RUECKGABE_GRUND, ueberfaelligGrundLabel,
  positionsTraeger, MAT_VORSCHLAG_TYP, materialVorschlaege, baustellenMitMaterialbedarf,
  meinMaterial, materialEngpass, materialWochenBericht, offeneRueckgabeMenge, materialPlanStatus,
} from "./logic.js";
export { materialRepository, materialBackend, seedeDemoMaterial, MATERIAL_KEY } from "./repository.js";
export { useMaterial } from "./hooks.js";
export { default as MaterialVerfolgung } from "./components/MaterialVerfolgung.jsx";
export { default as MaterialVorschlaege } from "./components/MaterialVorschlaege.jsx";
export { default as MaterialMaBereich } from "./components/MaterialMaBereich.jsx";
export { default as MaterialWaechter } from "./components/MaterialWaechter.jsx";
