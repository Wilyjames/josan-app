// ============================================================
//  08.11.2026 · LAUF 4 · B1 — LES DONNÉES DE LA MAQUETTE « Team MA »
//  (coord/uebergabe : maquettes/team.html#ma @ 78c2eecb84), pour la porte
//  pixels : en ?dev=ma, l'app doit montrer EXACTEMENT ce que montre la
//  maquette (personnes MA-xx, Baustellen, messages, chiffres), au moment de
//  la maquette : Mo., 09.11.2026, « vor » (avant le début de la Schicht).
//
//  DONNÉES SEULEMENT. Ce fichier n'importe rien, n'écrit rien et n'est
//  appelé par personne : le semis dans les magasins viendra par le point
//  d'appel commun des fichiers maquette-<fenêtre> (socle demandé à A/A1 :
//  horloge figée, « moi » = MA-13, appel depuis App.jsx sous jeton). Il ne
//  doit jamais entrer dans un build de production (`*.demodata.js`, chargé à
//  la demande, comme les autres fichiers de ce dossier).
//
//  Relevé PAR OUTIL sur la maquette rendue (Chromium 390×844, mêmes clics que
//  la conversion brute) : textes copiés tels quels, aucun ajout. Rangé par
//  SOURCE métier, pour que chaque ligne aille dans le magasin qui la porte
//  dans l'app (colonne « code » de cmp/INTERACTIONS.md).
// ============================================================

export const MAQUETTE_B1_QUELLE = "coord/uebergabe:maquettes/team.html#ma @ 78c2eecb84";

/** L'instant de la maquette (heure de Berlin) et la personne connectée. */
// B1-r8 (Wortlaut 484 ④) : aucune date en dur — le jour de la maquette se dérive de l'horloge de la démo : le lundi qui vient
// (ou aujourd'hui si c'est lundi). À l'heure de l'image (Mo. 09.11.2026 06:52, Berlin) il rend le même jour qu'avant.
function maquetteB1Tag(jetzt = new Date()) {
  const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), 12);
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export const MAQUETTE_B1_MOMENT = Object.freeze({ get tag() { return maquetteB1Tag(); }, uhr: "06:52", zustand: "vor" });
export const MAQUETTE_B1_ICH = Object.freeze({ id: "m13", name: "MA-13" });

/** En-tête de Team et compteurs des onglets (lus, jamais posés : la porte
 *  vérifie que les sources donnent ces chiffres). */
export const MAQUETTE_B1_KOPF = Object.freeze({
  titel: "Team",
  zaehler: { chats: 11, fuerDich: 14, mitteilungen: 20 },
  archiviert: 2,
  heute: { zeit: "07:00–16:00", baustelle: "BS-014 Nordring", ort: "Sakra · Gleis 3", offenePunkte: 13, ueberfaellig: 4 },
});

/** Liste « Chats », dans l'ordre de la maquette. `quelle` = le magasin de
 *  l'app ; `zeit` = horodatage affiché ; `ungelesen` = pastille. */
export const MAQUETTE_B1_CHATS = Object.freeze([
  { id: "bs014", quelle: "bau", titel: "BS-014 Nordring", zeit: "06:58", von: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ungelesen: 1 },
  { id: "alle", quelle: "alle", titel: "Alle Mitarbeiter", zeit: "06:24", von: null, text: "Verstanden, gebe ich an meine Kolonne weiter.", ungelesen: 1, gelesenHaken: true },
  { id: "g-unt", quelle: "gruppe", titel: "Unterweisung Gleisbereich", zeit: "Gestern", von: "Disposition", text: "Unterweisung: Arbeiten im Gleisbereich", ungelesen: 2 },
  { id: "bs021", quelle: "bau", titel: "BS-021 Hafenblock", zeit: "Gestern", von: "MA-7", text: "Ab Mo., 16.11. seid ihr hier eingeplant. Baustelleneinrichtung ab 7 Uhr.", ungelesen: 0 },
  { id: "abt-ln", quelle: "abteilung", abteilung: "ln", kurz: "LN", titel: "LN-Management", zeit: "Gestern", von: null, text: "Leistungsnachweis abgelehnt: BS-014 Nordring · Fr., 06.11. · Grund: Unterschrift fehlt", ungelesen: 1 },
  { id: "m13", quelle: "disposition", kurz: "DI", titel: "Disposition", zeit: "07:10", von: null, text: "Verfügbarkeit für KW 47 melden", ungelesen: 6 },
  { id: "sakra", quelle: "sakra", titel: "Sakra-Kanal", zeit: "08:20", von: "MA-20", text: "BS-033 ist hochgeladen.", ungelesen: 2 },
  { id: "abt-kraft", quelle: "abteilung", abteilung: "kraftstoff", kurz: "KR", titel: "Kraftstoff", zeit: "08:01", von: null, text: "Tankbeleg fehlt noch: KA-121 · Werkstatt", ungelesen: 2 },
  { id: "qm", quelle: "abteilung", abteilung: "qm", kurz: "QU", titel: "Qualitätsstelle", zeit: "07:12", von: null, text: "Deine Erklärung ist gefragt: Abweichung auf BS-014", ungelesen: 1 },
  { id: "brett", quelle: "brett", titel: "Schwarzes Brett", zeit: "07:30", von: "MA-1", text: "Aushang: Neue Sicherheitsunterweisung Arbeiten im Gleisbereich. Bitte lesen und bestätigen.", ungelesen: 1 },
  { id: "abt-einsatz", quelle: "abteilung", abteilung: "einsatzleitung", kurz: "EI", titel: "Einsatzleitung", zeit: "07:05", von: null, text: "Stellungnahme erbeten: Fr., 06.11. · BS-014 Nordring · Verspätung", ungelesen: 1 },
  { id: "abt-lager", quelle: "abteilung", abteilung: "material", kurz: "MA", titel: "Materialwirtschaft", zeit: "07:20", von: null, text: "Material-Rückgabe: 4 Absperrgitter von BS-007 bitte bis Fr., 13.11. zurückgeben", ungelesen: 2 },
  { id: "abt-pers", quelle: "abteilung", abteilung: "verwaltung", kurz: "VE", titel: "Verwaltung", zeit: "Montag", von: null, text: "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgebucht, Rest 11 Tage.", ungelesen: 0 },
]);

