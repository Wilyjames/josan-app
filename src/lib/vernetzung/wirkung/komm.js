// ============================================================
//  VERNETZUNG V6.komm.1–3 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE komm : GLOCKEN, CHAT, MITTEILUNGEN, TODO, DISPO-TEAM
//  (52 Abläufe, 139 pas). Clé vernetzung:wirkung_komm_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé
//  par lauf.js SEULEMENT sous la clé, dans le même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : chaque pas reçoit son geste, plafonné à 1 avec sa raison en allemand.
//    - une nouvelle, une réponse, une réaction, une Umfrage : écrites par un humain (le Zwilling n'écrit à la place de
//      personne) ; « gelesen » ne se dit que par qui a lu ; ranger, retirer, archiver : un humain ;
//    - Aufgaben, Berichte, Schulungen : humains ; réglages personnels (Push, Status, Anzeigename) : à chacun ;
//    - correction du Check-in : les heures, rien n'est écrit ;
//    - la relance des Anforderungen existe déjà dans le domaine plan (après Ja) : ici elle y renvoie (un fait, un dossier) ;
//    - automatismes déjà en place (zustellen, Push-Abgleich, Glocken nachholen, cascades de l'Austritt) : rien de plus.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { KOMM_REPRISE } from "./kommReprise.js";
import { wirkungKarteLesen } from "../lauf.js";
import { objektTuerGesten, OBJEKT_SCHALTER } from "./objektTuer.js";   // V9b : le brouillon structuré, sous sa clé (AUS)

export const D = "komm";
const MA = "Handlung des Mitarbeiters selbst";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const ENTSCHEID = "Diese Entscheidung trifft nur ein Mensch";
const NACHRICHT = "Eine Nachricht schreibt nur ein Mensch";
const GELESEN = "„Gelesen“ meldet nur, wer gelesen hat";
const ORDNEN = "Ordnen und Entfernen macht nur ein Mensch";
const AUFG = "Aufgaben führt nur ein Mensch";
const EIGEN = "Eigene Einstellung: nur von Hand";
const UMFRAGE = "Eine Umfrage führt nur ein Mensch";
const LOHN = "Berührt Stunden und Lohn: der Zwilling schreibt hier nichts";
const DEMO = "Demodaten legt nur ein Mensch an";

