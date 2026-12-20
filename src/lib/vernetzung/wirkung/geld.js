// ============================================================
//  VERNETZUNG V6.geld (17.12.2026, B5) — BRANCHEMENT DU DOMAINE geld : STATISTIK ET SMART (18 Abläufe, 40 pas).
//  Clé vernetzung:wirkung_geld_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT
//  sous la clé, dans le même morceau wirkung.
//  AUCUN déclencheur, AUCUN exécuteur : Kostenzuordnung, eigene Kosten, Leistungszeitraum, DATEV, Wirtschafts-Regeln
//  (l'argent) et Entscheidungen, Befunde, Dossiers, Wörterbuch (des décisions) restent humains ; le réglage du modèle KI
//  est à la Chefin ; les relais sont des questions de personnes ; l'abgleich des Dossiers et le Wochenbild sont déjà
//  automatiques. Le geld-Autopilot existant (Freigabe au niveau 4, geldAutopilotLauf1214) n'est pas modifié.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { GELD_REPRISE } from "./geldReprise.js";

export const D = "geld";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const ENTSCHEID = "Diese Entscheidung trifft nur ein Mensch";
const GELD = "Geld und Buchhaltung: nur von Hand";

/** [Ablauf, pas, texte, raison] — dans l'ordre du catalogue (docs/ablaeufe-1217/KATALOG.json). */
const ZEILEN = [
  ["D4.statistik.kostenZuordnung", "statistik.kostenmodellSetzen", "Kostenmodell einstellen", GELD],
  ["D4.statistik.kostenZuordnung", "statistik.kostenZuordnen", "Kosten zuordnen", GELD],
  ["D4.statistik.kostenZuordnung", "statistik.zuordnungenZuruecksetzen", "Zuordnungen zurücksetzen", GELD],
  ["D4.statistik.kostenZuordnung", "befehle.kostenZuordnen", "Kosten zuordnen (Befehl)", GELD],
  ["D4.statistik.eigeneKosten", "statistik.eigeneKostenSpeichern", "Eigene Kosten speichern", GELD],
  ["D4.statistik.eigeneKosten", "statistik.eigeneKostenLoeschen", "Eigene Kosten löschen", GELD],
  ["D4.statistik.leistungszeitraum", "statistik.rechnungZeitraumUebernehmen", "Leistungszeitraum übernehmen", GELD],
  ["D4.statistik.leistungszeitraum", "statistik.rechnungZeitraumZuruecksetzen", "Leistungszeitraum zurücksetzen", GELD],
  ["D4.statistik.leistungszeitraum", "statistik.rechnungZeitraumSetzen", "Leistungszeitraum setzen", GELD],
  ["D4.statistik.datevEinstellungen", "statistik.datevEinstellungenSetzen", "DATEV-Einstellungen setzen", GELD],
  ["D4.statistik.wirtschaftsAlarme", "statistik.wirtschaftRegelnSetzen", "Wirtschafts-Regeln setzen", GELD],
  ["D4.statistik.wirtschaftsAlarme", "statistik.wirtschaftsAlarmeMelden", "Wirtschafts-Alarme melden", GELD],
  ["D4.statistik.entscheidungVorschlag", "statistik.entscheidungVorschlagen", "Entscheidung vorschlagen", ENTSCHEID],
  ["D4.statistik.entscheidungVorschlag", "statistik.entscheidungKorrigieren", "Entscheidung korrigieren", ENTSCHEID],
  ["D4.statistik.befund", "statistik.befundAnlegen", "Befund anlegen", ENTSCHEID],
  ["D4.statistik.befund", "statistik.befundAufgabeVerknuepfen", "Aufgabe mit dem Befund verknüpfen", ENTSCHEID],
  ["D4.statistik.befund", "statistik.befundAbschliessen", "Befund abschließen", ENTSCHEID],
  ["D4.statistik.befund", "statistik.befundZuruecknehmen", "Befund zurücknehmen", ENTSCHEID],
  ["D4.statistik.entscheidungUmsetzen", "statistik.entscheidungStatusSetzen", "Status der Entscheidung setzen", ENTSCHEID],
  ["D4.statistik.entscheidungUmsetzen", "statistik.entscheidungWirkungErfassen", "Wirkung der Entscheidung erfassen", ENTSCHEID],
  ["D4.statistik.entscheidungUmsetzen", "befehle.entscheidungUmsetzen", "Entscheidung umsetzen (Befehl)", ENTSCHEID],
  ["D4.statistik.zuordnungenZuruecksetzen", "statistik.zuordnungenZuruecksetzen", "Zuordnungen zurücksetzen", GELD],
  ["D4.statistik.kostenmodell", "statistik.kostenmodellSetzen", "Kostenmodell einstellen", GELD],
  ["D4.smart.dossierFall", "smart.dossierAnlegen", "Dossier anlegen", ENTSCHEID],
  ["D4.smart.dossierFall", "smart.dossierAufschieben", "Dossier aufschieben", ENTSCHEID],
  ["D4.smart.dossierFall", "smart.dossierEntscheiden", "Dossier entscheiden", ENTSCHEID],
  ["D4.smart.dossierFall", "smart.dossierLoesungBestaetigen", "Lösung des Dossiers bestätigen", ENTSCHEID],
  ["D4.smart.dossierFall", "smart.dossierWiederOeffnen", "Dossier wieder öffnen", ENTSCHEID],
  ["D4.smart.dossierFall", "app.dossierAnlegen", "Dossier anlegen (Plan)", ENTSCHEID],
  ["D4.smart.dossierFall", "app.dossierEntscheiden", "Dossier entscheiden (Plan)", ENTSCHEID],
  ["D4.smart.dossierAbgleich", "smart.dossierAbgleichen", "Dossiers mit der Warteschlange abgleichen", SELBST],
  ["D4.smart.dossierAbgleich", "app.dossierAbgleichen", "Dossiers abgleichen (Plan)", SELBST],
  ["D4.smart.bilanzWochenbild", "smart.bilanzWochenbild", "Wochenbild der Bilanz festhalten", GELD],
  ["D4.smart.bilanzWochenbild", "app.wochenbildVormerken", "Wochenbild vormerken", SELBST],
  ["D4.smart.kiSchalter", "smart.kiSetzen", "KI-Modell ein- oder ausschalten", "Eine Einstellung der Chefin: nur von Hand"],
  ["D4.smart.relaisFrage", "smart.relaisStellen", "Frage an ein anderes Profil weitergeben", "Eine Frage stellt und beantwortet nur ein Mensch"],
  ["D4.smart.relaisAntwort", "smart.relaisBeantworten", "Weitergegebene Frage beantworten", "Eine Frage stellt und beantwortet nur ein Mensch"],
  ["D4.smart.radarAblage", "smart.radarAblegen", "Audit-Probe im Radar ablegen", "Die Probe des QM legt nur ein Mensch ab"],
  ["D4.smart.woerterbuch", "smart.woerterbuchAnnehmen", "Wörterbuch-Vorschlag annehmen", ENTSCHEID],
  ["D4.smart.woerterbuch", "app.woerterbuchAnnehmen", "Wörterbuch-Vorschlag annehmen (Plan)", ENTSCHEID],
];

export const GELD_GESTEN = zeilenGesten("gd", ZEILEN, GELD_REPRISE);   // V6.reprise : portes → exécuteurs (geldReprise.js)
export const GELD_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of GELD_GESTEN) gesteRegistrieren(g);
}
