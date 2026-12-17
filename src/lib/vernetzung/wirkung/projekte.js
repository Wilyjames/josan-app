// ============================================================
//  VERNETZUNG V6.projekte (17.12.2026, B5) — BRANCHEMENT DU DOMAINE projekte : AUSHÄNGE, BAUTAGEBUCH, DOKUMENTATION,
//  PROJEKTIERUNG, NACHTRAG (17 Abläufe D2 et le Kreislauf du Nachtrag, 18 Abläufe, 29 pas). Clé vernetzung:wirkung_projekte_1217 ; chargé par lauf.js SEULEMENT sous la clé.
//  AUCUN déclencheur ; exécuteurs depuis V6.reprise (projekteReprise.js, LOT 45) — à l'origine : la Projektierung (Sicherungsplan, Dossier, Vier-Augen-Prüfung, Schichten) et ce qui
//  part au Auftraggeber sont humains ; le Mitarbeiter écrit son Bautagebuch et confirme ses Aushänge ; le Monatsarchiv suit
//  le Monatsabschluss. Les Glocken de la Projektierung sont déjà automatiques. Piste notée : la relance d'un Aushang non
//  confirmé pourrait suivre le modèle du rappel d'Anforderung (après Ja) — non posée ici.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { wirkungKarteLesen } from "../lauf.js";
import { ichTuerGesten } from "./ichTuer.js";
import { objektTuerGesten, OBJEKT_SCHALTER } from "./objektTuer.js";   // V9b : le brouillon structuré, sous sa clé (AUS)   // V9c : les pas IDENTITAET par la porte ich, sous sa clé (AUS)
import { ICH_SCHALTER } from "../ich.js";
import { PROJEKTE_REPRISE } from "./projekteReprise.js";   // V6.reprise (LOT 45) : le plafond = ce que la porte permet

export const D = "projekte";
const MA = "Handlung des Mitarbeiters selbst";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const PROJ = "Die Projektierung nach dem Sicherungsplan macht und prüft nur ein Mensch";
const AUFTRAGGEBER = "Was an den Auftraggeber geht, gibt nur ein Mensch frei";
const GELD = "Ein Nachtrag ist Geld: nur von Hand";

/** [Ablauf, pas, texte, raison] — les Abläufe D2 que nomment les Regler du lot (VERNETZUNG-ZUORDNUNG.json, champ « gestes »). */
const ZEILEN = [
  ["D2.anschlaege.aushangVeroeffentlichen", "anschlaege.aushangVeroeffentlichen", "Aushang veröffentlichen", "Einen Aushang schreibt nur ein Mensch"],
  ["D2.anschlaege.erinnern", "anschlaege.erinnern", "An unbestätigten Aushang erinnern", "Eine Erinnerung schickt nur ein Mensch (Vorschlag für später notiert)"],
  ["D2.anschlaege.lesebestaetigung", "anschlaege.aushangGelesen", "Aushang lesen und bestätigen", MA],
  ["D2.bautagebuch.eintrag", "bautagebuch.eintragSpeichern", "Bautagebuch-Eintrag schreiben", MA],
  ["D2.bautagebuch.freigabe", "bautagebuch.freigeben", "Bautagebuch freigeben", AUFTRAGGEBER],
  ["D2.bautagebuch.freigabe", "dokumentation.fuerAuftraggeber", "Dokumentation für den Auftraggeber bereitstellen", AUFTRAGGEBER],
  ["D2.dokumentation.erstellenSenden", "dokumentation.erstellen", "Dokumentation erstellen", AUFTRAGGEBER],
  ["D2.dokumentation.erstellenSenden", "dokumentation.senden", "Dokumentation senden", AUFTRAGGEBER],
  ["D2.dokumentation.monatArchiv", "dokumentation.monatArchivieren", "Monat archivieren", "Gehört zum Monatsabschluss: nur von Hand"],
  ["D2.projektierung.schichtAusPlan", "projektierung.schichtAusPlanAnlegen", "Schicht aus dem Sicherungsplan anlegen", PROJ],
  ["D2.projektierung.besetzung", "projektierung.positionenAnlegen", "Offene Positionen anlegen", PROJ],
  ["D2.projektierung.dossierAblegen", "projektierung.pdfAblegen", "Geprüftes Dossier als PDF ablegen", PROJ],
  ["D2.projektierung.planLesen", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.planLesen", "projektierung.lageplanSeiteBehalten", "Seite des Lageplans behalten", PROJ],
  ["D2.projektierung.pruefung", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.pruefung", "projektierung.pdfAblegen", "Geprüftes Dossier als PDF ablegen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.wochenplanUebernehmen", "Plan in den Wochenplan übernehmen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.schichtenSerieAnlegen", "Schichten als Serie anlegen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.lagerMelden", "Material an das Lager melden", PROJ],
  ["D2.projektierung.erinnerungen", "projektierung.erinnerungenGlocke", "Erinnerungen der Projektierung als Glocke", SELBST],
  ["D2.projektierung.pflege", "projektierung.dossierLoeschen", "Dossier löschen", "Braucht einen Grund von einem Menschen"],
  ["D2.projektierung.pflege", "projektierung.hausregelnAendern", "Hausregeln ändern", "Regeln setzt nur ein Mensch"],
  ["D2.projektierung.tafelAufgaben", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.planErneuern", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["projekte.ablauf.nachtragKreislauf", "projekte.mehrleistungAlsNachtrag", "Mehrleistung als Nachtrag erfassen", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragAendern", "Nachtrag ändern", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragNachweisSetzen", "Nachweis des Nachtrags setzen", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.ntAntragDatumFestschreiben", "Datum des NT-Antrags festschreiben", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragStatusSetzen", "Status des Nachtrags setzen", GELD],
];

export const PROJEKTE_GESTEN = zeilenGesten("pj", ZEILEN, PROJEKTE_REPRISE);
export const PROJEKTE_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of PROJEKTE_GESTEN) gesteRegistrieren(g);
  if (wirkungKarteLesen(ICH_SCHALTER)) for (const g of ichTuerGesten(PROJEKTE_GESTEN)) gesteRegistrieren(g);   // V9c : par-dessus, même id
  if (wirkungKarteLesen(OBJEKT_SCHALTER)) for (const g of objektTuerGesten(PROJEKTE_GESTEN)) gesteRegistrieren(g);   // V9b : par-dessus, même id
}
