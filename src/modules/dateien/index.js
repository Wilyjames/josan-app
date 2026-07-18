// ============================================================
//  Module dateien (PLAN-V2 §4.3 : module partagé « dateien », P6).
//  Deux surfaces : Eingang (réception classée par profil Dispo) et
//  Baustellen-Postfach (dossier complet du chantier). Surface publique :
//  composants, hooks, repository, logique pure et seed démo.
// ============================================================
export { default as EingangView } from "./components/EingangView.jsx";
export { default as BaustellenPostfach } from "./components/BaustellenPostfach.jsx";
export { useEingang, usePostfachSidecars } from "./hooks.js";
export {
  dateienRepository, seedeDemoDateien,
  DATEIEN_STATUS_KEY, BAUSTELLENFOTOS_KEY, STATUS_QK, FOTOS_QK,
} from "./repository.js";
export {
  KLASSIFIKATION, ALLES_ROLLEN, klassMeta, klassifikationenFuer,
  DATEI_STATUS, DATEI_STATUS_META, statusMeta, statusVon,
  alleDateien, eingangDateien, nachKlassifikation, eingangBilanz, eingangBadge,
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  postfachMaterial, postfachEreignisse, postfachTeam,
} from "./logic.js";
