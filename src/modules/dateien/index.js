// ============================================================
//  Module dateien (PLAN-V2 §4.3, P6). Surface restante : le
//  Baustellen-Postfach (dossier complet d'un chantier) + le sidecar de suivi
//  des pièces, désormais alimenté par le Datencenter.
//
//  L'écran « Eingang » a été SUPPRIMÉ (Wortlaut 24.07 : « regarde le concept
//  derriere eingang..copie le dans datacenter et efface eingang »). Son
//  concept — routage par domaine du profil, cycle de vie
//  neu→in_bearbeitung→bearbeitet→archiviert, badge des pièces à traiter —
//  vit maintenant dans le Datencenter, sur le MÊME sidecar
//  (state:dateien_status) : les statuts déjà saisis restent valables.
// ============================================================
export { default as BaustellenPostfach } from "./components/BaustellenPostfach.jsx";
export { usePostfachSidecars } from "./hooks.js";
export {
  dateienRepository, seedeDemoDateien,
  DATEIEN_STATUS_KEY, BAUSTELLENFOTOS_KEY, STATUS_QK, FOTOS_QK,
  // 05.09.2026 · S77 — l'archive des pièces d'une Baustelle supprimée : sa
  // clef, le préfixe de l'id que le centre voit, et son queryKey. La porte
  // qui l'écrit (`baustelleArchivieren`) vit sur `dateienRepository`.
  DATEIEN_ARCHIV_KEY, ARCHIV_PRAEFIX, ARCHIV_QK,
} from "./repository.js";
// 05.09.2026 · DÉCISION 28 — le dépôt des fichiers de paie sortis : la porte
// que l'écran du Lohn appelle, le compte que la cloche de clôture attend
// (« ce que la maison garde »), et les pures qui les fabriquent.
export {
  lohnExportRepository, lohnExportAblegen, lohnExportEintrag, lohnExportListe,
  lohnExportName, gehalteneExporte, glockenDateien, exportBilanz, exportTyp, exportMonat,
  exportMann, exportPersonen, exportSchluessel, exportKanalVon, pruefsumme, ersetztText,
  LOHNEXPORT_KEY, LOHNEXPORT_QK, LOHNEXPORT_HERKUNFT, EXPORT_TYPEN, EXPORT_STAND,
} from "./lohnexport.js";
export {
  DATEI_STATUS, DATEI_STATUS_META, statusMeta, statusVon,
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  postfachMaterial, postfachEreignisse, postfachTeam,
} from "./logic.js";
