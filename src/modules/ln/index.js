// ============================================================
//  Module ln (PLAN-V2 §4.1 : un module par domaine, P4).
//  Surface publique : composant Sakra, hook, repository, seed démo.
//  Le state:ln v1 (LNView LN-Management + vue MA) n'est PAS touché —
//  le Bereich Sakra s'affiche EN PLUS et lit/écrit la même clé au
//  format v1 (rétrocompatibilité stricte).
// ============================================================
export { default as SakraLnBereich } from "./components/SakraLnBereich.jsx";
export { default as LnManagementView } from "./components/LnManagementView.jsx";
export { default as RechnungAbgleich } from "./components/RechnungAbgleich.jsx";
export { default as SakraKanal } from "./components/SakraKanal.jsx";
// 29.09.2026 · update 5 — l'écran n°6 de la section 5 du concept. Il s'AJOUTE,
// il ne remplace rien : `SakraLnBereich` et `LnManagementView` gardent leur
// place et leur nom (menus sacrés, n°60). C5 le câble dans `App.jsx`.
export { default as LnwVorbereitung } from "./components/LnwVorbereitung.jsx";
export { useSakraLn, useLnManagement, useSakraKanal } from "./hooks.js";
export {
  rechnungAbgleich, baustellenDerWoche, istStorno, istGutschrift, rowAnrs,
  istSammelZeile, MANUELL_GRUND, manuellGrundLabel,
  vorschlagListe, manuellListe, zugeordnetListe, offenListe,
} from "./rechnung.js";
export { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "./rechnungRepository.js";
export {
  sakraKanalMitglieder, kanalNachrichten, kanalBilanz, baueNachricht,
  istKanalRolle, KANAL_ROLLEN, gepinnteNachrichten,
} from "./kanal.js";
export { kanalRepository, seedeDemoSakraKanal, SAKRA_KANAL_KEY, KANAL_TOPIC } from "./kanalRepository.js";
export { lnRepository, lnBackend, seedeDemoLn, LN_KEY } from "./repository.js";
export {
  lnManagementRepository, seedeDemoLnManagement, verlaufListe, logEreignis,
  EVENTLOG_KEY, LN_ESKALATION_SCHWELLE,
  lnAblehnungEskalieren, LN_ABLEHNUNG_EMPFAENGER,
  TANKBELEG_ZUORDNUNG_KEY, TANKBELEG_ZUORDNUNG_QK,
} from "./managementRepository.js";
export {
  lnKey, mapStatus, istSakra, istLnPflichtig, istLnZustaendig, sakrasDesTeams, sakraSchichten, lnEintraege, lnBilanz,
  lnFarbe, LN_STATUS, LN_STATUS_META,
} from "./logic.js";
export {
  ABLEHNUNG_GRUENDE, grundLabel, parseAnsprechpartner, telHref, mailHref, waHref,
  lnManagementListe, arbeitsliste, pruefliste, mgmtBilanz, reZuordnungZiele,
  sakraQualitaet, tankbelegDateien, verlaufMeta, VERLAUF_LABEL,
} from "./management.js";
