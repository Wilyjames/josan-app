// Unterkunft (cahier §9, Bloc 3.1 + Konzept 07.08) — façade du module.
export {
  unterkunftRepository, UNTERKUNFT_KEY, UNTERKUNFT_QK,
  unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY,
  unterkunftVertragRepository, UNTERKUNFT_VERTRAG_KEY,
  unterkunftZahlungRepository, UNTERKUNFT_ZAHLUNG_KEY,
  unterkunftRegelnRepository, UNTERKUNFT_REGELN_KEY,
  unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER,
} from "./repository.js";
export {
  belegungAm, auslastungAm, maUnterkunftAm, kostenJeKopf,
  verschwendung, doppelBelegungen, unterkunftFehler, deckt,
  // 05.09.2026 · S53 — la même tête dans DEUX maisons les mêmes nuits.
  selbeKopf, hausKonflikte, hausWarnungText, hausKonfliktSatz,
  unterkunftFuerBaustelle, tagVorher, aktivAb, monateVon, zahlungsStand,
  UNTERKUNFT_STATUS, UNTERKUNFT_TYPEN, ZAHLUNG_STATUS, VERTRAG_ZYKLEN,
  REGELN_STANDARD, regelnMitStandard, zeitraumUeberlappt, naechteImMonat,
  kapazitaetsBilanz, unterkunftStatus, maBedarfStufe, bedarfJeBaustelle,
  maHausStatus, unterkunftPasstZuBaustelle, vertragAktivAm, sollKostenMonat, sollIstLeerstand,
  vertragsZeitraum, vertragsEndeAm, vertragsHinweis,
  kostenProNacht, aufteilungJeBaustelle, zahlungStatus, zahlungDifferenz,
  kuendigungsDeadline, zuordnungFehler, vertragFehler, zahlungFehler,
} from "./logic.js";
export { default as UnterkunftBereich } from "./components/UnterkunftBereich.jsx";
