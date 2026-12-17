// ============================================================
//  VERNETZUNG V6.netz.1 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE netz (1/3) : LE JOSAN-ASSISTENT (8 Abläufe, 15 pas).
//  Clé vernetzung:wirkung_netz_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT
//  sous la clé, dans le même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : un Auftrag de Josan part d'une phrase humaine et attend le Ja (vollHandeln.js) ;
//  le Zwilling n'en prépare aucun de lui-même. Seule la préparation d'un Dauerauftrag à l'échéance est déjà faite par le
//  serveur (smart_dauerauftrag_server) : rien de plus. AssistentFrage.jsx n'est pas touché.
//  V6.netz.2–3 : des Regler sans Ablauf du catalogue (moteur du Netz, Signal- et Funktions-Regler) — sous-lots à part.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";

export const D = "netz";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const ASSISTENT = "Beim Assistenten fragt und bestätigt ein Mensch";

/** [Ablauf, pas, texte, raison] — dans l'ordre du catalogue (docs/ablaeufe-1217/KATALOG.json). */
const ZEILEN = [
  ["D4.assistent.auftragMitJa", "assistent.entwurfVorbereiten", "Entwurf eines Auftrags vorbereiten", ASSISTENT],
  ["D4.assistent.auftragMitJa", "assistent.auftragAusfuehren", "Auftrag nach Ja ausführen", ASSISTENT],
  ["D4.assistent.auftragMitJa", "assistent.auftragZuruecknehmen", "Auftrag zurücknehmen", ASSISTENT],
  ["D4.assistent.szenario", "assistent.szenarioSpeichern", "Antwort als Szenario speichern", ASSISTENT],
  ["D4.assistent.relais", "assistent.relaisSenden", "Frage an das zuständige Profil weitergeben", ASSISTENT],
  ["D4.assistent.geste", "assistent.gesteAusfuehren", "Vorgeschlagene Geste ausführen", ASSISTENT],
  ["D4.assistent.auftragsliste", "assistent.auftragAnnehmen", "Auftrag annehmen oder verwerfen", ASSISTENT],
  ["D4.assistent.dauerauftragGeraet", "assistent.dauerauftragAnlegen", "Dauerauftrag auf dem Gerät anlegen", ASSISTENT],
  ["D4.assistent.dauerauftragGeraet", "assistent.dauerauftragGetan", "Dauerauftrag als erledigt buchen", ASSISTENT],
  ["D5.assistent.dauerauftragVorbereiten", "assistent.dauerauftragSetzen", "Dauerauftrag setzen", ASSISTENT],
  ["D5.assistent.dauerauftragVorbereiten", "assistent.vorbereiten", "Dauerauftrag zur Fälligkeit vorbereiten", SELBST],
  ["D5.assistent.dauerauftragVorbereiten", "assistent.vorbereitungAntworten", "Auf die Vorbereitung antworten", ASSISTENT],
  ["D5.assistent.dauerauftragVorbereiten", "assistent.dauerauftraegeSichern", "Daueraufträge sichern", ASSISTENT],
  ["D4.assistent.lernen", "assistent.rueckmeldungGeben", "Rückmeldung an Josan geben", ASSISTENT],
  ["D4.assistent.lernen", "assistent.lernenZuruecksetzen", "Gelerntes zurücksetzen", ASSISTENT],
];

export const NETZ_GESTEN = zeilenGesten("nz", ZEILEN);
export const NETZ_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of NETZ_GESTEN) gesteRegistrieren(g);
}
