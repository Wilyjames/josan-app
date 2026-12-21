// ============================================================
//  Module koordination (PLAN-V2 §7-P5, décision 18.07).
//  Deux profils de pilotage :
//    · TEAMLEITER — coordination : todos de toutes les Abteilungen,
//      assigner des tâches, objectifs jour/semaine, überwachung de
//      l'avancée, escalades & Anfragen-Radar, Verlauf global.
//    · GESCHÄFTSFÜHRUNG — Zahlen-Cockpit : tous les chiffres de toutes
//      les Abteilungen, dashboards par Abteilung ET par Mitarbeiter,
//      rapports remontés ici, assignation de tâches, digest matinal.
//  Surface publique : deux écrans view-routés, hooks, repository, seed,
//  logic pure.
// ============================================================
// 26.10.2026 · P20 : TeamleiterBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 26.10.2026 · P20 : GfCockpit non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 29.09.2026 — MISSION D3 (update 6) : UN SEUL lecteur de Bericht, monté
// dans les DEUX écrans (Geschäftsführung et Teamleiter). Il prend le rapport
// et ses gestes en PROP ; il ne connaît aucun magasin.
export { default as BerichtLeser } from "./components/BerichtLeser.jsx";
// 05.09.2026 · S74 — la sentinelle des Aufgaben restées sans réponse (24 h).
export { default as KoordinationWaechter } from "./components/KoordinationWaechter.jsx";
// 29.09.2026 · D1 — l'écran de la file unique (section 5, écran 9).
export { default as Entscheidungsfeld } from "./components/Entscheidungsfeld.jsx";
// 29.09.2026 · D4 — la vue PARTAGÉE de cette file : radar de la Koordination,
// Morgen-Digest de la Geschäftsführung, filtre par Abteilung de l'Überwachung.
// Un seul rendu, un seul identifiant de fait, les mêmes ancres.
export { default as EntscheidungsSicht, EntscheidungsZeile } from "./components/EntscheidungsSicht.jsx";
export {
  D4_ANKER, BERICHT_ANKER_JE_PROFIL, berichtZielMitAnker, ESKALATION_REGEL,
  zielMitAnker, weltFuerKoordination, BEKANNTE_QUELLEN, unbekannteQuellen,
  fileGelesen, radarSicht, DIGEST_AUSSERHALB, digestSicht,
  abteilungsSicht, faktenDerAbteilung,
  KACHEL_REGEL, kachelRegel, faktenIds, ankerFuerRegel, faktenJeRegel,
} from "./sichten.js";
export { useKoordination } from "./hooks.js";
export { koordinationRepository, koordinationBackend, seedeDemoKoordination, KOORD_KEY } from "./repository.js";
export {
  KOORD_ROLLEN,
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  // 05.09.2026 — décision 22 : la Frist ACCEPTÉE est l'opposable.
  massgeblicheFrist,
  todosSortiert, todosFiltern, todosNachRolle, todoZusammenfassung, ueberwachung,
  ZIEL_STATUS, zielStatusInfo, zielFehler, zieleDerPeriode, zielFortschritt,
  // 04.09.2026 (19 h 55 / 20 h 00) — le cycle de suivi : qui melde, qui prüft.
  ZIEL_URTEIL, ZIEL_MELDBAR, ZIEL_POSEUR_STANDARD, zielPoseur,
  darfZielMelden, darfZielPruefen,
  aufgabePoseur, darfAufgabeMelden, darfAufgabePruefen,
  berichtFehler, berichteVon, letzteBerichte,
  // 04.09.2026 — l'archive d'un rapport, ses lecteurs, et leurs cloches.
  istArchiviert, archivierteBerichte, BERICHT_LESER, BERICHT_ZIEL,
  darfBerichtArchivieren, berichtGemeldetNotifs,
  // 05.09.2026 (09 h 05), ordre de Proprietaire — LA BOÎTE DES BERICHTE REÇUS :
  // le droit qui la garde, son classement, l'accusé de réception et la
  // pièce jointe (archivée, jamais détruite).
  darfBerichteLesen, berichtLeser, sichtbareBerichte,
  BERICHT_STATUS, BERICHT_STATUS_META, BERICHT_SORTIERUNG,
  berichtStatus, berichtStatusRoh, berichtStatusMeta, istBerichtStatus,
  berichtGelesenText, berichtGelesenNotif,
  berichteEingang, berichteZaehler,
  berichtAnlagen, aktiveAnlagen, anlageGroesse, darfAnlageEntfernen,
  // 12.10.2026 (M6, bl-r2) : le refus NOMMÉ du retrait d'une pièce — les
  // deux écrans le montrent au lieu d'escamoter le bouton.
  anlageEntfernenRefus, ANLAGE_ENTFERNEN_REFUS,
  // 29.09.2026 (D3) — ce que le lecteur unique montre : les deux champs
  // neufs, le texte entier en paragraphes, les deux histoires (lu ≠ traité),
  // la pièce refusée qui dit pourquoi et la tâche liée qui ne recopie rien.
  BERICHT_FELDER_NEU, berichtOrt, berichtText, berichtAbsaetze, berichtKennzahlen,
  istBerichtGelesen, istBerichtBearbeitet,
  berichtLeseHistorie, berichtBearbeitungsHistorie,
  BERICHT_ANLAGE_MAX, BERICHT_ANLAGE_TYPEN, anlageFehler, darfAnlageNachreichen,
  berichtAnlageNachgereichtNotifs,
  berichtAufgabeVorlage, berichtAufgabeVerweis,
  FRIST_PFLICHT_SCHALTER, fristPflichtFuerAuftrag,
  // GF-21 · K23.7 : la répétition d'un fait de la file, et la tâche qui naît à sa place.
  BEFUND_WIEDERKEHR_SCHALTER, befundWiederkehrAn, WIEDERKEHR_REF_TABELLE, WIEDERKEHR_MAL, WIEDERKEHR_TAGE,
  wiederkehrTage, istWiederkehrend, wiederkehrendeFakten, wiederkehrAufgabe,   // GF-19 · K23.9 : la Frist obligatoire d'une tâche confiée à un autre service — la MÊME fonction que la porte
  LESER_BREITE_KEY, LESER_BREITE_MIN, LESER_BREITE_MAX, LESER_BREITE_STANDARD,
  leserBreiteKlemmen, leserBreiteLesen, leserBreiteSchreiben,
  gfKennzahlen, abteilungIc, abteilungsKacheln, mitarbeiterDashboard,
  eskalationen, periodenKey, periodenLabel,
  // 05.09.2026 · S74 — l'alarme qui nomme son objet, et l'escalade des
  // Aufgaben restées sans la moindre réponse.
  eskalationsNamen, ESK_NENN_MAX,
  eskalationsFaelligeAufgaben, AUFGABE_ESKALATION_STUNDEN,
} from "./logic.js";
