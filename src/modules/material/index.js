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
  MAT_BEWEGUNG_TYP, matArtikelCode, matEinheitCode, scanArtikelId, scanTreffer, artikelStand, lagerHinweis, lagerHinweisText,
  baustelleEnde, offeneRueckgaben, verfolgungKennzahlen, RUECKGABE_GRUND, ueberfaelligGrundLabel,
  positionsTraeger, MAT_VORSCHLAG_TYP, materialVorschlaege, baustellenMitMaterialbedarf,
  meinMaterial, materialEngpass, materialWochenBericht, offeneRueckgabeMenge, materialPlanStatus,
} from "./logic.js";
// 30.09.2026 · F1 (update 12, Wortlaut 219) — LA SOURCE UNIQUE DES SEPT
// ÉTATS ET DU MOUVEMENT `verbrauch`. C'est ce module que lisent l'écran
// « Material-Lage mit Verbrauch », l'IST de la Checkliste et la remarque du
// Leistungsnachweis : une seule règle, quatre lecteurs.
export {
  ZUSTAND, ZUSTAENDE, ZUSTAND_WORT, ZUSTAND_AUS_LAGE, ZUSTAND_AUS_TYP, zustandAusLage,
  TYP, TYPEN, QUELLEN, quelleVon, REGEL, REGEL_QUELLE,
  QUELLE_WORT, REGEL_WORT, gehoertZu,
  schichtSchluessel, bewegungLesen, bewegungenLesen, bewegungenEntdoppeln,
  ereignisSchluessel, planBedarf, schichtBilanz, dominanterZustand,
  istWert, istJeArtikel, istFuer, IST_UNBEKANNT, IST_OHNE_VERBRAUCH,
  verbrauchAlsGemeldet, stornoWirkung, verbrauchFehler, stornoGrundFehler,
} from "./bewegung.js";
// 01.10.2026 · S4 (Wortlaut 268 §5) — « Nicht erhalten » : le juge pur du
// manque signalé depuis la voie, et la source qu'il donne à la file unique.
export {
  NICHT_ERHALTEN_FEHLER, NICHT_ERHALTEN_STAND, STAND_JE_EIGENTUM,
  eigentumWertVon, materialEigentum, nichtErhaltenSchluessel, nichtErhaltenFehler,
  meldungLesen, uebergabeFuer, uebergabenFuer, erhalteneMenge, meldungStand, offeneMeldungen,
  materialNichtErhaltenQuelle,
} from "./nichterhalten.js";
// 01.10.2026 · DÉCISION 38 — un Verbrauch solde-t-il le matériel dehors ? Par
// article (colonne `verbrauchsart` du catalogue), et le défaut est NON.
export {
  VERBRAUCHSART, VERBRAUCHSARTEN, VERBRAUCHSART_WORT, VERBRAUCHSART_REGEL_SATZ,
  VERBRAUCHSART_UNBEKANNT, VERBRAUCHSART_OHNE_RECHT, VERBRAUCHSART_OHNE_GRUND,
  verbrauchsartVon, verbrauchSoldiert, verbrauchsartRegel, hinweisAusKategorie,
  verbrauchsartFehler, verbrauchsartNorm, verbrauchSaldo,
} from "./verbrauchsart.js";
export { materialRepository, materialBackend, seedeDemoMaterial, MATERIAL_KEY } from "./repository.js";
export { useMaterial } from "./hooks.js";
// 01.10.2026 · clause 305 (mission MENU-305) : la source du menu, et le
// crochet qui la lit pour la coque.
export { useMaterialMenueQuellen , useMaterialVorschauQuellen } from "./hooks.js";
export { materialNichtBereitQuelle } from "./nichterhalten.js";
// 26.10.2026 · P20 : MaterialVerfolgung non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as MaterialVorschlaege } from "./components/MaterialVorschlaege.jsx";
// 26.10.2026 · P20 : MaterialMaBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as MaterialWaechter } from "./components/MaterialWaechter.jsx";
// 30.09.2026, CÂBLAGE (I2) — `MaterialLageVerbrauch` N'EST PAS RÉEXPORTÉ ICI.
// Ce barrel est importé EN DUR par App.jsx (l.358) : tout composant réexporté
// d'ici entre dans le morceau de démarrage, et le `faul(() => import(…))` de
// l'intégrateur devient un INEFFECTIVE_DYNAMIC_IMPORT de plus au build (le
// build le dit déjà pour `MaterialVerfolgung` et `MaterialMaBereich`, deux
// morceaux qui ne se détachent plus). Même raisonnement que W7 au pied de
// `verwaltung/index.js` et que E2 pour `lohn/index.js` ; le compte reste à
// vingt. App.jsx et les deux bancs de F1 le chargent par son CHEMIN.
