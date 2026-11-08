// ============================================================
//  Module kraftstoff (PLAN-V2 §4.1 : un module par domaine, P3).
//  Surface publique : composants MA, hooks, repository, seed démo.
//  Le tableau Kraftstoff v1 (state:fuelwk) n'est pas touché — les
//  nouveautés v2 s'affichent EN PLUS, via ce module.
// ============================================================
// 26.10.2026 · P20 : KraftstoffBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as KraftstoffAnfrage } from "./components/KraftstoffAnfrage.jsx";
export { default as MeineAnfragen } from "./components/MeineAnfragen.jsx";
// 26.10.2026 · P20 : KraftstoffLeitstand non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
export { default as LeitstandZuordnung } from "./components/LeitstandZuordnung.jsx";
// Sentinelle du Tankbeleg manquant : relance 3 / 7 / 14 jours, sans clic humain.
export { default as KraftstoffWaechter } from "./components/KraftstoffWaechter.jsx";
export { default as MitAutoRecap } from "./components/MitAutoRecap.jsx";
export { default as KraftstoffAbweichungen } from "./components/KraftstoffAbweichungen.jsx";
export { useKraftstoff, useFahrzeuge, useMeineSchichten, useLeitstand, useLeitstandBadge } from "./hooks.js";
export { kraftstoffRepository, kraftstoffBackend, seedeDemoKraftstoff, FUELREQ_KEY, FUHRPARK_KEY } from "./repository.js";
export { statusInfo, belegFehlt, gesamtKm, betragVorschlag, verbrauchFuer, ocrBetragAusText, saldoAus,
  leitstandSortiert, transaktionsPhase, nachPhasen, belegFehltSeitTagen, ocrAbweichung,
  saldenListe, berichtAggregat, periodenKey, periodenLabel,
  istGenehmigt, genehmigteJeSchicht, wocheDynamisch, schichtTag,
  besondereFahrten, anfragenImZeitraum, mitAutoRecap,
  kraftstoffProBaustelle, kmDerAnfrage, betragDerAnfrage, freigabeAbweichung, freigabeAbweichungen,
  baustellenkaesten, tankbelegAutoBaustelle, tankbelegeLeitstand, pauschalKraftstoff,
  fuelPrognose,
  // S-078 — la cascade d'une annulation : un seul décodeur de schichtId,
  // et la liste des demandes devenues sans objet.
  schichtKoordinaten, gegenstandsloseAnfragen, gegenstandslosIndex,
  // CLAUSE 305 — les deux sources que la file des décisions lisait et que
  // personne ne produisait : le menu portait un tiret permanent.
  kraftstoffOffenZahl, belegeFehlenZahl, adresseHinweis } from "./logic.js";
export { erkenneBetrag } from "./ocr.js";
