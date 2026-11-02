// ============================================================
//  Module antraege (sonstige) (PLAN-V2 §7-P5) — Tausch/Vorschuss + Check-in.
//  Côté MA : demander (beantragt) & pointer « ich bin vor Ort ». Côté Dispo :
//  traiter (Tausch→Einsatzleiter, Vorschuss→Lohn/GF). Le check-in alimente la
//  Pünktlichkeit de la note objective (module notation).
// ============================================================
// 26.10.2026 · P20 : SonstigeAntraegeBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 26.10.2026 · P20 : MaSonstigeAntraege non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { useSonstigeAntraege } from "./hooks.js";
export { sonstigeAntraegeRepository, sonstigeBackend, seedeDemoSonstigeAntraege, SONSTIGE_KEY } from "./repository.js";
export {
  ANTRAG_TYP, ANTRAG_STATUS, typInfo, statusInfo,
  zustaendigFuer, kannBearbeiten, nurUrlaubKrank, siehtAltAntrag, antraegeFuer, antragFehler, antraegeVon, offeneAnzahl,
  schichtStartIso, puenktlichkeit, puenktlichkeitInfo, schonEingecheckt,
  // 11.08 : l'echange qui ECRIT dans le plan — pur, donc testable.
  tauschImPlan, TAUSCH_REFUS, TAUSCH_REFUS_TEXT, naechsteFaelligkeit,
  // 05.09.2026 · decision 15 — l'accord qui chevauche une absence EN VIGUEUR
  // devient une RUECKFRAGE : la regle est pure, l'ecran la consomme.
  ueberschneidungVerdikt, RUECKFRAGE_UEBERSCHNEIDUNG,
  // 06.09.2026 · decision 37 — « la Schicht est-elle nommee ? », lue par le
  // depot ET par l'execution : une seule autorite, jamais deux copies.
  schichtBenannt,
  // 12.10.2026 · n°475 (constat VT2609 n°10) — le type d'un Urlaubsantrag se
  // GARDE en allemand et se MONTRE traduit : le decoupage sort ici, les deux
  // ecrans de l'hote le lisent.
  URLAUB_ARTEN, antragDetailTeile,
} from "./logic.js";
