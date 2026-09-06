// ============================================================
//  Module antraege (sonstige) (PLAN-V2 §7-P5) — Tausch/Vorschuss + Check-in.
//  Côté MA : demander (beantragt) & pointer « ich bin vor Ort ». Côté Dispo :
//  traiter (Tausch→Einsatzleiter, Vorschuss→Lohn/GF). Le check-in alimente la
//  Pünktlichkeit de la note objective (module notation).
// ============================================================
export { default as SonstigeAntraegeBereich } from "./components/SonstigeAntraegeBereich.jsx";
export { default as MaSonstigeAntraege } from "./components/MaSonstigeAntraege.jsx";
export { useSonstigeAntraege } from "./hooks.js";
export { sonstigeAntraegeRepository, sonstigeBackend, seedeDemoSonstigeAntraege, SONSTIGE_KEY } from "./repository.js";
export {
  ANTRAG_TYP, ANTRAG_STATUS, typInfo, statusInfo,
  zustaendigFuer, kannBearbeiten, antraegeFuer, antragFehler, antraegeVon, offeneAnzahl,
  schichtStartIso, puenktlichkeit, puenktlichkeitInfo, schonEingecheckt,
  // 11.08 : l'echange qui ECRIT dans le plan — pur, donc testable.
  tauschImPlan, TAUSCH_REFUS, TAUSCH_REFUS_TEXT, naechsteFaelligkeit,
  // 05.09.2026 · decision 15 — l'accord qui chevauche une absence EN VIGUEUR
  // devient une RUECKFRAGE : la regle est pure, l'ecran la consomme.
  ueberschneidungVerdikt, RUECKFRAGE_UEBERSCHNEIDUNG,
  // 06.09.2026 · decision 37 — « la Schicht est-elle nommee ? », lue par le
  // depot ET par l'execution : une seule autorite, jamais deux copies.
  schichtBenannt,
} from "./logic.js";
