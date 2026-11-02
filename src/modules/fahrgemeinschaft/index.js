// Fahrgemeinschaft (cahier §9, Bloc 3.2 + Konzept 07.08) — façade du module.
export {
  fahrgemeinschaftRepository, FAHRG_KEY, FAHRG_QK,
  fgVorschlagRepository, FAHRG_VORSCHLAG_KEY, vorschlaegeStand, vorschlagBereich,
  fahrgemeinschaftenRepository, FAHRGN_KEY,
  fgRegelnRepository, FAHRG_REGELN_KEY,
  fgProblemRepository, FAHRG_PROBLEM_KEY, FG_PROBLEM_EMPFAENGER,
} from "./repository.js";
export {
  freiePlaetze, ueberbelegt, fahrtenNach, maFahrtAm, doppelFahrer, fgPlanGeaendert, planEintraegeAm,
  zusammenlegungsVorschlaege, leerfahrten, fahrtFehler,
  FG_STATUS, FG_REGELN_STANDARD, fgRegelnMitStandard,
  startpunktVon, umwegKm, ersparnisRechnen, scoreRechnen, fgAnalyse,
  fgAktualitaet, fgWirksam, kraftstoffKonflikte, maFgStatusAm, rolleAufTagen,
  // 12.10.2026 · n°477 — qui est planifie sur ce chantier ce jour-la sans
  // etre de l equipage, et sans que personne d autre l emmene.
  fgNichtDabei,
  fgStatistik, fgFehler,
  // S-077 — la cascade d'une Schicht annulée sur les covoiturages du jour.
  nochGeplantNamen, fgStornoWirkung, stornoBetroffeneFgs, FG_STORNO_WIRKUNG,
  fahrtStornoWirkung, fahrtenOhneSchicht,
} from "./logic.js";
// 02.10.2026 · SMART v1 §5 — la source `fahrtNachPlanaenderung` de la file des décisions.
export { fahrtNachPlanaenderungListe, FG_LEBENDE_STATUS, FG_PLAN_MOTIFS } from "./menue.js";
export { default as FahrgemeinschaftBereich } from "./components/FahrgemeinschaftBereich.jsx";
