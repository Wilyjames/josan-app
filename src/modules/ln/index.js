// ============================================================
//  Module ln (PLAN-V2 §4.1 : un module par domaine, P4).
//  Surface publique : composant Sakra, hook, repository, seed démo.
//  Le state:ln v1 (LNView LN-Management + vue MA) n'est PAS touché —
//  le Bereich Sakra s'affiche EN PLUS et lit/écrit la même clé au
//  format v1 (rétrocompatibilité stricte).
// ============================================================
export { default as SakraLnBereich } from "./components/SakraLnBereich.jsx";
export { default as LnManagementView } from "./components/LnManagementView.jsx";
export { useSakraLn, useLnManagement } from "./hooks.js";
export { lnRepository, lnBackend, seedeDemoLn, LN_KEY } from "./repository.js";
export {
  lnManagementRepository, seedeDemoLnManagement, verlaufListe, logEreignis,
  EVENTLOG_KEY, LN_ESKALATION_SCHWELLE,
} from "./managementRepository.js";
export {
  lnKey, mapStatus, istSakra, sakraSchichten, lnEintraege, lnBilanz,
  lnFarbe, LN_STATUS, LN_STATUS_META,
} from "./logic.js";
export {
  ABLEHNUNG_GRUENDE, grundLabel, parseAnsprechpartner, telHref, mailHref,
  lnManagementListe, arbeitsliste, pruefliste, mgmtBilanz, reZuordnungZiele,
  sakraQualitaet, tankbelegDateien, verlaufMeta, VERLAUF_LABEL,
} from "./management.js";
