// ============================================================
//  VERNETZUNG V6.plan.1 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE plan (1/6) : ABWESENHEITEN ET PLAN (25 Abläufe D1, 41 pas).
//  V6.plan.2 (2/6) : Kasten, Kontingent, Kostenmodell, Kraftstoff, LN et Portail du Mitarbeiter (25 Abläufe D1, 59 gestes).
//  Clé vernetzung:wirkung_plan_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT sous
//  la clé, dans le même morceau que les autres domaines (wirkung/index.js).
//  AUCUN déclencheur, AUCUN exécuteur dans ce sous-lot. Chaque pas reçoit son geste, plafonné à 1 avec sa raison en allemand :
//    - le plan de la semaine vit dans l'état de la fenêtre (src/legacy/App.jsx : PlanEdit, renderKasten, FinanzenView) ;
//      ce que l'écran garde dans sa fenêtre n'est jamais écrit depuis le Zwilling (règle notée en V6.verw.1d) ;
//    - décider d'une absence, d'un Antrag, d'une Urlaubsänderung, d'un Gesprächstermin : décision humaine ;
//    - ce que le Mitarbeiter fait lui-même (nachreichen, zurückziehen, bestätigen, beantragen) ;
//    - Ist-Zeiten et Urlaub verbuchen touchent les heures et la paie : V11, déclencheurs seulement, jamais un calcul ;
//    - Erlös et Rechnung : la Chefin ; ArbZG-Ausnahme : un humain ; le Josan-Assistent : un humain demande et confirme ;
//    - automatismes déjà en place (Wächter des AU, suites d'une décision, Plan-Folgen) : le Zwilling n'y ajoute rien.
//  Les dissections D1 n'ont pas de champs d'autonomie (« aucun niveau lu ») : aucune règle sûre ne s'en déduit. Les
//  sous-lots V6.plan.2–6 couvrent le reste du domaine.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";

export const D = "plan";
const FENSTER = "Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie";
const ENTSCHEID = "Diese Entscheidung trifft nur ein Mensch";
const MA = "Handlung des Mitarbeiters selbst";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const LOHN = "Berührt Stunden und Lohn: der Zwilling schreibt hier nichts";
const GELD = "Rechnung und Erlös ordnet nur die Chefin zu";
const TERMIN = "Einen Gesprächstermin legt nur ein Mensch fest";
const KRANK = "Eine Krankmeldung erfasst nur ein Mensch";
const ASSISTENT = "Beim Assistenten fragt und bestätigt ein Mensch";
const IMPORT = "Ein Import wird nur von einem Menschen angestoßen";
const LN = "Den Leistungsnachweis prüft und führt nur ein Mensch";

