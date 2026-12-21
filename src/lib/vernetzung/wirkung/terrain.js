// ============================================================
//  VERNETZUNG V6.terrain.1–2 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE terrain : LE MITARBEITER SUR LE TERRAIN, LES
//  ZEITBEFUNDE ET LA PHASE C (45 Abläufe, 78 pas). Clé vernetzung:wirkung_terrain_1217 (avec la maîtresse et
//  vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT sous la clé, dans le même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : chaque pas reçoit son geste, plafonné à 1 avec sa raison en allemand.
//    - le portail du Mitarbeiter (Antrag, Profil, Plan, Heute, Tank, Team) : ce sont ses propres gestes ;
//    - Zeitbefund et Zeitmeldung (Präsenz, Ist-Zeit, Durchführung, Abwesenheit, Korrektur) : les heures et la paie —
//      rien n'est écrit d'ici (V11 : déclencheurs seulement, jamais un calcul) ;
//    - Phase C : l'Akte et la Checkliste (Projektmanager, Einsatzleitung), le QM (Freigabe, Kontrolle, Abzeichnen), le
//      Leistungsnachweis au bureau (LNB), l'archivage (Chefin), une signature ou un envoi : humains ;
//    - checklisteNachfuehren suit déjà l'interrupteur dokument:nachfuehren_auf_kommando ; la dissection propose de le
//      remplacer par le niveau terrain, côté serveur : c'est une décision, laissée telle quelle.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { TERRAIN_REPRISE } from "./terrainReprise.js";

export const D = "terrain";
const MA = "Handlung des Mitarbeiters selbst";
const ZEIT = "Berührt Stunden und Lohn: der Zwilling schreibt hier nichts";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const ENTSCHEID = "Diese Entscheidung trifft nur ein Mensch";
const AKTE = "Akte und Checkliste führt nur ein Mensch";
const QM = "Die Prüfung des QM macht nur ein Mensch";
const LN = "Den Leistungsnachweis prüft und führt nur ein Mensch";

