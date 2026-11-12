// Unterkunft (cahier §9, Bloc 3.1 + Konzept 07.08) — façade du module.
export {
  unterkunftRepository, UNTERKUNFT_KEY, UNTERKUNFT_QK,
  unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY,
  unterkunftVertragRepository, UNTERKUNFT_VERTRAG_KEY,
  unterkunftZahlungRepository, UNTERKUNFT_ZAHLUNG_KEY,
  unterkunftRegelnRepository, UNTERKUNFT_REGELN_KEY,
  unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER, unterkunftProblemErledigen, unterkunftProblemUebernehmen, UK_PROBLEM_STATUS, ukProblemeListe, ukMeineMeldungen, ukProblemFallAn, UK_PROBLEM_KEY, UK_PROBLEM_QK, UK_PROBLEM_SCHALTER,
  // F2, update 13 du concept (Wortlaut 219) : la décision d'Unterkunft, sa
  // reprise et les paramètres de la clause 224.
  unterkunftEntscheidungRepository, UNTERKUNFT_ENTSCHEIDUNG_KEY,
  unterkunftEntscheidungRegelnRepository, UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY,
  UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER,
} from "./repository.js";
// F2 — la logique pure de la décision. Elle sort par la façade pour qu'un
// écran voisin (l'Einsatztabelle, le Wochenplan) puisse lire le MÊME calcul
// plutôt que d'en recopier un second (la leçon du n°99).
export {
  ENTSCHEIDUNG_PARAMETER_STANDARD, ENTSCHEIDUNG_STAND, ENTSCHEIDUNG_WAHL,
  PARAMETER_MARKE, VORSCHLAG_FELDER, QUELLE_STUFEN, QUELLE_LABEL, FAHRT_REGELN,
  parameterMitStandard, parameterMarken, messwert, entfernungLesen,
  tageInFolge, naechteRechnen, istNachtschicht, fahrtRegelStand, fahrtKosten,
  unterkunftKosten, ersparnisRechnen, kandidatPruefen, dringlichkeit,
  zimmerTeilenPruefen, sucheVorlage, entscheidungFuerMitarbeiter,
  entscheidungenSortieren, entscheidungFehler, entscheidungMonat,
  zuordnungAusEntscheidung,
} from "./entscheidung.js";
export {
  belegungAm, auslastungAm, maUnterkunftAm, kostenJeKopf,
  verschwendung, doppelBelegungen, unterkunftFehler, deckt,
  // 05.09.2026 · S53 — la même tête dans DEUX maisons les mêmes nuits.
  selbeKopf, hausKonflikte, hausWarnungText, hausKonfliktSatz,
  unterkunftFuerBaustelle, tagVorher, aktivAb, monateVon, zahlungsStand,
  UNTERKUNFT_STATUS, UNTERKUNFT_TYPEN, ZAHLUNG_STATUS, VERTRAG_ZYKLEN,
  REGELN_STANDARD, regelnMitStandard, zeitraumUeberlappt, naechteImMonat,
  kapazitaetsBilanz, unterkunftStatus, maBedarfStufe, bedarfJeBaustelle,
  maHausStatus, unterkunftPasstZuBaustelle, bettFuerBaustelle, vertragAktivAm, sollKostenMonat, sollIstLeerstand,
  vertragsZeitraum, vertragsEndeAm, vertragsHinweis,
  kostenProNacht, aufteilungJeBaustelle, zahlungStatus, zahlungDifferenz,
  kuendigungsDeadline, zuordnungFehler, vertragFehler, zahlungFehler,
} from "./logic.js";
// CLAUSE 305 — la source `unterkunftFehlt` de la file des décisions, que
// personne ne produisait : l'entrée Unterkunft du menu portait un tiret.
export { unterkunftFehltListe, UNTERKUNFT_FALL_STUFEN, UNTERKUNFT_UNKLAR_STUFEN } from "./menue.js";
export { default as UnterkunftBereich } from "./components/UnterkunftBereich.jsx";
// WORTLAUT 322 — le veilleur qui fait tourner la Prufung sans ecran. Il se
// monte dans la coque comme ses quatre aines (Material, Fuhrpark, Kraftstoff,
// Abwesenheit) et il ne rend rien.
export { default as UnterkunftWaechter, UK_PRUEFUNG_PRAEFIX } from "./components/UnterkunftWaechter.jsx";
// CONCEPT §8 — la reevaluation ciblee, avec son historique.
export { neubewertung, neubewertungen, tankBudgetVon, unterkunftNochDa,
  AENDERUNG_TEXT, UNVERGLEICHBAR_TEXT, MOBILITAET } from "./neubewertung.js";
export { pruefungLauf, faelleAusPlan, praemissenLesen, kandidatenAuswahl, kandidatSchluessel,
  signalFuerFall, motivText, uebergangenGrund, UEBERGANGEN_TEXT, PRUEFUNG_AKTEUR,
  KANDIDAT_QUELLEN } from "./pruefung.js";