/** [Ablauf (sans « D1. »), pas, texte, raison] — dans l'ordre du catalogue (docs/ablaeufe-1217/KATALOG.json). */
const ZEILEN = [
  ["abwesenheit.auMahnung", "abwesenheit.auMahnungenSenden", "Fehlende AU anmahnen", SELBST],
  ["abwesenheit.auNachreichen", "abwesenheit.auNachreichen", "AU nachreichen", MA],
  ["abwesenheit.entscheiden", "abwesenheit.entscheidTor", "Über eine Abwesenheit entscheiden", ENTSCHEID],
  ["abwesenheit.entscheiden", "abwesenheit.urlaubVerbuchen", "Genehmigten Urlaub verbuchen", SELBST],
  ["abwesenheit.entscheiden", "abwesenheit.entscheidMaBenachrichtigen", "Mitarbeiter über die Entscheidung benachrichtigen", SELBST],
  ["abwesenheit.gespraechBestaetigen", "abwesenheit.gespraechTerminBestaetigen", "Gesprächstermin bestätigen", MA],
  ["abwesenheit.gespraechTermin", "abwesenheit.gespraechTerminAnlegen", "Gesprächstermin festlegen", TERMIN],
  ["abwesenheit.gespraechTermin", "abwesenheit.gespraechTerminVerschieben", "Gesprächstermin verschieben", TERMIN],
  ["abwesenheit.krankAusDurchfuehrung", "abwesenheit.krankAusDurchfuehrungAnlegen", "Krankmeldung aus der Durchführung anlegen", KRANK],
  ["abwesenheit.krankAusDurchfuehrung", "abwesenheit.krankAusDurchfuehrungZuruecknehmen", "Krankmeldung aus der Durchführung zurücknehmen", KRANK],
  ["abwesenheit.maAntragZurueckziehen", "abwesenheit.antragZurueckziehen", "Offenen Antrag zurückziehen", MA],
  ["abwesenheit.maUrlaubAenderung", "abwesenheit.urlaubAenderungBeantragen", "Änderung des Urlaubs beantragen", MA],
  ["abwesenheit.urlaubAenderungEntscheiden", "abwesenheit.urlaubAenderungAnnehmen", "Urlaubsänderung annehmen", ENTSCHEID],
  ["app.abwesenheitAbgleich", "app.abwesenheitAbgleichen", "Abwesenheiten mit dem Plan abgleichen", FENSTER],
  ["app.abwesenheitTelefon", "app.abwesenheitTelefonischErfassen", "Telefonisch gemeldete Abwesenheit erfassen", "Einen Anruf nimmt nur ein Mensch entgegen"],
  ["app.aenderungUebertragen", "app.schichtFeldSetzen", "Schichtfeld setzen", FENSTER],
  ["app.aenderungUebertragen", "app.aenderungUebertragen", "Änderung auf andere Tage übertragen", FENSTER],
  ["app.aenderungUebertragen", "app.duplizierenRueckgaengig", "Übertragung rückgängig machen", FENSTER],
  ["app.antragEntscheidung", "app.antragInPruefung", "Antrag in Prüfung nehmen", ENTSCHEID],
  ["app.antragEntscheidung", "app.antragGenehmigen", "Antrag genehmigen", ENTSCHEID],
  ["app.antragEntscheidung", "app.antragStornieren", "Antrag stornieren", ENTSCHEID],
  ["app.arbzgAusnahme", "app.arbzgAusnahmeSetzen", "ArbZG-Ausnahme setzen", "Eine Ausnahme vom Arbeitszeitgesetz setzt nur ein Mensch"],
  ["app.arbzgAusnahme", "app.schichtZelleSetzen", "Schicht eintragen", FENSTER],
  ["app.assistentMeldung", "app.assistentMeldungSenden", "Meldung über den Assistenten senden", ASSISTENT],
  ["app.assistentPlan", "app.assistentPlanSchreiben", "Einplanung über den Assistenten schreiben", ASSISTENT],
  ["app.assistentPlan", "app.assistentPlanZuruecknehmen", "Einplanung des Assistenten zurücknehmen", ASSISTENT],
  ["app.baustelleLoeschen", "app.baustellenZeileLoeschen", "Baustelle oder Zeile löschen", FENSTER],
  ["app.baustellenAdressen", "app.baustellenAdresseSetzen", "Baustellen-Adresse pflegen", "Eine Adresse kennt nur ein Mensch"],
  ["app.bestaetigungRuecknahme", "app.waBestaetigungZuruecknehmen", "Bestätigung zurücknehmen", "Eine Bestätigung nimmt nur ein Mensch zurück"],
  ["app.einsatzplanungEntfernen", "app.einsatzplanungEntfernen", "Gesamte Einsatzplanung entfernen", "Entfernt die ganze Planung: nur von Hand"],
  ["app.erloesZuordnen", "app.rechnungsNrAmKastenSetzen", "Rechnungsnummer am Kasten setzen", GELD],
  ["app.erloesZuordnen", "app.rechnungsVorschlagUebernehmen", "Rechnungsvorschlag übernehmen", GELD],
  ["app.erloesZuordnen", "app.leistungszeitraumSetzen", "Leistungszeitraum setzen", GELD],
  ["app.erloesZuordnen", "app.leistungszeitraumZuruecksetzen", "Leistungszeitraum zurücksetzen", GELD],
  ["app.ersatzKette", "app.ersatzSchichtUebernehmen", "Ersatz über die Ersatzkette einplanen", FENSTER],
  ["app.ersterStart", "app.leerStarten", "Ohne Daten starten", "Die Einrichtung der App macht nur ein Mensch"],
  ["app.ersterStart", "app.planFolgenAbleiten", "Folgen des Plans ableiten", SELBST],
  ["app.excelImport", "app.sharepointImportieren", "Wochenplan aus SharePoint importieren", IMPORT],
  ["app.excelImport", "app.excelImportieren", "Wochenplan aus Excel importieren", IMPORT],
  ["app.excelImport", "app.planFolgenAbleiten", "Folgen des Plans ableiten", SELBST],
  ["app.istZeitEntscheiden", "app.istZeitBestaetigen", "Gemeldete Ist-Zeit bestätigen", LOHN],
  // V6.plan.2 — Kasten, Kontingent, Kostenmodell, Kraftstoff, LN, Portail du Mitarbeiter (25 Abläufe, 60 pas ; schichtZelleSetzen
  // figure deux fois dans kontingentFreigabe : un seul geste)
  ["app.josanHandeln", "app.josanTuerHandeln", "Josan im Plan handeln lassen", ASSISTENT],
  ["app.kastenAusstatten", "app.kastenHinweisSetzen", "Hinweis am Baustellenkasten setzen", FENSTER],
  ["app.kastenAusstatten", "app.schichtenAnlegen", "Schichten im Kasten anlegen", FENSTER],
  ["app.kastenAusstatten", "app.sollbesetzungSpeichern", "Sollbesetzung speichern", FENSTER],
  ["app.kastenAusstatten", "app.schichtZusatzSetzen", "Zusatz einer Schicht setzen", FENSTER],
  ["app.kastenDuplizieren", "app.kastenDuplizieren", "Baustellenkasten duplizieren", FENSTER],
  ["app.kastenDuplizieren", "app.baustellenNameSetzen", "Baustellennamen setzen", FENSTER],
  ["app.kontingentFreigabe", "app.schichtZelleSetzen", "Schicht eintragen", FENSTER],
  ["app.kontingentFreigabe", "app.kontingentFreigeben", "Vertrags-Kontingent freigeben", "Das Vertrags-Kontingent gibt nur ein Mensch frei"],
  ["app.kostenmodell", "app.pauschaleAnlegen", "Pauschale anlegen", GELD],
  ["app.kostenmodell", "app.pauschaleEntfernen", "Pauschale entfernen", GELD],
  ["app.kostenmodell", "app.margeZielSetzen", "Marge-Ziel setzen", GELD],
  ["app.kraftstoffAuswertung", "app.kraftstoffParameterSetzen", "Kraftstoff-Parameter setzen", "Die Parameter der Auswertung setzt nur ein Mensch"],
  ["app.kraftstoffAuswertung", "app.kraftstoffWocheBerechnen", "Kraftstoff einer Woche berechnen", FENSTER],
  ["app.kraftstoffAuswertung", "app.tankbelegZuordnen", "Tankbeleg zuordnen", FENSTER],
  ["app.kraftstoffAuswertung", "app.tankbelegZuordnungAufheben", "Zuordnung eines Tankbelegs aufheben", FENSTER],
  ["app.kraftstoffWoche", "app.kraftstoffWochenBerechnen", "Kraftstoff der Wochen nachrechnen", FENSTER],
  ["app.krankmeldung", "app.krankmeldungBestaetigen", "Krankmeldung bestätigen", KRANK],
  ["app.laufendeWoche", "app.laufendeWocheAnlegen", "Laufende Woche beim Start ergänzen", SELBST],
  ["app.laufendeWoche", "app.planFolgenAbleiten", "Folgen des Plans ableiten", SELBST],
  ["app.lnDossier", "app.lnDossierPhaseSetzen", "Phase des LN-Dossiers setzen", LN],
  ["app.lnDossier", "app.lnDossierPhaseZuruecknehmen", "Phase des LN-Dossiers zurücknehmen", LN],
  ["app.lnEskalation", "koordination.aufgabeStatusSetzen", "Status einer Aufgabe setzen", "Eine Aufgabe erledigt nur ein Mensch"],
  ["app.lnKlassisch", "app.lnSakraAnschreiben", "Sakra zum Leistungsnachweis anschreiben", LN],
  ["app.lnKlassisch", "app.lnGeprueft", "Leistungsnachweis als geprüft markieren", LN],
  ["app.lnKlassisch", "app.lnAkzeptanzZuruecknehmen", "Akzeptanz eines Leistungsnachweises zurücknehmen", LN],
  ["app.lnKlassisch", "app.lnHakenSetzen", "Haken „ohne LN“ setzen", LN],
  ["app.maAntragSonstige", "app.gespraechAnfragen", "Gespräch anfragen", MA],
  ["app.maAntragSonstige", "app.sonstigenAntragStellen", "Sonstigen Antrag stellen", MA],
  ["app.maAntragSonstige", "app.vorschussBeantragen", "Vorschuss beantragen", MA],
  ["app.maAntragSonstige", "app.schichttauschAnfragen", "Schichttausch anfragen", MA],
  ["app.maDispoChat", "app.dispoMitteilungenGelesen", "Mitteilungen der Disposition als gelesen markieren", MA],
  ["app.maDispoChat", "app.dispoNachrichtSenden", "Nachricht an die Disposition senden", MA],
  ["app.maDispoChat", "app.dispoNachrichtBearbeiten", "Nachricht an die Disposition bearbeiten", MA],
  ["app.maDispoChat", "app.dispoNachrichtLoeschen", "Nachricht an die Disposition löschen", MA],
  ["app.maErsteinrichtung", "app.ersteinrichtungAbschliessen", "Ersteinrichtung abschließen", MA],
  ["app.maErsteinrichtung", "app.ersteinrichtungUeberspringen", "Ersteinrichtung überspringen", MA],
  ["app.maFahrgemeinschaft", "app.fgEmpfangBestaetigen", "Fahrgemeinschaft bestätigen", MA],
  ["app.maFahrgemeinschaft", "app.fgZusageZurueckziehen", "Zusage zur Fahrgemeinschaft zurückziehen", MA],
  ["app.maFahrgemeinschaft", "app.fgMitfahrtAbsagen", "Mitfahrt absagen", MA],
  ["app.maFahrgemeinschaft", "app.fgProblemMelden", "Problem der Fahrgemeinschaft melden", MA],
  ["app.maFahrzeug", "app.panneMelden", "Panne melden", MA],
  ["app.maFahrzeug", "app.fahrzeugAnfragen", "Fahrzeug anfragen", MA],
  ["app.maKrank", "app.krankMelden", "Krank melden", MA],
  ["app.maMaterialNichtErhalten", "app.materialNichtErhaltenMelden", "Material nicht erhalten melden", MA],
  ["app.maNachweise", "app.nachweisHinterlegen", "Eigenen Nachweis hinterlegen", MA],
  ["app.maNachweise", "app.eigenenNachweisEntfernen", "Eigenen Nachweis entfernen", MA],
  ["app.maProfilPflegen", "app.startpunktAendern", "Startpunkt ändern", MA],
  ["app.maProfilPflegen", "app.telefonAendern", "Telefonnummer ändern", MA],
  ["app.maProfilPflegen", "app.geburtstagSetzen", "Geburtstag setzen", MA],
  ["app.maProfilPflegen", "app.notfallkontaktSetzen", "Notfallkontakt setzen", MA],
  ["app.maProfilPflegen", "app.maProfilfotoAendern", "Profilfoto ändern", MA],
  ["app.maProfilPflegen", "app.maProfilfotoEntfernen", "Profilfoto entfernen", MA],
  ["app.maProfilPflegen", "app.maPasswortAendern", "Passwort ändern", MA],
  ["app.maSchichtAntwort", "app.schichtBestaetigenAusGlocke", "Schicht aus der Glocke bestätigen", MA],
  ["app.maSchichtAntwort", "app.schichtAblehnenAusGlocke", "Schicht aus der Glocke ablehnen", MA],
  ["app.maUnterkunftProblem", "app.unterkunftProblemMelden", "Unterkunft-Problem melden", MA],
  ["app.maUrlaub", "app.urlaubBeantragen", "Urlaub beantragen", MA],
  ["app.maVerfuegbarkeit", "app.verfuegbarkeitUmschalten", "Verfügbarkeit melden", MA],
];

export const PLAN_GESTEN = Object.freeze(ZEILEN.map(([ablauf, schritt, text, grund]) => Object.freeze({
  id: `pl.${ablauf}.${schritt.slice(schritt.indexOf(".") + 1)}`, ablauf: `D1.${ablauf}`, schritt, text,
  entwurf: () => ({}), deckel: 1, deckelGrund: grund })));
export const PLAN_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of PLAN_GESTEN) gesteRegistrieren(g);
}