/** « Für dich · Offen » : la demande de Tausch, puis les cartes par groupe
 *  d'échéance, dans l'ordre de la maquette. */
export const MAQUETTE_B1_TAUSCH_AN_MICH = Object.freeze([
  { von: "MA-16", schicht: "Mi., 11.11. · BS-021 Hafenblock · 07:00–15:30", grund: "Arzttermin am Vormittag" },
]);
export const MAQUETTE_B1_FUER_DICH = Object.freeze([
  { gruppe: "Dringend", quelle: "ln", ref: "x39", titel: "Leistungsnachweis fehlt", zeile: "BS-021 Hafenblock · Di., 03.11.", frist: "Überfällig" },
  { gruppe: "Dringend", quelle: "ln", ref: "x32", titel: "LN abgelehnt · bitte korrigieren", zeile: "BS-014 Nordring · Fr., 06.11. · A-2291", frist: "Überfällig" },
  { gruppe: "Dringend", quelle: "kraftstoff", ref: "x33", titel: "Tankbeleg seit einer Woche offen", zeile: "KA-118 · 68,40 € gesendet am Mo., 02.11.", frist: "Überfällig" },
  { gruppe: "Dringend", quelle: "kraftstoff", ref: "x34", titel: "Tankbeleg fehlt noch", zeile: "KA-121 · Werkstatt · 42,00 € gesendet am Fr., 06.11.", frist: "Überfällig" },
  { gruppe: "Dringend", quelle: "bestaetigung", ref: null, titel: "Schicht bestätigen · geändert", zeile: "Mi., 11.11. · 06:30–15:00 (vorher 07:00–15:30)", frist: "in 4 Std." },
  { gruppe: "Heute & morgen", quelle: "aufgabe", ref: null, titel: "Bitte die Betra fotografieren und hier schicken.", zeile: "Von Disposition · Disposition", frist: "heute 17:00" },
  { gruppe: "Heute & morgen", quelle: "wochenplan", ref: null, titel: "Dein Wochenplan · KW 46", zeile: "Mo., 09.11. – Sa., 14.11. · 5 Schichten", frist: "morgen" },
  { gruppe: "Später", quelle: "aushang", ref: null, titel: "Aushang: Sicherheitsunterweisung", zeile: "Arbeiten im Gleisbereich · gültig ab 09.11.", frist: "Mo. 09.11." },
  { gruppe: "Später", quelle: "gruppe", ref: "g-unt", titel: "Unterweisung: Arbeiten im Gleisbereich", zeile: "Neue Regeln für Sperrpausen und Posten ab 09.11.", frist: "Mo. 09.11." },
  { gruppe: "Später", quelle: "stellungnahme", ref: "x41", titel: "✍ STELLUNGNAHME ERBETEN", zeile: "Fr., 06.11. · BS-014 Nordring · Verspätung (Check-in 07:24 statt 07:00)", frist: "Di. 10.11." },
  { gruppe: "Später", quelle: "qm", ref: "x42", titel: "Deine Erklärung ist gefragt", zeile: "Abweichung · BS-014 Nordring · Do., 05.11.: Absperrung nicht wie im Plan", frist: "Mi. 11.11." },
  { gruppe: "Später", quelle: "verfuegbarkeit", ref: null, titel: "Verfügbarkeit für KW 47 melden", zeile: "Mo., 16.11. – Fr., 20.11.", frist: "Mi. 11.11." },
  { gruppe: "Später", quelle: "material", ref: null, titel: "Material-Rückgabe", zeile: "Absperrgitter · 4 Stück · BS-007 Lindenhof", frist: "Fr. 13.11." },
]);

/** « Für dich · Gesendet » : les envois, groupés par Abteilung destinataire. */
export const MAQUETTE_B1_GESENDET = Object.freeze([
  { abteilung: "verwaltung", kurz: "VE", titel: "Verwaltung", eintraege: [
    { art: "urlaub", titel: "Urlaubsantrag", an: "An Verwaltung", schritte: ["Gesendet", "In Bearbeitung", "Genehmigt"] },
  ] },
]);
