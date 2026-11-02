// ============================================================
//  Module ln (PLAN-V2 §4.1 : un module par domaine, P4).
//  Surface publique : composant Sakra, hook, repository, seed démo.
//  Le state:ln v1 (LNView LN-Management + vue MA) n'est PAS touché —
//  le Bereich Sakra s'affiche EN PLUS et lit/écrit la même clé au
//  format v1 (rétrocompatibilité stricte).
// ============================================================
// 26.10.2026 · P20 : SakraLnBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 26.10.2026 · P20 : LnManagementView non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as RechnungAbgleich } from "./components/RechnungAbgleich.jsx";
export { default as SakraKanal } from "./components/SakraKanal.jsx";
// 29.09.2026 · update 5 — l'écran n°6 de la section 5 du concept. Il s'AJOUTE,
// il ne remplace rien : `SakraLnBereich` et `LnManagementView` gardent leur
// place et leur nom (menus sacrés, n°60). C5 le câble dans `App.jsx`.
export { default as LnwVorbereitung } from "./components/LnwVorbereitung.jsx";
// 30.09.2026 · E3, update 11 — l'écran n°13 de la section 5 du concept. Il
// s'AJOUTE lui aussi : `LnManagementView` garde son entrée et son nom (menus
// sacrés, n°60), et l'onglet Klassisch devient sa vue en lecture seule.
//
// 30.09.2026, CÂBLAGE (I2) — `LnDossier` N'EST VOLONTAIREMENT PAS RÉEXPORTÉ
// ICI. Ce fichier est importé EN DUR par App.jsx (l.262, pour les seeds et les
// portes) : tout composant réexporté d'ici entre dans le morceau de démarrage,
// et le `faul(() => import(…))` de l'intégrateur devient un
// INEFFECTIVE_DYNAMIC_IMPORT de plus au build — le morceau ne se détache plus.
// C'est le raisonnement déjà écrit par W7 au pied de `verwaltung/index.js` et
// par E2 pour `lohn/index.js` ; le compte des avertissements reste à vingt.
// App.jsx charge l'écran par son CHEMIN, et les trois bancs de E3 l'importent
// déjà de la même façon (`../components/LnDossier.jsx`).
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
// E3 · update 11 — le dossier de LN (clause 237 : un Nachweis par Baustelle,
// pour tout son Leistungszeitraum) et ses deux portes. Les quatre états neufs
// sont RECONNUS ici avant d'être écrits nulle part ailleurs.
export {
  LN_DOSSIER_STATUS, LN_STATUS_NEU, LN_STATUS_ALT, LN_DOSSIER_META,
  SCHRITT_STATUS, schritteOhneTor, statusBekannt, dossierMeta, uebergangErlaubt,
  dossierStatusVonRec, dossierGesamtStatus, dossierId,
  lnDossier, lnWarteschlange, warteschlangeBilanz,
  fehlerCheckliste, dossierDarfRaus, rechnungAbgleich as lnRechnungAbgleich,
  fristVon, versionenVon, dateienVonRec,
  klassischNurLesen, sichtenVergleich,
} from "./dossier.js";
export {
  lnDossierRepository, LN_DOSSIER_KEY, SCHREIBBARE_PHASEN,
  PHASE_UNBEKANNT, PHASE_OHNE_GRUND, PHASE_OHNE_SCHLUESSEL, PHASE_NICHT_GESETZT,
} from "./dossierRepository.js";
