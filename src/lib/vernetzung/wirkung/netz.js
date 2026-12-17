// ============================================================
//  VERNETZUNG V6.netz.1 (17.12.2026, B5) — BRANCHEMENT DU DOMAINE netz (1/3) : LE JOSAN-ASSISTENT (8 Abläufe, 15 pas).
//  Clé vernetzung:wirkung_netz_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT
//  sous la clé, dans le même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : un Auftrag de Josan part d'une phrase humaine et attend le Ja (vollHandeln.js) ;
//  le Zwilling n'en prépare aucun de lui-même. Seule la préparation d'un Dauerauftrag à l'échéance est déjà faite par le
//  serveur (smart_dauerauftrag_server) : rien de plus. AssistentFrage.jsx n'est pas touché.
//  V6.netz.2–3 (LOT 30) : 71 Regler sans Ablauf, classés dans docs/stand-1217/B.md ; les deux Abläufe nommés par
//  les lignes netz (D2.tagesbericht.ablaufFuehren, 4 pas ; D2.tagesbericht.netzEskalationEinstellen, 6 pas) reçoivent ici leurs gestes, à 1.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { NETZ_REPRISE } from "./netzReprise.js";

export const D = "netz";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const ASSISTENT = "Beim Assistenten fragt und bestätigt ein Mensch";
const MOTOR = "Den Netz-Motor führt und hält die Leitung selbst an; der Zwilling greift nicht ein";
const REGLER = "Die Regler des Netzes stellt die Chefin selbst; der Zwilling verstellt sie nicht";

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
  // V6.netz.1 — Ablauf nommé par la ligne wasWaereKomplett.js:18 (champ gestes) : conduire le moteur du Netz.
  ["D2.tagesbericht.ablaufFuehren", "tagesbericht.ablaufDossierLeitung", "Dossier der Leitung zum Ablauf öffnen", MOTOR],
  ["D2.tagesbericht.ablaufFuehren", "tagesbericht.netzMotorEntscheiden", "Über den nächsten Schritt des Netzes entscheiden", MOTOR],
  ["D2.tagesbericht.ablaufFuehren", "tagesbericht.netzPausieren", "Netz anhalten", MOTOR],
  ["D2.tagesbericht.ablaufFuehren", "tagesbericht.netzFortsetzen", "Netz fortsetzen", MOTOR],
  // V6.netz.3 — l'Ablauf nommé par netz.2–3 (ligne zwillingFunktionRegler.js:54, champ gestes) : les réglages
  // d'escalade, de responsabilité et de Höchstlast du Netz. Ce sont des Regler : le Zwilling ne règle pas ses propres freins.
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.eskalationUebernehmen", "Eskalation übernehmen", REGLER],
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.eskalationZuruecksetzen", "Eskalation zurücksetzen", REGLER],
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.verantwortungUebernehmen", "Verantwortung übernehmen", REGLER],
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.verantwortungZuruecksetzen", "Verantwortung zurücksetzen", REGLER],
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.funktionLastUebernehmen", "Höchstlast je Funktion übernehmen", REGLER],
  ["D2.tagesbericht.netzEskalationEinstellen", "tagesbericht.funktionLastZuruecksetzen", "Höchstlast je Funktion zurücksetzen", REGLER],
];

export const NETZ_GESTEN = zeilenGesten("nz", ZEILEN, NETZ_REPRISE);   // V6.reprise : raison structurelle nommée (netzReprise.js)
export const NETZ_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of NETZ_GESTEN) gesteRegistrieren(g);
}
