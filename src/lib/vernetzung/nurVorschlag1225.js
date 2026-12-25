// ============================================================
//  FONCTIONS-1 · 25.12.2026 — PLANUNG UND LOHN: STANDARD IST EIN VORSCHLAG (ordre du Chef, 25.12., 13:18 ; précisé vers 14:55 : tout se règle, automatique compris).
//  Le jumeau de zwilling_nur_vorschlag (20261224019800, 20261224019900, 20261224020300 : matériel déjà prévu, location, fiche de maison et réglages → le métier), clé planung:nur_einsatzleitung_1225 : le serveur arrête ces Abläufe à 3 tant que personne n'a réglé 4 exprès (20261224020700).
//  Sans lui, l'app demandait encore le niveau 4 du Bereich, le serveur refusait, et la proposition ne se montrait nulle part.
//  Les deux listes sont celles des migrations, mot pour mot (banc : __tests__/nur-vorschlag-1225.test.js). PUR.
// ============================================================
import { schalterAn } from "../schalterKarte.js"; import { PLANUNG_NUR } from "../planungNurEl1225.js";

export const NUR_EINSATZLEITUNG_SCHALTER = PLANUNG_NUR;
export const nurVorschlagAn = (lies = schalterAn) => { try { return lies(NUR_EINSATZLEITUNG_SCHALTER) === true; } catch { return false; } };
/** Planification : le Ja vient du métier ou de l'Einsatzleitung (20261224020800). */
export const PLANUNG = Object.freeze([
  "D1.app.abwesenheitAbgleich", "D1.app.aenderungUebertragen", "D1.app.assistentPlan", "D1.app.baustelleLoeschen", "D1.app.einsatzplanungEntfernen", "D1.app.ersatzKette", "D1.app.excelImport",
  "D1.app.kastenAusstatten", "D1.app.kastenDuplizieren", "D1.app.kontingentFreigabe", "D1.app.laufendeWoche", "D1.app.materialPlanen", "D1.app.materialWoche", "D1.app.mitAutoPlanen",
  "D1.app.optimierung", "D1.app.planKonflikt", "D1.app.planMitAssistent", "D1.app.planVersand", "D1.app.schichtLoeschen", "D1.app.schichtStornieren", "D1.app.schichttausch",
  "D1.app.tagDuplizieren", "D1.app.unterkunftBedarf", "D1.app.wocheAnlegen", "D1.app.wocheKopieren", "D1.app.wochenplanAufbauen", "D1.befehle.fahrgemeinschaft", "D1.befehle.schichtAendern",
  "D1.bestaetigung.ablehnungKorrigieren", "D1.bestaetigung.abwesenheitKonflikt", "D1.bestaetigung.einsatzleitungNimmtAuf", "D1.bestaetigung.planUmbau", "D1.bestaetigung.wocheBestaetigen",
  "D1.bestaetigung.wochenprojektionSetzen", "D1.bestaetigung.wocheZuruecknehmen", "D1.durchfuehrung.fahrerAusfallKaskade", "D1.einsatzsteuerung.planPerWhatsapp",
  "D1.einsatzsteuerung.planungsregelnEinstellen", "D1.einsatzsteuerung.schichtDetailPflegen", "D1.einsatzsteuerung.steuerfall", "D1.einsatzsteuerung.wochePlanenUndSenden",
  "D1.stammdaten.wochenkontingentSetzen", "D2.projektierung.besetzung", "D2.projektierung.pflege", "D2.projektierung.planErneuern", "D2.projektierung.schichtAusPlan",
  "D2.projektierung.wochenplan", "D4.anforderungen.anforderungStellen", "D4.antraege.entfallenKaskade", "D4.antraege.tauschEntscheiden", "D4.notifications.schichtAvisEntscheiden",
  "D4.stammdaten.planungNachVertrag", "D5.autopilotPlanung.tauschImPlanEintragen", "D5.fahrgemeinschaft.neuZusammensetzen", "D5.fuhrpark.fahrzeugVorschlagUebernehmen",
  "D5.ketten.erneuerungMaterial", "D5.ketten.ersatzAbgelehnt", "D5.ketten.ersatzSchichten", "D5.ketten.ersatzVorbereiten", "D5.plan.abgelehntOhneErsatz", "D5.q2.abwesenheitErsatz",
  "D5.verhalten.abwesenheitErsatz", "D5.zustand.ausfallSchichtOffen", "D5.zwillingRegler.planGesendetNachziehen", "D5.zwillingRegler.szenarioImPlanUebernehmen", "fahrgemeinschaft.ablauf.austritt",
  "fahrgemeinschaft.ablauf.autopilot", "fahrgemeinschaft.ablauf.fahrerAusfall", "fahrgemeinschaft.ablauf.fahrten", "fahrgemeinschaft.ablauf.pflege", "fahrgemeinschaft.ablauf.probleme",
  "fahrgemeinschaft.ablauf.storno", "fahrgemeinschaft.ablauf.vorschlag", "fuhrpark.ablauf.anfrage", "fuhrpark.ablauf.austritt", "fuhrpark.ablauf.flotte", "unterkunft.ablauf.austritt",
  "unterkunft.ablauf.belegung", "unterkunft.ablauf.entscheidung", "unterkunft.ablauf.wochenplanBedarf", "unterkunft.ablauf.zuordnung"]);
