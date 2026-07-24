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
} from "./repository.js";
export {
  DATEI_STATUS, DATEI_STATUS_META, statusMeta, statusVon,
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  postfachMaterial, postfachEreignisse, postfachTeam,
} from "./logic.js";