/** [Ablauf (D1 sans préfixe), pas, texte, raison] — dans l'ordre du catalogue (docs/ablaeufe-1217/KATALOG.json). */
const ZEILEN = [
  ["D4.zeitbefund.sakraMeldung", "zeitbefund.praesenzMelden", "Präsenz des Teams melden", MA],
  ["D4.zeitbefund.sakraMeldung", "zeitbefund.istSakraMelden", "Ist-Zeit des Teams melden", MA],
  ["D4.zeitbefund.praesenzQualifizieren", "zeitbefund.praesenzQualifizieren", "Präsenz qualifizieren", ZEIT],
  ["D4.zeitbefund.praesenzQualifizieren", "zeitbefund.ruecknahmeQualifizierung", "Qualifizierung zurücknehmen", ZEIT],
  ["D4.zeitbefund.istErfassung", "zeitbefund.istSetzen", "Ist-Zeit setzen", ZEIT],
  ["D4.zeitbefund.istErfassung", "zeitbefund.ruecknahmeNachPlan", "Ist-Zeit auf den Plan zurücksetzen", ZEIT],
  ["D4.zeitbefund.durchfuehrungBefund", "zeitbefund.durchfuehrungSetzen", "Durchführung befunden", ZEIT],
  ["D4.zeitbefund.abwesenheitZeitraum", "zeitbefund.abwesenheitEintragen", "Abwesenheit über einen Zeitraum eintragen", ZEIT],
  ["D4.zeitbefund.abwesenheitZeitraum", "zeitbefund.ruecknahmeAbwesenheit", "Abwesenheit zurücknehmen", ZEIT],
  ["D4.zeitbefund.korrektur", "zeitbefund.korrigieren", "Zeitbefund korrigieren", ZEIT],
  ["D4.zeitbefund.namenUmhaengen", "zeitbefund.namenUmhaengen", "Zeitbefunde nach Umbenennung umhängen", SELBST],
  ["D4.zeitMeldung.nachmelden", "zeitMeldung.nachmelden", "Arbeitstag nachmelden", MA],
  ["D4.zeitMeldung.folge", "zeitMeldung.folgeAufgabe", "Folge-Aufgabe einer Nachmeldung", ZEIT],
  ["D4.zeitMeldung.folge", "zeitMeldung.folgeErledigen", "Folge einer Nachmeldung erledigen", ZEIT],
  ["D4.phasec.akteUndCheckliste", "phasec.akteAnlegen", "Akte anlegen", AKTE],
  ["D4.phasec.akteUndCheckliste", "phasec.checklisteMitAkteErzeugen", "Checkliste mit der Akte erzeugen", AKTE],
  ["D4.phasec.akteUndCheckliste", "phasec.checklisteEntwurfLegen", "Entwurf der Checkliste legen", AKTE],
  ["D4.phasec.akteUndCheckliste", "phasec.checklisteNachfuehren", "Checkliste nachführen", "Läuft mit dem Schalter dokument:nachfuehren_auf_kommando; ihn durch die Stufe zu ersetzen ist eine Entscheidung"],
  ["D4.phasec.akteWaehlen", "phasec.akteWaehlen", "Mehrdeutige Akte wählen", ENTSCHEID],
  ["D4.phasec.checklistePruefen", "phasec.punktAbzeichnen", "Punkt der Checkliste abzeichnen", QM],
  ["D4.phasec.kontrolle", "phasec.qmFreigabeErteilen", "Freigabe des QM erteilen", QM],
  ["D4.phasec.kontrolle", "phasec.kontrolleVorbereiten", "Baustellenkontrolle vorbereiten", QM],
  ["D4.phasec.kontrolle", "phasec.kontrolleErfassen", "Baustellenkontrolle erfassen", QM],
  ["D4.phasec.dokumentVersand", "phasec.dokumentInAppSenden", "Dokument in der App senden", "Ein Dokument verschickt nur ein Mensch"],
  ["D4.phasec.dokumentVersand", "phasec.dokumentUnterschreiben", "Dokument unterschreiben", "Eine Unterschrift wird nie vertreten"],
  ["D4.phasec.dokumentVersand", "phasec.lnZurueckAnManager", "Leistungsnachweis an den Manager zurückgeben", LN],
  ["D4.phasec.lnBuero", "phasec.dokumentKorrigieren", "Dokument korrigieren", LN],
  ["D4.phasec.lnBuero", "phasec.lnwFreigeben", "Leistungsnachweis freigeben", LN],
  ["D4.phasec.lnBuero", "phasec.dokumentZustandSetzen", "Zustand des Dokuments setzen", LN],
  ["D4.phasec.dokumentArchiv", "phasec.dokumentArchivieren", "Leistungsnachweis archivieren", "Archiviert nur die Chefin"],
  ["ma-einreichen.antragEinreichen", "ma-einreichen.antragEinreichen", "Antrag einreichen", MA],
  ["ma-einreichen.antragEinreichen", "abwesenheit.antragErfassenTor", "Antrag erfassen", MA],
  ["ma-profil.fahrgemeinschaft", "ma-profil.fgEmpfangBestaetigen", "Fahrgemeinschaft bestätigen", MA],
  ["ma-profil.fahrzeug", "ma-profil.panneMelden", "Panne melden", MA],
  ["ma-profil.meineDaten", "ma-profil.startpunktAendern", "Startpunkt ändern", MA],
  ["ma-profil.nachweise", "ma-profil.nachweisHinzufuegen", "Nachweis hinzufügen", MA],
  ["ma-profil.nachweise", "ma-profil.nachweisDateiNachreichen", "Datei eines Nachweises nachreichen", MA],
  ["ma-profil.nachweise", "ma-profil.nachweisEntfernen", "Nachweis entfernen", MA],
  ["ma-profil.unterkunft", "ma-profil.unterkunftProblemMelden", "Unterkunft-Problem melden", MA],
  ["ma.istZeit", "ma.istZeitMelden", "Ist-Zeit melden", MA],
  ["ma.leistungsnachweis", "ma.lnHochladen", "Leistungsnachweis hochladen", MA],
  ["ma.leistungsnachweis", "ma.lnEntfernen", "Leistungsnachweis entfernen", MA],
  ["ma.psaAusgabe", "ma.psaAusgabeUnterschreiben", "PSA-Erhalt unterschreiben", "Eine Unterschrift wird nie vertreten"],
  ["ma.schichtTag", "ma-design.checkinMelden", "Check-in melden", MA],
  ["ma.schichtTag", "ma.fahrtStatusMelden", "Fahrtstatus melden", MA],
  ["ma.schichtTag", "ma.psaBestaetigen", "PSA bestätigen", MA],
  ["ma.schichtTag", "ma.sakraTeamMelden", "Team als Sakra melden", MA],
  ["ma.schichtTag", "ma-design.materialNichtErhalten", "Material nicht erhalten melden", MA],
  ["ma.wocheBestaetigen", "ma.schichtBeantworten", "Schicht beantworten", MA],
  ["maB3.materialUebergabe", "maB3.materialUebergabeAnnehmen", "Material-Übergabe bestätigen", MA],
  ["maB3.tankAnfrage", "maB3.tankAnfrageStellen", "Kraftstoff anfragen", MA],
  ["maB3.tankAnfrage", "maB3.tankAnfrageKorrigieren", "Kraftstoff-Anfrage korrigieren", MA],
  ["maB3.tankBeleg", "maB3.tankBelegSenden", "Tankbeleg senden", MA],
  ["maB3.tankBeleg", "maB3.tankBelegNachreichen", "Tankbeleg nachreichen", MA],
  ["maB3.tankNotfall", "maB3.tankNotfallEinreichen", "Notfall-Tankung melden", MA],
  ["maDesign2.kannNicht", "maDesign2.kannNicht", "Schicht absagen", MA],
  ["maDesign2.planAntworten", "maDesign2.schichtUnsicher", "Schicht als unsicher melden", MA],
  ["maDesign2.planAntworten", "maDesign2.schichtBestaetigen", "Schicht bestätigen", MA],
  ["maDesign2.zeitMeldung", "maDesign2.tagNachmelden", "Tag nachmelden", MA],
  ["maHeute.autopilotEinspruch", "maHeute.autopilotEinspruch", "Automatischen Schritt stoppen", "Einspruch erhebt nur ein Mensch"],
  ["maHeute.fahrgemeinschaft", "maDesign2.fgIchKomme", "Fahrgemeinschaft zusagen", MA],
  ["maHeute.schichtDurchfuehren", "maDesign2.psaBestaetigen", "PSA bestätigen", MA],
  ["maHeute.schichtDurchfuehren", "maHeute.ichBinVorOrt", "„Ich bin vor Ort“ melden", MA],
  ["maHeute.schichtDurchfuehren", "maDesign2.praesenzMelden", "Präsenz melden", MA],
  ["maHeute.schichtDurchfuehren", "maDesign2.istZeitErfassen", "Ist-Zeit erfassen", MA],
  ["maHeute.schichtDurchfuehren", "maDesign2.lnHochladen", "Leistungsnachweis hochladen", MA],
  ["maHeute.terrainEskalation", "maHeute.terrainEskalationGfSetzen", "Eskalation an die GF einstellen", "Eine Einstellung der Geschäftsführung: nur von Hand"],
  ["maTeamB1.dispoFaden", "maTeamB1.dispoNachrichtSenden", "Nachricht an die Disposition senden", MA],
  ["maTeamB1.dispoFaden", "maTeamB1.dispoNachrichtBearbeiten", "Nachricht an die Disposition bearbeiten", MA],
  ["maTeamB1.fuerDich", "maTeamB1.checklisteSenden", "Checkliste senden", MA],
  ["maTeamB1.pushProbeSenden", "maTeamB1.pushProbeSenden", "Testbenachrichtigung senden", MA],
  ["maTeamB1.teamChat", "maTeamB1.privatChatOeffnen", "Privaten Chat öffnen", MA],
  ["maTeamB1.teamChat", "maTeamB1.nachrichtSenden", "Nachricht im Team-Chat senden", MA],
  ["maTeamB2.gruppe", "maTeamB2.unterweisungBestaetigen", "Unterweisung bestätigen", MA],
  ["maTeamB2.gruppe", "maTeamB2.gruppeNachrichtSenden", "Nachricht in der Gruppe senden", MA],
  ["maTeamB2.sakraKanal", "maTeamB2.sakraKanalSenden", "Im Sakra-Kanal schreiben", MA],
  ["maTeamB2.schwarzesBrett", "maTeamB2.aushangBestaetigen", "Aushang bestätigen", MA],
  ["maTeamB2.schwarzesBrett", "maTeamB2.aushangBestaetigungZuruecknehmen", "Bestätigung eines Aushangs zurücknehmen", MA],
];

export const TERRAIN_GESTEN = zeilenGesten("te", ZEILEN, TERRAIN_REPRISE);   // V6.reprise : portes → exécuteurs (terrainReprise.js)
export const TERRAIN_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of TERRAIN_GESTEN) gesteRegistrieren(g);
}