/** À côté : congé, heures, avance, renouvellements, matériel déjà prévu, réglages ; celui qui dit Ja reste le même. */
export const NEBENAN = Object.freeze([
  "D1.abwesenheit.entscheiden", "D1.abwesenheit.krankAusDurchfuehrung", "D1.abwesenheit.urlaubAenderungEntscheiden", "D1.app.antragEntscheidung", "D1.app.arbzgAusnahme",
  "D1.app.istZeitEntscheiden", "D1.app.josanHandeln", "D1.app.wocheAbrechnen", "D1.app.zwilling", "D1.durchfuehrung.feststellen", "D2.projektierung.tafelAufgaben", "D4.antraege.vorschussStellen",
  "D4.rueckgaengig.schichtAvis", "D4.verwaltung.uebertragVerfall", "D4.verwaltung.urlaubAntragWirkung", "D4.zeitbefund.abwesenheitZeitraum", "D4.zeitbefund.durchfuehrungBefund",
  "D4.zeitbefund.istErfassung", "D4.zeitbefund.korrektur", "D4.zeitbefund.nachtrag", "D4.zeitbefund.namenUmhaengen", "D4.zeitbefund.praesenzQualifizieren", "D4.zeitMeldung.folge",
  "D5.antraege.tauschPruefen", "D5.durchfuehrung.gesammeltFeststellen", "D5.ketten.baustellenende", "D5.ketten.erneuerungFuehrerschein", "D5.ketten.erneuerungNachweis", "D5.ketten.erneuerungTuev",
  "D5.ketten.neuerAuftrag", "D5.leitstand.ausnahmeOption", "D5.leitstand.engpassRegelschleife", "D5.regler.szenarioUebernehmen", "D5.zustand.baustellenende", "D5.zustand.neuerAuftrag",
  "D5.zwillingRegler.ausfallVertretungRegeln", "D5.zwillingRegler.fgSzenarioUebernehmen", "D1.befehle.materialAusgabe", "material.ablauf.ausgabe", "material.ablauf.austritt",
  "material.ablauf.miete", "unterkunft.ablauf.haus", "unterkunft.ablauf.einstellungen", "fuhrpark.ablauf.einstellungen", "fahrgemeinschaft.ablauf.einstellungen"]);
const ALLE = new Set([...PLANUNG, ...NEBENAN]);
/** Cet Ablauf, ou ce Bereich seul, reste-t-il une proposition ? */
export const istNurVorschlag = (ablauf, domaene = null) => (ablauf ? ALLE.has(ablauf) || String(ablauf).startsWith("DL.") : domaene === "plan" || domaene === "res") || domaene === "lohn";
