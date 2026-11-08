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
// 26.10.2026 · P20 : BaustellenPostfach non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 29.09.2026 · F4 — L'APERÇU D'UN DOCUMENT QUI SORT DE LA MAISON.
// Le document vit dans le Postfach (F4 : « jamais dans un stockage
// parallèle ») ; son écran vit donc ici, avec lui. Il ne se branche nulle part
// tout seul : il reçoit `dokument`, `kette`, `gabarit` et ses rappels, et c'est
// l'intégration (C5) qui le pose dans App.jsx — ce fichier-ci n'y touche pas.
// La PORTE du magasin, elle, est `lib/dokument/ablage.js#dokumentAblage`, et
// le MODÈLE `lib/dokument/objekt.js` : ni l'un ni l'autre ne passent par ce
// module, ils ne dépendent d'aucun écran.
export { default as DokumentAnsicht } from "./components/DokumentAnsicht.jsx";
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
