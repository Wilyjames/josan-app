// ============================================================
//  VERNETZUNG V6.plan.1 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE plan (1/6) : ABWESENHEITEN ET PLAN (25 Abläufe D1, 41 pas).
//  V6.plan.2 (2/6) : Kasten, Kontingent, Kostenmodell, Kraftstoff, LN et Portail du Mitarbeiter (25 Abläufe D1, 59 gestes).
//  V6.plan.3 (3/6) : Material, Rechnungen, Zugang, Versand, Schichten, Schreibrechte, Abrechnung (25 Abläufe D1, 51 gestes).
//  V6.plan.4 (4/6) : Wochenplan, Zugänge, Befehle, Bestätigung, Durchführung (25 Abläufe D1, 50 gestes). La relance des
//  Unbestätigte passe par WhatsApp et les Mitteilungen de la vue (la porte `erinnern` ne monte que l'échelon) : à 1 elle aussi.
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
//  V6.plan.5–6 (5/6, 6/6) : Anforderungen, Einsatzsteuerung, Koordination, Anträge (31 Abläufe, 70 gestes) ; UN déclencheur :
//  le rappel d'une Anforderung en retard (≤ 3, une proposition par jour de Berlin). Le Tausch reste humain : la propriétaire
//  n'a pas libéré le Tausch automatique (TAUSCH_AUTO_FREIGEGEBEN = false, tauschAuto.js) — rien ne le contourne ici.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { ausloeserRegistrieren, wirkungKarteLesen } from "../lauf.js";
import { zugangTuerGesten } from "./zugangTuer.js";   // V9a : les Zugänge par lib/adminTuer.js, sous sa clé (AUS)
import { ADMIN_TUER_SCHALTER } from "../../adminTuer.js";
import { anforderungenRepository } from "../../../modules/anforderungen/anforderungen.js";
import { anforderungZeile } from "../../../modules/anforderungen/dispoAnsicht.js";
import { berlinTag } from "../../dates.js";
import { KONFLIKT_WEG_AUSLOESER, KONFLIKT_WEG_SCHALTER } from "./konfliktWeg1225.js"; import { ABGLEICH_AUSLOESER, ABGLEICH_GESTE } from "./abwesendMitJa1225.js"; import { NUR_EINSATZLEITUNG_SCHALTER } from "../nurVorschlag1225.js";   // Concept 1 n° 6 (25.12.) : sous sa clé (AUS)
import { PLAN_REPRISE, PLAN_REPRISE_R2 } from "./planReprise.js";
import { ERSATZ_GESTE, ERSATZ_STUFE_SCHALTER } from "./planErsatz1224.js";   // T5 lot 6 (24.12.) : clé zwilling:ersatz_stufe_1224 AUS → rien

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
  ["app.demoLadenModule", "app.demoLadenModule", "Demo laden — Module säen", FENSTER],   // C2-ROUGES p14 (22.12.2026) : pas trouvé à la relecture intégrale de D1 (488 gestes), plafond 1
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
  ["app.josanHandeln", "app.josanTuerHandeln", "Wily im Plan handeln lassen", ASSISTENT],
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
  // V6.plan.3 — Material, Rechnungen, Zugang, Versand, Schichten, Schreibrechte, Abrechnung (25 Abläufe, 51 pas)
  ["app.manuelleRechnung", "app.manuelleRechnungBezahltUmschalten", "Manuelle Rechnung bezahlt/offen umschalten", GELD],
  ["app.manuelleRechnung", "app.manuelleRechnungEntfernen", "Manuelle Rechnung entfernen", GELD],
  ["app.materialLager", "app.inventarArtikelSpeichern", "Lager-Artikel speichern", "Den Bestand zählt nur ein Mensch"],
  ["app.materialLager", "app.verbrauchsartSetzen", "Verbrauchsart setzen", FENSTER],
  ["app.materialLager", "app.materialVerbrauchBuchen", "Materialverbrauch buchen", FENSTER],
  ["app.materialLager", "app.materialVerbrauchZuruecknehmen", "Materialverbrauch zurücknehmen", FENSTER],
  ["app.materialLager", "app.stornoMaterialPositionEntfernen", "Stornierte Materialposition entfernen", FENSTER],
  ["app.materialPlanen", "app.materialPositionHinzufuegen", "Materialposition hinzufügen", FENSTER],
  ["app.materialPlanen", "app.materialPositionSetzen", "Materialposition setzen", FENSTER],
  ["app.materialPlanen", "app.materialPositionLoeschen", "Materialposition löschen", FENSTER],
  ["app.materialWoche", "app.materialPositionHinzufuegen", "Materialposition hinzufügen", FENSTER],
  ["app.materialWoche", "app.materialPositionAendern", "Materialposition ändern", FENSTER],
  ["app.materialWoche", "app.materialPositionLoeschen", "Materialposition löschen", FENSTER],
  ["app.materialWoche", "app.materialTagesNachrichtSenden", "Tagesnachricht zum Material senden", "Eine Nachricht an das Team schreibt nur ein Mensch"],
  ["app.maZeitMeldung", "app.zeitMeldungEinreichen", "Tag nachmelden oder Stunden reklamieren", MA],
  ["app.meinZugang", "app.kontoInfoSpeichern", "Eigene Kontodaten speichern", "Pflege des eigenen Zugangs: nur von Hand"],
  ["app.meinZugang", "app.dispoProfilfotoHochladen", "Eigenes Profilfoto hochladen", "Pflege des eigenen Zugangs: nur von Hand"],
  ["app.meinZugang", "app.dispoProfilfotoEntfernen", "Eigenes Profilfoto entfernen", "Pflege des eigenen Zugangs: nur von Hand"],
  ["app.mitarbeiterUmbenennen", "app.mitarbeiterUmbenennen", "Mitarbeiter umbenennen", "Einen Namen ändert nur ein Mensch"],
  ["app.mitAutoPlanen", "app.mitAutoSetzen", "Spalte „mit Auto“ setzen", FENSTER],
  ["app.nachweisVerwaltung", "app.nachweisLoeschen", "Nachweis eines Mitarbeiters löschen", "Braucht einen Grund von einem Menschen"],
  ["app.optimierung", "app.optimierungAblehnen", "Optimierungs-Vorschlag ablehnen", ENTSCHEID],
  ["app.passwortAendern", "app.passwortAendern", "Eigenes Passwort ändern", "Pflege des eigenen Zugangs: nur von Hand"],
  ["app.personEntfernen", "app.zelleLeeren", "Mitarbeiter aus der Schicht entfernen", FENSTER],
  ["app.personEntfernen", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.planKonflikt", "app.planKonfliktEntscheiden", "Gleichzeitige Planänderung entscheiden", ENTSCHEID],
  ["app.planMitAssistent", "app.baremStrategieWaehlen", "Planungs-Strategie wählen", ASSISTENT],
  ["app.planMitAssistent", "app.adressenErfassen", "Adressen für die Planung erfassen", ASSISTENT],
  ["app.planMitAssistent", "app.teamVomVortag", "Team vom Vortag übernehmen", FENSTER],
  ["app.planMitAssistent", "app.planungsassistentRelais", "Planungsassistent weiterleiten", ASSISTENT],
  ["app.planMitAssistent", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.planVersand", "app.waPlanAnAlleSenden", "Wochenplan per WhatsApp an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.planVersand", "app.waSendezeitSetzen", "Sendezeit des Wochenplans setzen", "Den Plan schickt nur ein Mensch an alle"],
  ["app.rechnungManuell", "app.rechnungManuellErfassen", "Rechnung manuell erfassen", GELD],
  ["app.rechnungRegister", "app.rechnungsausgangImportieren", "Rechnungsausgang laden", GELD],
  ["app.rechnungRegister", "app.rechnungsausgangEntfernen", "Rechnungsausgang entfernen", GELD],
  ["app.schichtLoeschen", "app.schichtLoeschen", "Schicht löschen", FENSTER],
  ["app.schichtLoeschen", "app.duplizierenRueckgaengig", "Duplizieren rückgängig machen", FENSTER],
  ["app.schichtStornieren", "app.schichtStatusSetzen", "Schicht-Status setzen oder stornieren", FENSTER],
  ["app.schichttausch", "app.schichttauschEintragen", "Genehmigten Schichttausch eintragen", FENSTER],
  ["app.schreibrechte", "app.schreibrechtUmschalten", "Schreibrecht je Bereich umschalten", "Rechte ändert nur ein Mensch"],
  ["app.schreibrechte", "app.schreibrechteStandard", "Schreibrechte auf Standard setzen", "Rechte ändert nur ein Mensch"],
  ["app.tagDuplizieren", "app.tagDuplizieren", "Tag duplizieren", FENSTER],
  ["app.tagDuplizieren", "app.duplizierenRueckgaengig", "Duplizieren rückgängig machen", FENSTER],
  ["app.tagDuplizieren", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.unterkunftBedarf", "app.unterkunftNoetigMarkieren", "Unterkunft nötig markieren", FENSTER],
  ["app.unterkunftBedarf", "app.unterkunftSucheBeauftragen", "Unterkunftssuche beauftragen", FENSTER],
  ["app.unterkunftBedarf", "app.fallBeantworten", "Fall der Unterkunft beantworten", ENTSCHEID],
  ["app.wocheAbrechnen", "app.wocheAbrechnen", "Woche abrechnen", LOHN],
  ["app.wocheAnlegen", "app.wocheAnlegen", "Woche anlegen", FENSTER],
  ["app.wocheAnlegen", "app.planFolgenAbleiten", "Folgen des Plans ableiten", SELBST],
  // V6.plan.4 — Wochenplan, Zugänge, Befehle, Bestätigung, Durchführung (25 Abläufe, 50 pas)
  ["app.wocheKopieren", "app.wocheKopieren", "Woche in die Folgewoche kopieren", FENSTER],
  ["app.wocheKopieren", "app.planFolgenAbleiten", "Folgen des Plans ableiten", SELBST],
  ["app.wocheKopieren", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.wochenplanAufbauen", "app.wocheAnlegen", "Woche anlegen", FENSTER],
  ["app.wochenplanAufbauen", "app.kastenAnlegen", "Baustellenkasten anlegen", FENSTER],
  ["app.wochenplanAufbauen", "app.baustellenNameSetzen", "Baustellennamen setzen", FENSTER],
  ["app.wochenplanAufbauen", "app.baustellenAdresseSetzen", "Baustellen-Adresse setzen", FENSTER],
  ["app.wochenplanAufbauen", "app.tagAktivieren", "Tag aktivieren", FENSTER],
  ["app.wochenplanAufbauen", "app.schichtFeldSetzen", "Schichtfeld setzen", FENSTER],
  ["app.wochenplanAufbauen", "app.kundeMerken", "Kunden merken", FENSTER],
  ["app.wochenplanAufbauen", "app.personenZeileHinzufuegen", "Personenzeile hinzufügen", FENSTER],
  ["app.wochenplanAufbauen", "app.schichtZelleSetzen", "Schicht eintragen", FENSTER],
  ["app.wochenplanAufbauen", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["app.zugangEntziehen", "app.zugangAktivUmschalten", "Zugang aktivieren oder deaktivieren", "Zugänge und Rollen vergibt nur ein Mensch"],
  ["app.zugangEntziehen", "app.zugangLoeschen", "Zugang löschen", "Zugänge und Rollen vergibt nur ein Mensch"],
  ["app.zugangVergeben", "app.zugangEinladen", "Zugang einladen", "Zugänge und Rollen vergibt nur ein Mensch"],
  ["app.zugangVergeben", "app.rollenSpeichern", "Rollen speichern", "Zugänge und Rollen vergibt nur ein Mensch"],
  ["app.zugangVergeben", "app.passwortZuruecksetzen", "Passwort zurücksetzen", "Zugänge und Rollen vergibt nur ein Mensch"],
  ["app.zwilling", "app.zwillingUebernehmen", "Durchgespielten Plan übernehmen", "Den durchgespielten Plan übernimmt nur ein Mensch"],
  ["app.zwilling", "app.zwillingFertig", "Durchspielen beenden", FENSTER],
  ["app.zwilling", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["befehle.durchfuehrung", "befehle.durchfuehrungAbschliessen", "Durchführung feststellen", LOHN],
  ["befehle.fahrgemeinschaft", "befehle.fahrgemeinschaftBestaetigen", "Fahrgemeinschafts-Vorschlag entscheiden", ENTSCHEID],
  ["befehle.materialAusgabe", "befehle.materialAusgeben", "Material ausgeben", "Befehl ohne Aufrufer in der App: der Zwilling ruft ihn nicht als Erster auf"],
  ["befehle.nachtragEinreichen", "befehle.nachtragEinreichen", "Nachtrag einreichen", "Ein Nachtrag ist Geld: nur von Hand"],
  ["befehle.nachtragEntscheiden", "befehle.nachtragEntscheiden", "Nachtrag entscheiden", "Ein Nachtrag ist Geld: nur von Hand"],
  ["befehle.schichtAendern", "befehle.schichtAendern", "Einsatztabelle per Befehl ändern", "Befehl ohne Aufrufer in der App: der Zwilling ruft ihn nicht als Erster auf"],
  ["befehle.tankAnfrage", "befehle.tankAnfrageEinreichen", "Kraftstoff-Anfrage einreichen", "Befehl ohne Aufrufer in der App: der Zwilling ruft ihn nicht als Erster auf"],
  ["bestaetigung.ablehnungKorrigieren", "bestaetigung.ablehnungKorrigieren", "Abgelehnte Schicht nachträglich bestätigen", "Eine Antwort des Mitarbeiters korrigiert nur ein Mensch"],
  ["bestaetigung.abwesenheitKonflikt", "bestaetigung.abwesenheitAbgleichen", "Abwesenheit mit bestätigten Zuweisungen abgleichen", SELBST],
  ["bestaetigung.abwesenheitKonflikt", "bestaetigung.planungsfallErledigen", "Planungsfall erledigen", ENTSCHEID],
  ["bestaetigung.einsatzleitungNimmtAuf", "bestaetigung.rueckmeldungErfassen", "Rückmeldung erfassen", "Eine Antwort per WhatsApp oder Telefon nimmt nur ein Mensch auf"],
  ["bestaetigung.einsatzleitungNimmtAuf", "bestaetigung.rueckmeldungValidieren", "Rückmeldung validieren", "Eine Antwort per WhatsApp oder Telefon nimmt nur ein Mensch auf"],
  ["bestaetigung.einsatzleitungNimmtAuf", "bestaetigung.rueckmeldungZuruecknehmen", "Rückmeldung zurücknehmen", "Eine Antwort per WhatsApp oder Telefon nimmt nur ein Mensch auf"],
  ["bestaetigung.erinnern", "bestaetigung.alleErinnern", "Unbestätigte erinnern", "Die Erinnerung geht über WhatsApp und die Mitteilungen der Ansicht: nur von Hand"],
  ["bestaetigung.erinnerungMitteilungenAblegen", "bestaetigung.erinnerungMitteilungenAblegen", "Erinnerungs-Mitteilungen ablegen (Glocke)", SELBST],   // C2-ROUGES p14 (22.12.2026) : pas trouvé à la relecture intégrale de D1 (488 gestes), plafond 1
  ["bestaetigung.maAntwortet", "bestaetigung.schichtBeantworten", "Schicht beantworten", MA],
  ["bestaetigung.planUmbau", "bestaetigung.bloeckeVerschieben", "Bestätigungen dem Umbau folgen lassen", SELBST],
  ["bestaetigung.umbenennen", "bestaetigung.namenUmhaengen", "Bestätigungen beim Umbenennen mitnehmen", SELBST],
  ["bestaetigung.wocheBestaetigen", "bestaetigung.wocheBestaetigen", "Ganze Woche bestätigen", MA],
  ["bestaetigung.wocheBestaetigen", "bestaetigung.wochenprojektionNachWoche", "Wochen-Projektion nach „Ganze Woche bestätigen“ setzen", SELBST],   // C2-ROUGES p14 (22.12.2026) : pas trouvé à la relecture intégrale de D1 (488 gestes), plafond 1
  ["bestaetigung.wocheZuruecknehmen", "bestaetigung.wocheZuruecknehmen", "Wochenbestätigung zurücknehmen", "Eine Bestätigung nimmt nur ein Mensch zurück"],
  ["bestaetigung.wochenprojektionSetzen", "bestaetigung.wochenprojektionSetzen", "Wochen-Projektion nach der Antwort setzen oder entfernen", SELBST],   // C2-ROUGES p14 (22.12.2026) : pas trouvé à la relecture intégrale de D1 (488 gestes), plafond 1
  ["durchfuehrung.fahrerAusfallKaskade", "durchfuehrung.fahrerAusfallKaskade", "Fahrer der Fahrgemeinschaft als ausgefallen markieren", SELBST],
  ["durchfuehrung.feststellen", "durchfuehrung.durchgefuehrtFesthalten", "Durchführung festhalten", LOHN],
  ["durchfuehrung.feststellen", "durchfuehrung.feststellungZuruecknehmen", "Feststellung zurücknehmen", LOHN],
  ["durchfuehrung.feststellen", "durchfuehrung.lnKlaerungBeantworten", "LN-Klärung beantworten", LN],
  ["durchfuehrung.feststellen", "durchfuehrung.fahrerZurueckKaskade", "Fahrer wieder als anwesend führen", SELBST],
  ["durchfuehrung.praesenzKontrolle", "durchfuehrung.anwesenheitSetzen", "Anwesenheit setzen", "Die Anwesenheit stellt nur ein Mensch vor Ort fest"],
  ["durchfuehrung.praesenzKontrolle", "durchfuehrung.situationBestaetigen", "Situation bestätigen", "Die Anwesenheit stellt nur ein Mensch vor Ort fest"],
  ["durchfuehrung.praesenzKontrolle", "durchfuehrung.kontrolleAbschliessen", "Präsenz-Kontrolle abschließen", "Die Anwesenheit stellt nur ein Mensch vor Ort fest"],
  ["durchfuehrung.praesenzKontrolle", "durchfuehrung.kontrolleWiederOeffnen", "Präsenz-Kontrolle wieder öffnen", "Die Anwesenheit stellt nur ein Mensch vor Ort fest"],
  ["durchfuehrung.sakraMeldung", "durchfuehrung.sakraMelden", "Team vom Handy melden", MA],
  // V6.plan.5 — Anforderungen, Einsatzsteuerung, Koordination ; V6.plan.6 — Anträge (Schichttausch, Check-in) (31 Abläufe, 70 pas)
  ["D4.anforderungen.anforderungStellen", "anforderungen.anforderungStellen", "Anforderung an Mitarbeiter stellen", "Was angefordert wird, entscheidet nur ein Mensch"],
  ["D4.anforderungen.anforderungStellen", "anforderungen.anforderungErinnern", "Überfällige Anforderung erinnern", "Eine weitere Erinnerung schickt der Zwilling nur nach Ja"],
  ["D4.anforderungen.anforderungStellen", "anforderungen.anforderungZurueckziehen", "Anforderung zurückziehen", "Braucht einen Grund von einem Menschen"],
  ["D4.anforderungen.fuerDichBeantworten", "anforderungen.anforderungBeantworten", "Anforderung beantworten", MA],
  ["D4.antraege.tauschBeantragen", "antraege.antragStellen", "Schichttausch beantragen", MA],
  ["D4.antraege.tauschBeantragen", "antraege.tauschZurueckziehen", "Schichttausch zurückziehen", MA],
  ["D4.antraege.tauschKollegeZusage", "antraege.tauschKollegeAntwort", "Zusage zum Schichttausch geben", MA],
  ["D4.antraege.tauschEntscheiden", "antraege.tauschEntscheiden", "Schichttausch entscheiden", "Den Tausch entscheidet ein Mensch (automatischer Tausch von der Eigentümerin nicht freigegeben)"],
  ["D4.antraege.tauschEntscheiden", "antraege.tauschUmsetzen", "Schichttausch im Plan eintragen", "Den Tausch entscheidet ein Mensch (automatischer Tausch von der Eigentümerin nicht freigegeben)"],
  ["D4.antraege.antragKorrigieren", "antraege.genehmigungZuruecknehmen", "Genehmigung zurücknehmen", ENTSCHEID],
  ["D4.antraege.entfallenKaskade", "antraege.antraegeEntfallen", "Anträge entfallen lassen", SELBST],
  ["D4.antraege.checkin", "antraege.checkinBuchen", "Check-in buchen", MA],
  ["D4.antraege.checkin", "antraege.statusMelden", "Status am Schichttag melden", MA],
  ["D4.antraege.checkinKorrigieren", "antraege.checkinKorrigieren", "Check-in korrigieren", LOHN],
  ["einsatzsteuerung.entfernungsMatrix", "einsatzsteuerung.adressenErfassen", "Adressen erfassen", "Eine Adresse kennt nur ein Mensch"],
  ["einsatzsteuerung.entfernungsMatrix", "einsatzsteuerung.distanzenVeralten", "Entfernungen als veraltet markieren", SELBST],
  ["einsatzsteuerung.entfernungsMatrix", "einsatzsteuerung.matrixFuellen", "Entfernungsmatrix füllen", "Die Berechnung startet ein Mensch (Kartendienst, Kontingent)"],
  ["einsatzsteuerung.entfernungsMatrix", "einsatzsteuerung.distanzKorrigieren", "Entfernung korrigieren", "Eine Entfernung korrigiert nur ein Mensch"],
  ["einsatzsteuerung.mitarbeiterUmbenannt", "einsatzsteuerung.waOhneUmbenennen", "Sendeliste bei Umbenennung nachziehen", SELBST],
  ["einsatzsteuerung.planPerWhatsapp", "einsatzsteuerung.planPerWhatsappGesendetMarkieren", "Plan als per WhatsApp gesendet markieren", "Den Plan schickt nur ein Mensch an alle"],
  ["einsatzsteuerung.planungsregelnEinstellen", "einsatzsteuerung.strategieWaehlen", "Planungsstrategie wählen", "Planungsregeln setzt nur ein Mensch"],
  ["einsatzsteuerung.planungsregelnEinstellen", "einsatzsteuerung.baremSpeichern", "Gewichtung speichern", "Planungsregeln setzt nur ein Mensch"],
  ["einsatzsteuerung.planungsregelnEinstellen", "einsatzsteuerung.relaisSchicken", "Planung weiterleiten", ASSISTENT],
  ["einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.kastenEigentumSetzen", "Eigentum des Kastens setzen", FENSTER],
  ["einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.kastenKundeSetzen", "Kunden des Kastens setzen", FENSTER],
  ["einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.schichtKontaktPflegen", "Kontakt der Schicht pflegen", FENSTER],
  ["einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.materialStatusSetzen", "Material-Status setzen", FENSTER],
  ["einsatzsteuerung.schichtDetailPflegen", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["einsatzsteuerung.steuerfall", "einsatzsteuerung.fallBeantworten", "Steuerfall beantworten", ENTSCHEID],
  ["einsatzsteuerung.steuerfall", "einsatzsteuerung.fallAntwortZuruecknehmen", "Antwort auf den Steuerfall zurücknehmen", ENTSCHEID],
  ["einsatzsteuerung.wochePlanenUndSenden", "einsatzsteuerung.importBestaetigen", "Import bestätigen", IMPORT],
  ["einsatzsteuerung.wochePlanenUndSenden", "einsatzsteuerung.kastenAusSatzAnlegen", "Kasten aus einem Satz anlegen", FENSTER],
  ["einsatzsteuerung.wochePlanenUndSenden", "einsatzsteuerung.zelleNameWaehlen", "Namen in der Zelle wählen", FENSTER],
  ["einsatzsteuerung.wochePlanenUndSenden", "einsatzsteuerung.planAnAlleSenden", "Plan an alle senden", "Den Plan schickt nur ein Mensch an alle"],
  ["koordination.aufgabeEskalation", "koordination.aufgabeEskalationMelden", "Überfällige Aufgabe eskalieren", SELBST],
  ["koordination.aufgabePflegen", "koordination.aufgabeUnteraufgabeSetzen", "Unteraufgabe setzen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabePflegen", "koordination.aufgabeAnhangHinzufuegen", "Anhang hinzufügen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabePflegen", "koordination.aufgabeStatusSetzen", "Status einer Aufgabe setzen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabePflegen", "koordination.aufgabeLoeschen", "Aufgabe löschen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabePflegen", "koordination.aufgabeUrteilGlockeZurueckziehen", "Glocke des Urteils zurückziehen", SELBST],
  ["koordination.aufgabePflegen", "koordination.aufgabeErinnerungZurueckziehen", "Erinnerung zurückziehen", SELBST],
  ["koordination.aufgabeZuweisenUndPruefen", "koordination.aufgabeZuweisen", "Aufgabe zuweisen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabeZuweisenUndPruefen", "koordination.aufgabeKommentieren", "Aufgabe kommentieren", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabeZuweisenUndPruefen", "koordination.aufgabePruefen", "Aufgabe abnehmen", "Aufgaben führt nur ein Mensch"],
  ["koordination.aufgabeZuweisenUndPruefen", "koordination.aufgabePruefungAufheben", "Abnahme aufheben", "Aufgaben führt nur ein Mensch"],
  ["koordination.befundWiederkehr", "koordination.faktenGesehen", "Wiederkehrende Fakten als gesehen markieren", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.berichtGfVerwalten", "koordination.berichtLoeschen", "Bericht löschen", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.berichtGfVerwalten", "koordination.berichtLoeschenUnbekanntProtokollieren", "Löschung eines unbekannten Berichts protokollieren", SELBST],
  ["koordination.berichtHochmelden", "koordination.berichtSpeichern", "Bericht hochmelden", "Den Bericht schreibt die Abteilung"],
  ["koordination.berichtLesenUndBearbeiten", "koordination.berichtAlsGelesen", "Bericht als gelesen markieren", "Berichte liest und ordnet nur ein Mensch"],
  ["koordination.berichtLesenUndBearbeiten", "koordination.berichtStatusSetzen", "Status eines Berichts setzen", "Berichte liest und ordnet nur ein Mensch"],
  ["koordination.berichtLesenUndBearbeiten", "koordination.berichtArchivieren", "Bericht archivieren", "Berichte liest und ordnet nur ein Mensch"],
  ["koordination.berichtLesenUndBearbeiten", "koordination.berichtWiederherstellen", "Bericht wiederherstellen", "Berichte liest und ordnet nur ein Mensch"],
  ["koordination.entscheidungKorrigieren", "koordination.entscheidungVertagen", "Entscheidung vertagen", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.entscheidungKorrigieren", "koordination.entscheidungAufschubZuruecknehmen", "Aufschub zurücknehmen", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.entscheidungKorrigieren", "koordination.entscheidungZuruecknehmen", "Entscheidung zurücknehmen", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.entscheidungsfeld", "koordination.entscheidungUebernehmen", "Entscheidung übernehmen", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.gfSteuerung", "koordination.gfLeitlinienSpeichern", "Leitlinien und Schwellen speichern", "Entscheidung der Geschäftsführung: nur von Hand"],
  ["koordination.leserBreiteMerken", "koordination.leserBreiteMerken", "Breite des Lesers merken", FENSTER],
  ["koordination.organisationAkzeptieren", "koordination.organisationAkzeptieren", "Organisation akzeptieren", "Die Organisation stimmt nur ein Mensch ab"],
  ["koordination.organisationAkzeptieren", "koordination.organisationZuruecknehmen", "Organisation zurücknehmen", "Die Organisation stimmt nur ein Mensch ab"],
  ["koordination.organisationVorschlagen", "koordination.organisationVorschlagen", "Organisation vorschlagen", "Die Organisation stimmt nur ein Mensch ab"],
  ["koordination.zielRueckmelden", "koordination.zielRueckmelden", "Ziel als erledigt melden", "Die Abteilung meldet ihr Ziel selbst"],
  ["koordination.zielSetzenUndPruefen", "koordination.zielAnlegen", "Ziel anlegen", "Ziele setzt und prüft nur ein Mensch"],
  ["koordination.zielSetzenUndPruefen", "koordination.zielPruefen", "Ziel prüfen", "Ziele setzt und prüft nur ein Mensch"],
  ["koordination.zielSetzenUndPruefen", "koordination.zielLoeschen", "Ziel löschen", "Ziele setzt und prüft nur ein Mensch"],
  ["koordination.zielSetzenUndPruefen", "koordination.zielUrteilAnAdresseMelden", "Urteil zum Ziel melden", SELBST],
  ["koordination.zielSetzenUndPruefen", "koordination.zielLoeschenUnbekanntProtokollieren", "Löschung eines unbekannten Ziels protokollieren", SELBST],
  ["koordination.zielSetzenUndPruefen", "koordination.zielUrteilGlockeZurueckziehen", "Glocke des Urteils zurückziehen", SELBST],
  ["koordination.zielSetzenUndPruefen", "koordination.zielAdressGlockenZurueckziehen", "Glocken der Adresse zurückziehen", SELBST],
];

const txt = (v) => (v == null ? "" : String(v).trim());
const ERINNERN = "pl.anforderungen.anforderungStellen.anforderungErinnern";
/** Les gestes qui font plus que signaler (V6.plan.5) : le rappel d'une Anforderung en retard, après le Ja (≤ 3, comme la
 *  dissection : pas 2 réglé aux niveaux 2 et 3 seulement). Le serveur relance déjà seul deux fois (2 h avant la Frist, puis
 *  une fois après : team_anforderung_auto_erinnern) ; au-delà, c'est un humain qui dit Ja, une fois par jour au plus. */
const SONDER = {
  [ERINNERN]: { entwurf: (c) => ({ anforderung: c.anforderung, offen: c.offen }), deckel: 3,
    deckelGrund: "Eine weitere Erinnerung schickt der Zwilling nur nach Ja",
    ausfuehren: async (e) => { const n = await anforderungenRepository.erinnern([e.anforderung]); return { erinnert: Number(n) || 0 }; } },
};
export const PLAN_GESTEN = Object.freeze(ZEILEN.map(([ablauf, schritt, text, grund]) => {
  const voll = /^D\d\./.test(ablauf) ? ablauf : `D1.${ablauf}`;
  const id = `pl.${voll.slice(3)}.${schritt.slice(schritt.indexOf(".") + 1)}`;
  const r = PLAN_REPRISE[id] || PLAN_REPRISE_R2[id];   // V6.reprise plan.r1 : un exécuteur sans plafond nommé monte à ce que le code permet (gesteDeckel)
  const basis = r && r.ausfuehren && r.deckel == null ? { id, ablauf: voll, schritt, text } : { id, ablauf: voll, schritt, text, deckel: 1, deckelGrund: grund };
  return Object.freeze({ entwurf: () => ({}), ...basis, ...(r || {}), ...(SONDER[id] || {}) });
}));
/** Depuis combien de jours la Frist est passée (Berlin), ou undefined si elle ne se lit pas (C2-PLAFONDS 23.12. : au-delà de sept, une personne décide). */
const seitTagen = (frist, jetzt) => { const d = new Date(frist || NaN); return Number.isNaN(d.getTime()) ? undefined : Math.round((Date.parse(berlinTag(jetzt)) - Date.parse(berlinTag(d))) / 86400000); };
export const PLAN_AUSLOESER = Object.freeze([
  { id: ERINNERN, geste: ERINNERN, async finden(cache, jetzt = new Date()) {
    if (!cache.has("plan:anforderungen")) cache.set("plan:anforderungen", anforderungenRepository.lesen().catch(() => null));
    const l = await cache.get("plan:anforderungen");
    if (!Array.isArray(l)) return [];
    const tag = berlinTag(jetzt);
    return l.filter((a) => a && txt(a.id)).map((a) => ({ a, z: anforderungZeile(a) })).filter(({ z }) => z.status === "ueberfaellig")
      .map(({ a }) => ({ schluessel: `pl.anforderungErinnern:${txt(a.id)}:${tag}`,
        ctx: { anforderung: txt(a.id), seitTage: seitTagen(a.frist, jetzt), offen: String(Math.max(0, (Number(a.gesamt) || 0) - (Number(a.erledigt) || 0))) } }));
  } },
]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of PLAN_GESTEN) gesteRegistrieren(g);
  if (wirkungKarteLesen(ERSATZ_STUFE_SCHALTER)) gesteRegistrieren(ERSATZ_GESTE);   // T5 lot 6 (24.12., ordre du Chef de 18:24) : même id, avec exécuteur et Rückgängig (planErsatz1224.js)
  if (wirkungKarteLesen(ADMIN_TUER_SCHALTER)) for (const g of zugangTuerGesten(PLAN_GESTEN)) gesteRegistrieren(g);   // V9a : par-dessus, même id
  for (const a of PLAN_AUSLOESER) { const g = PLAN_GESTEN.find((x) => x.id === a.geste); ausloeserRegistrieren({ ...a, domaene: D, ablauf: g.ablauf, schritt: g.schritt }); }
  if (wirkungKarteLesen(KONFLIKT_WEG_SCHALTER)) ausloeserRegistrieren(KONFLIKT_WEG_AUSLOESER);
  if (wirkungKarteLesen(NUR_EINSATZLEITUNG_SCHALTER)) { gesteRegistrieren(ABGLEICH_GESTE); ausloeserRegistrieren(ABGLEICH_AUSLOESER); }   // 25.12. (ordre du Chef) : même id, avec exécuteur et Rückgängig ; ouvrir une semaine n'écrit plus rien
}