/** [Ablauf, pas, texte, raison] — dans l'ordre du catalogue (docs/ablaeufe-1217/KATALOG.json). */
const ZEILEN = [
  ["D4.notifications.glockeMaQuittieren", "notifications.alsGelesenMarkieren", "Glocke als gelesen markieren", MA],
  ["D4.notifications.glockeMaQuittieren", "notifications.alleGelesen", "Alle Glocken als gelesen markieren", MA],
  ["D4.notifications.glockeMaQuittieren", "notifications.zurKenntnisBestaetigen", "Zur Kenntnis bestätigen", MA],
  ["D4.notifications.glockeMaQuittieren", "notifications.ablehnen", "Glocke ablehnen", MA],
  ["D4.notifications.glockeMaQuittieren", "notifications.erinnern", "Später erinnern lassen", MA],
  ["D4.notifications.schichtAvisEntscheiden", "notifications.schichtAusGlockeEntscheiden", "Schicht aus der Glocke entscheiden", MA],
  ["D4.notifications.schichtAvisEntscheiden", "notifications.schichtGlockenErledigen", "Schicht-Glocken erledigen", MA],
  ["D4.notifications.quittungKorrigieren", "notifications.alsUngelesenMarkieren", "Als ungelesen markieren", MA],
  ["D4.notifications.quittungKorrigieren", "notifications.quittungZuruecknehmen", "Quittung zurücknehmen", MA],
  ["D4.notifications.quittungKorrigieren", "notifications.lesemarkierungZuruecknehmen", "Lesemarkierung zurücknehmen", MA],
  ["D4.notifications.quittungKorrigieren", "notifications.ablehnungGrundKorrigieren", "Grund der Ablehnung korrigieren", MA],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.alsGelesenMarkieren", "Glocke als gelesen markieren", GELESEN],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.zurKenntnisBestaetigen", "Zur Kenntnis bestätigen", GELESEN],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.ablehnen", "Glocke ablehnen", ENTSCHEID],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.erinnern", "Später erinnern lassen", NACHRICHT],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.relaisBeantworten", "Weitergeleitete Glocke beantworten", NACHRICHT],
  ["D4.notifications.glockeDispoBearbeiten", "notifications.erledigteAufraeumen", "Erledigte Glocken aufräumen", ORDNEN],
  ["D4.notifications.meldungAnDispo", "notifications.maMeldungSenden", "Meldung an die Disposition senden", MA],
  ["D4.notifications.meldungAnDispo", "notifications.absageGlockeZurueckziehen", "Glocke der Absage zurückziehen", MA],
  ["D4.notifications.meldungAnDispo", "ma.problemMelden", "Problem melden", MA],
  ["D4.notifications.meldungAnDispo", "maDesign2.problemMelden", "Problem melden", MA],
  ["D4.notifications.pushEinrichten", "notifications.pushAktivieren", "Push aktivieren", MA],
  ["D4.notifications.pushEinrichten", "notifications.pushTestSenden", "Push-Test senden", MA],
  ["D4.notifications.pushEinrichten", "notifications.nichtStoerenSetzen", "„Nicht stören“ setzen", MA],
  ["D4.notifications.pushEinrichten", "notifications.pushDeaktivieren", "Push deaktivieren", MA],
  ["D4.notifications.sitzungZustellung", "notifications.pushAbgleich", "Push-Gerät abgleichen", SELBST],
  ["D4.notifications.sitzungZustellung", "notifications.glockenNachholen", "Glocken nachholen", SELBST],
  ["D4.notifications.sitzungZustellung", "notifications.pushAbmelden", "Push abmelden", MA],
  ["D4.notifications.austrittGlocken", "notifications.mitarbeiterEntferntGlocken", "Glocken eines ausgetretenen Mitarbeiters zurückziehen", SELBST],
  ["D4.notifications.demoSeed", "notifications.demoNotificationsSeeden", "Demo-Glocken anlegen", DEMO],
  ["D4.chat.maSchreibt", "chat.direktOeffnen", "Direktchat öffnen", MA],
  ["D4.chat.maSchreibt", "chat.maSenden", "Nachricht senden", MA],
  ["D4.chat.maSchreibt", "chat.fadenAutoReaktivieren", "Faden automatisch wieder öffnen", SELBST],
  ["D4.chat.maImFaden", "chat.alsGelesen", "Als gelesen markieren", MA],
  ["D4.chat.maImFaden", "chat.reaktionSetzen", "Reaktion setzen", MA],
  ["D4.chat.maImFaden", "chat.statusSetzen", "Status setzen", MA],
  ["D4.chat.maKorrigiert", "chat.nachrichtBearbeiten", "Nachricht bearbeiten", MA],
  ["D4.chat.maKorrigiert", "chat.nachrichtZuruecknehmen", "Nachricht zurücknehmen", MA],
  ["D4.chat.maKorrigiert", "chat.lesungZuruecknehmen", "Lesung zurücknehmen", MA],
  ["D4.chat.maTeamHeute", "chat.teamHeldCheckin", "Check-in aus „Team heute“", LOHN],
  ["D4.chat.maTeamHeute", "chat.anforderungAntworten", "Anforderung beantworten", MA],
  ["D4.chat.maEingang", "chat.eingangMelden", "Eingang melden", MA],
  ["D4.chat.dispoAntwortet", "chat.dispoAlsGelesen", "Als gelesen markieren (Disposition)", GELESEN],
  ["D4.chat.dispoAntwortet", "chat.dispoSenden", "Antwort der Disposition senden", NACHRICHT],
  ["D4.chat.abteilungPostfach", "chat.abteilungAntworten", "Im Postfach der Abteilung antworten", NACHRICHT],
  ["D4.chat.abteilungPostfach", "chat.abteilungArchivieren", "Faden der Abteilung archivieren", ORDNEN],
  ["D4.chat.alleKanal", "chat.alleGelesen", "Kanal „Alle“ als gelesen markieren", MA],
  ["D4.chat.alleKanal", "chat.alleSenden", "Im Kanal „Alle“ schreiben", MA],
  ["D4.chat.alleModeration", "chat.alleEntfernen", "Nachricht im Kanal „Alle“ entfernen", ORDNEN],
  ["D4.chat.alleModeration", "dispoteam.alleNachrichtEntfernen", "Nachricht im Kanal „Alle“ entfernen", ORDNEN],
  ["D4.chat.alleProfil", "chat.alleProfilSetzen", "Profil des Kanals „Alle“ setzen", EIGEN],
  ["D4.chat.alleProfil", "dispoteam.gruppeProfilSetzen", "Profil der Gruppe setzen", EIGEN],
  ["D4.chat.alleProfil", "dispoteam.alleProfilSetzen", "Profil des Kanals „Alle“ setzen", EIGEN],
  ["D4.chat.gruppeUnterweisung", "chat.gruppeAnlegen", "Gruppe anlegen", ORDNEN],
  ["D4.chat.gruppeUnterweisung", "chat.gruppeVerwalten", "Gruppe verwalten", ORDNEN],
  ["D4.chat.gruppeUnterweisung", "chat.gruppeSenden", "In der Gruppe schreiben", NACHRICHT],
  ["D4.chat.gruppeBestaetigung", "chat.gruppeBestaetigen", "Unterweisung in der Gruppe bestätigen", MA],
  ["D4.chat.faedenVerschieben", "chat.faedenVerschieben", "Fäden verschieben", ORDNEN],
  ["D4.chat.faktFaden", "chat.faktFadenSenden", "Fakt in einen Faden senden", NACHRICHT],
  ["D4.mitteilungen.maNachrichtBeantworten", "mitteilungen.gelesenQuittieren", "Gelesen quittieren", GELESEN],
  ["D4.mitteilungen.maNachrichtBeantworten", "mitteilungen.nachrichtAnMaSenden", "Nachricht an den Mitarbeiter senden", NACHRICHT],
  ["D4.mitteilungen.maNachrichtBeantworten", "mitteilungen.nachrichtBearbeiten", "Nachricht bearbeiten", NACHRICHT],
  ["D4.mitteilungen.anAlle", "mitteilungen.anAlleSenden", "Mitteilung an alle senden", NACHRICHT],
  ["D4.mitteilungen.fadenArchivieren", "mitteilungen.fadenArchivieren", "Faden archivieren", ORDNEN],
  ["D4.todo.selbstAufgabe", "todo.selbstAufgabeAnlegen", "Eigene Aufgabe anlegen", AUFG],
  ["D4.todo.selbstAufgabe", "todo.aufgabeStarten", "Aufgabe starten", AUFG],
  ["D4.todo.selbstAufgabe", "todo.aufgabeErledigtMelden", "Aufgabe als erledigt melden", AUFG],
  ["D4.todo.vorschlagUebernehmen", "todo.vorschlagUebernehmen", "Vorschlag als Aufgabe übernehmen", AUFG],
  ["D4.todo.vorschlagUebernehmen", "todo.aufgabeStarten", "Aufgabe starten", AUFG],
  ["D4.todo.vorschlagUebernehmen", "todo.aufgabeErledigtMelden", "Aufgabe als erledigt melden", AUFG],
  ["D4.todo.zugewieseneAufgabeBearbeiten", "todo.organisationVorschlagen", "Organisation vorschlagen", AUFG],
  ["D4.todo.zugewieseneAufgabeBearbeiten", "todo.aufgabeStarten", "Aufgabe starten", AUFG],
  ["D4.todo.zugewieseneAufgabeBearbeiten", "todo.aufgabeErledigtMelden", "Aufgabe als erledigt melden", AUFG],
  ["D4.todo.aufgabeZuweisen", "todo.aufgabeZuweisen", "Aufgabe zuweisen", AUFG],
  ["D4.todo.aufgabePruefen", "todo.aufgabePruefen", "Aufgabe prüfen", AUFG],
  ["D4.todo.aufgabeWiederoeffnen", "todo.aufgabeWiederoeffnen", "Aufgabe wieder öffnen", AUFG],
  ["D4.todo.berichtAnDieLeitung", "todo.berichtSenden", "Bericht an die Leitung senden", AUFG],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleGelesen", "Kanal „Alle“ als gelesen markieren", GELESEN],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleSenden", "Im Kanal „Alle“ schreiben", NACHRICHT],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleGratulieren", "Im Kanal „Alle“ gratulieren", NACHRICHT],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleReagieren", "Im Kanal „Alle“ reagieren", NACHRICHT],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleErledigt", "Im Kanal „Alle“ als erledigt markieren", NACHRICHT],
  ["dispoteam.alleMitarbeiter", "dispoteam.alleNachrichtLoeschen", "Nachricht im Kanal „Alle“ löschen", ORDNEN],
  ["dispoteam.anfragen", "dispoteam.postfachArchivieren", "Postfach archivieren", ORDNEN],
  ["dispoteam.anfragen", "dispoteam.anforderungenErinnern", "An Anforderungen erinnern", "Wie im Ablauf „Anforderung stellen“ (Erinnerung nach Ja)"],
  ["dispoteam.anfragen", "dispoteam.aufgabeUebernehmen", "Aufgabe übernehmen", AUFG],
  ["dispoteam.anheften", "dispoteam.nachrichtAnheften", "Nachricht anheften", EIGEN],
  ["dispoteam.aufgabeErledigen", "dispoteam.direktnachrichtGelesen", "Direktnachricht als gelesen markieren", GELESEN],
  ["dispoteam.aufgabeErledigen", "dispoteam.aufgabeErledigtDirekt", "Aufgabe direkt erledigen", AUFG],
  ["dispoteam.aufgabeGeben", "dispoteam.aufgabeGeben", "Aufgabe geben", AUFG],
  ["dispoteam.chatOrdnen", "dispoteam.chatArchivieren", "Chat archivieren", ORDNEN],
  ["dispoteam.chatOrdnen", "dispoteam.chatMerken", "Chat merken", EIGEN],
  ["dispoteam.chatOrdnen", "dispoteam.dmStummSchalten", "Direktchat stummschalten", EIGEN],
  ["dispoteam.chatOrdnen", "dispoteam.nachrichtMarkieren", "Nachricht markieren", EIGEN],
  ["dispoteam.chatOrdnen", "dispoteam.baustellenChatGelesen", "Baustellen-Chat als gelesen markieren", GELESEN],
  ["dispoteam.chatOrdnen", "dispoteam.mitteilungGelesen", "Mitteilung als gelesen markieren", GELESEN],
  ["dispoteam.chatOrdnen", "dispoteam.weiterleiten", "Nachricht weiterleiten", NACHRICHT],
  ["dispoteam.checkinKorrektur", "dispoteam.checkinKorrigieren", "Check-in korrigieren", LOHN],
  ["dispoteam.checkinPruefung", "dispoteam.checkinKorrekturUebernehmen", "Korrektur des Check-ins übernehmen", LOHN],
  ["dispoteam.checkinPruefung", "dispoteam.checkinKorrekturVerwerfen", "Korrektur des Check-ins verwerfen", LOHN],
  ["dispoteam.direktnachricht", "dispoteam.direktnachrichtSenden", "Direktnachricht senden", NACHRICHT],
  ["dispoteam.direktnachricht", "dispoteam.sprachnachrichtDirekt", "Sprachnachricht senden", NACHRICHT],
  ["dispoteam.direktnachricht", "dispoteam.direktnachrichtZuruecknehmen", "Direktnachricht zurücknehmen", ORDNEN],
  ["dispoteam.direktnachrichtEmpfangen", "dispoteam.direktnachrichtZustellen", "Direktnachricht zustellen", SELBST],
  ["dispoteam.direktnachrichtEmpfangen", "dispoteam.direktnachrichtGelesen", "Direktnachricht als gelesen markieren", GELESEN],
  ["dispoteam.direktnachrichtEmpfangen", "dispoteam.reagierenDirekt", "Auf Direktnachricht reagieren", NACHRICHT],
  ["dispoteam.direktnachrichtEmpfangen", "dispoteam.frageBeantworten", "Frage beantworten", NACHRICHT],
  ["dispoteam.direktnachrichtEmpfangen", "dispoteam.empfehlungAlsAufgabe", "Empfehlung als Aufgabe anlegen", AUFG],
  ["dispoteam.erinnerung", "dispoteam.direktnachrichtSenden", "Direktnachricht senden", NACHRICHT],
  ["dispoteam.erinnerung", "dispoteam.erinnerungAbsagen", "Erinnerung absagen", ORDNEN],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeZustellen", "Gruppennachricht zustellen", SELBST],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeGelesen", "Gruppe als gelesen markieren", GELESEN],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeSenden", "In der Gruppe schreiben", NACHRICHT],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeSprachnachricht", "Sprachnachricht in der Gruppe senden", NACHRICHT],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeReagieren", "In der Gruppe reagieren", NACHRICHT],
  ["dispoteam.ganzesTeam", "dispoteam.nachrichtBearbeiten", "Nachricht bearbeiten", NACHRICHT],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeNachrichtLoeschen", "Nachricht der Gruppe löschen", ORDNEN],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeErinnerungErledigt", "Erinnerung der Gruppe erledigen", NACHRICHT],
  ["dispoteam.ganzesTeam", "dispoteam.gruppeStumm", "Gruppe stummschalten", EIGEN],
  ["dispoteam.mitarbeiterFaden", "dispoteam.maFadenGelesen", "Faden des Mitarbeiters als gelesen markieren", GELESEN],
  ["dispoteam.mitarbeiterFaden", "dispoteam.maNachrichtSenden", "Nachricht an den Mitarbeiter senden", NACHRICHT],
  ["dispoteam.namenVerwalten", "dispoteam.anzeigenameFuerAndere", "Anzeigenamen für andere setzen", EIGEN],
  ["dispoteam.profil", "dispoteam.statusSetzen", "Status setzen", EIGEN],
  ["dispoteam.profil", "dispoteam.anzeigenameSetzen", "Eigenen Anzeigenamen setzen", EIGEN],
  ["dispoteam.profil", "dispoteam.pushAktivieren", "Push aktivieren", EIGEN],
  ["dispoteam.profil", "dispoteam.pushDeaktivieren", "Push deaktivieren", EIGEN],
  ["dispoteam.schulung", "dispoteam.schulungZuweisen", "Schulung zuweisen", AUFG],
  ["dispoteam.schulung", "dispoteam.schulungArchivieren", "Schulung archivieren", AUFG],
  ["dispoteam.showroomUebernahme", "dispoteam.nachrichtenUebernehmen", "Nachrichten aus dem Showroom übernehmen", NACHRICHT],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeAnlegen", "Team-Gruppe anlegen", ORDNEN],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeSenden", "In der Team-Gruppe schreiben", NACHRICHT],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeGelesen", "Team-Gruppe als gelesen markieren", GELESEN],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeBestaetigen", "In der Team-Gruppe bestätigen", NACHRICHT],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeNachrichtLoeschen", "Nachricht der Team-Gruppe löschen", ORDNEN],
  ["dispoteam.teamGruppe", "dispoteam.teamGruppeVerlassen", "Team-Gruppe verlassen", ORDNEN],
  ["dispoteam.umfrage", "dispoteam.umfrageAnlegen", "Umfrage anlegen", UMFRAGE],
  ["dispoteam.umfrage", "dispoteam.umfrageAbstimmen", "In der Umfrage abstimmen", UMFRAGE],
  ["dispoteam.umfrage", "dispoteam.umfrageBeenden", "Umfrage beenden", UMFRAGE],
  ["dispoteam.umfrage", "dispoteam.terminZusagen", "Termin zusagen", UMFRAGE],
];

export const KOMM_GESTEN = zeilenGesten("km", ZEILEN, KOMM_REPRISE);   // V6.reprise : portes → exécuteurs (kommReprise.js)
export const KOMM_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of KOMM_GESTEN) gesteRegistrieren(g);
  if (wirkungKarteLesen(OBJEKT_SCHALTER)) for (const g of objektTuerGesten(KOMM_GESTEN)) gesteRegistrieren(g);   // V9b : par-dessus, même id
}
