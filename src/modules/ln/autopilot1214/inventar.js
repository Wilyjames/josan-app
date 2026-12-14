// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — L'INVENTAIRE DU DOMAINE « LN & Projekte » : chaque endroit où le système attend un
//  humain (catalogue docs/ZWILLING-1213/KATALOG-1213.json, domaine leistung, modules ln et projekte, art aktion /
//  entscheidung), et ce qu'il devient (classement ; rien ne tourne d'ici — voir regeln.js) :
//    automatisch — part déjà seul par un mécanisme EXISTANT (la bande « Handeln » du Zwilling), dit dans « warum » ;
//    geplant     — automatisable hors paie, lot suivant (raison et voie dites) ; JAMAIS dans Projekte (décision 14.12) ;
//    mensch      — reste humain, avec la raison, à UN profil (jamais tout le monde).
//  Généré du catalogue (classement à la main), vérifié par le banc ln-autopilot-1214.test.js. Aucun champ de paie.
// ============================================================
export const LN_AUTOPILOT_INVENTAR = Object.freeze([
 {
  "id": "0617818091",
  "ort": "LN-Management · Nach Tag / Ohne LN (Zeitraum)",
  "was": "Akzeptieren",
  "wartet": "Sakra hat LN hochgeladen (Status eingereicht)",
  "wird": "mensch",
  "warum": "Inhaltsprüfung des LN (Unterschrift, Stunden) — Fehler geht zum Kunden; zur Person LN-Management",
  "profil": "dispo:lnb"
 },
 {
  "id": "29c674f99a",
  "ort": "LN-Management · Nach Tag",
  "was": "Ablehnen (mit Grund)",
  "wartet": "LN eingereicht",
  "wird": "mensch",
  "warum": "Ablehnung braucht einen Grund von einem Menschen",
  "profil": "dispo:lnb"
 },
 {
  "id": "be6e261963",
  "ort": "LN-Management · Nach Tag",
  "was": "Entscheidung zurücknehmen",
  "wartet": "LN akzeptiert, manuell",
  "wird": "mensch",
  "warum": "Rücknahme einer Entscheidung: menschlicher Grund",
  "profil": "dispo:lnb"
 },
 {
  "id": "8c37eb1fd1",
  "ort": "LN-Management · Nach Tag",
  "was": "Baustelle entfallen — entkoppeln",
  "wartet": "LN akzeptiert (geprüft), Baustelle entfallen",
  "wird": "mensch",
  "warum": "Entfall der Baustelle: Entscheidung der Leitung",
  "profil": "dispo:lnb"
 },
 {
  "id": "6f3c04c8d2",
  "ort": "LN-Management · Nach Tag",
  "was": "Neu zuordnen / Verschieben",
  "wartet": "manuell (LN falsch zugeordnet)",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "226d94c622",
  "ort": "LN-Management · Nach Tag / Dateien",
  "was": "Datei löschen / Wiederherstellen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "ad821d01a3",
  "ort": "LN-Management · Nach Tag",
  "was": "Sakra anschreiben / Team anschreiben",
  "wartet": "LN fehlt oder ist unklar",
  "wird": "automatisch",
  "warum": "dieselbe Porte wie ba5bb34441 (LN anfordern: Sakras, sonst Team) — läuft über die Zwilling-Bande „Handeln“",
  "profil": "dispo:lnb"
 },
 {
  "id": "cb3956857d",
  "ort": "LN-Management · Nach Tag",
  "was": "per WhatsApp erhalten ✓",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "91a3588045",
  "ort": "LN-Management · Nach Tag",
  "was": "RE setzen ✓",
  "wartet": "LN akzeptiert, Rechnung noch offen",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "1aaba5be4f",
  "ort": "LN-Management · Nach Tag",
  "was": "Einsatzleitung fragen (Klärung)",
  "wartet": "Abweichung LN ↔ Plan",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "97067f2ed3",
  "ort": "LN-Management · Klärung",
  "was": "Klärung beantworten",
  "wartet": "Glocke ln_klaerung (Frage gestellt)",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "f08f4c0c90",
  "ort": "LN-Management · Klärung",
  "was": "Klärung abschließen (finale Entscheidung) / Korrigieren",
  "wartet": "Antwort der Einsatzleitung liegt vor",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "1746e84f5c",
  "ort": "LN-Management · Schicht",
  "was": "LN-Art setzen (Papier / digital)",
  "wartet": "manuell (Schalter LN-Papier an)",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "ba5bb34441",
  "ort": "LN-Management · Ohne LN (Zeitraum) · Box",
  "was": "LN anfordern / Erneut erinnern",
  "wartet": "Baustelle ohne LN",
  "wird": "automatisch",
  "warum": "läuft bereits über die Zwilling-Bande „Handeln“ (Regel ln_fehlt, bandHandlungLn.js, Migration 20261213740500): erste Anforderung von allein, mit Rückgängig, Stufe am Regler — kein zweiter Motor (Entscheidung DOK 14.12.)",
  "profil": "dispo:lnb"
 },
 {
  "id": "f0b7882ea7",
  "ort": "LN-Management · Ohne LN (Zeitraum) · Box",
  "was": "Box akzeptieren",
  "wartet": "LN für Zeitraum vorhanden",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "fe41d03b08",
  "ort": "LN-Management · Ohne LN (Zeitraum) · Box",
  "was": "Zuordnen: Manuell / Zeitraum auf alle Baustellen / Nach A-Nummer / Aus Datencenter",
  "wartet": "LN-Datei ohne Zuordnung",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "86791830f9",
  "ort": "LN-Management · Box",
  "was": "LN selbst hochladen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "9741ddfb6d",
  "ort": "LN-Management · Box",
  "was": "Anderer Baustelle zuordnen / Zeitraum-Zuordnung aufheben",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "790a060994",
  "ort": "LN-Management · Nach Tag / Zeitraum",
  "was": "Fehlende anmahnen",
  "wartet": "LN fehlen in der Woche",
  "wird": "geplant",
  "warum": "als 2. Aktion der Zwilling-Bande vorgesehen (Entscheidung DOK 14.12.); wartet auf die Entscheidung zum Rückweg: eine Mahnung lässt sich nicht zurücknehmen (BAND_HANDELN_NUR_KLICK) — Regel fertig in regeln.js, nichts läuft",
  "profil": "dispo:lnb"
 },
 {
  "id": "e105adf658",
  "ort": "LN-Management · Papier-LN",
  "was": "Papier-LN mit Leistungszeitraum ablegen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "d161b5889a",
  "ort": "LN-Management · Rechnungen",
  "was": "Bestätigen & RE setzen",
  "wartet": "Rechnungs-Vorschlag aus dem Rechnungsausgang",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "ec317bc3ac",
  "ort": "LN-Management · Rechnungen",
  "was": "Vorschlag ablehnen / Wieder als Vorschlag",
  "wartet": "Rechnungs-Vorschlag",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "cb1fe5cabf",
  "ort": "LN-Management · Rechnungen",
  "was": "Rechnung zuordnen (manuell / A-Nummer / Zeitraum) & RE setzen",
  "wartet": "LN akzeptiert ohne Rechnung",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "13da7261da",
  "ort": "LN-Management · Rechnungen",
  "was": "Zuordnung aufheben",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "f15dc696a5",
  "ort": "LN-Management · Rechnungen",
  "was": "RE setzen (nachsetzen)",
  "wartet": "Rechnung zugeordnet, RE-Haken fehlt",
  "wird": "geplant",
  "warum": "umkehrbar — RE-Haken nachsetzen, wenn Rechnung schon zugeordnet; Abstimmung mit AUTO-GELD",
  "profil": "dispo:lnb"
 },
 {
  "id": "087853f25d",
  "ort": "LN-Management · Rechnungen",
  "was": "Zahlungseingang setzen / zurücknehmen",
  "wartet": "Geld eingegangen",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "6d7add5cc7",
  "ort": "LN-Management · Rechnungen",
  "was": "Nachtrag abrechnen …",
  "wartet": "Nachtrag genehmigt (abrechenbar)",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "0ab7a5b80f",
  "ort": "LN-Management · Erlös je Schicht",
  "was": "Rechnung der Schicht zuordnen / entfernen (mit Begründung)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "9fe8ecdfdc",
  "ort": "LN-Management · Tankbelege",
  "was": "Tankbeleg zuordnen / Zuordnung ändern / aufheben",
  "wartet": "Tankbeleg mit Datei ohne Zuordnung",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "4b8f44ef66",
  "ort": "LN-Management · Tankbelege",
  "was": "Vorgeschlagene Zuordnung freigeben / verwerfen",
  "wartet": "Zuordnungs-Vorschlag offen",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "0dda394400",
  "ort": "LN-Management · Tankbelege",
  "was": "Tankbeleg-Datei löschen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "e43caab606",
  "ort": "LN-Management · Sakra-Kanal",
  "was": "Nachricht senden / anpinnen / zurücknehmen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "ac619ce26f",
  "ort": "Mitarbeiter · Anträge · Leistungsnachweise",
  "was": "Leistungsnachweis hochladen",
  "wartet": "Glocke ln_angefordert (LN angefordert)",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "78d7eed420",
  "ort": "Mitarbeiter · Anträge · Leistungsnachweise",
  "was": "Korrigieren & neu hochladen",
  "wartet": "Glocke ln_abgelehnt / ln_in_korrektur",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "dbe3bfa2a3",
  "ort": "Mitarbeiter · Anträge · Leistungsnachweise",
  "was": "neu hochladen / entfernen",
  "wartet": "LN eingereicht, noch nicht geprüft",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "02d941610f",
  "ort": "LN · Postfach (Baustellen-Postfach)",
  "was": "Zuordnen (Baustelle und Leistungszeitraum bestätigen)",
  "wartet": "LN eingegangen ohne bestätigte Zuordnung",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:lnb"
 },
 {
  "id": "4e1eddfe3c",
  "ort": "LN · Postfach",
  "was": "Bereit zur Unterschrift / Zur Unterschrift senden (Freigabe)",
  "wartet": "Fassung geprüft",
  "wird": "mensch",
  "warum": "Freigabe zur Unterschrift: Prüfung der Fassung",
  "profil": "dispo:lnb"
 },
 {
  "id": "e4fdb486bf",
  "ort": "LN · Postfach",
  "was": "Annehmen",
  "wartet": "Rücklauf liegt vor, zugeordnet",
  "wird": "mensch",
  "warum": "Annahme = Prüfung des unterschriebenen Rücklaufs",
  "profil": "dispo:lnb"
 },
 {
  "id": "ca172417ef",
  "ort": "LN · Postfach",
  "was": "Trotz offener Punkte annehmen (Prüfdialog)",
  "wartet": "offene Prüfpunkte vor Annahme",
  "wird": "mensch",
  "warum": "Annahme trotz offener Punkte: bewusste Entscheidung",
  "profil": "dispo:lnb"
 },
 {
  "id": "08099938b4",
  "ort": "LN · Postfach",
  "was": "Korrektur anfordern (Mangel benennen)",
  "wartet": "Rücklauf fehlerhaft",
  "wird": "mensch",
  "warum": "Mangel benennen: menschliche Prüfung",
  "profil": "dispo:lnb"
 },
 {
  "id": "4d54599733",
  "ort": "LN · Postfach",
  "was": "Annahme zurücknehmen (mit Grund)",
  "wartet": "LN angenommen, manuell",
  "wird": "mensch",
  "warum": "Rücknahme mit Grund",
  "profil": "dispo:lnb"
 },
 {
  "id": "853fe97a40",
  "ort": "LN · Postfach",
  "was": "Archivieren",
  "wartet": "Archivierung vorgeschlagen (angenommen, KW zu, Datei leer)",
  "wird": "geplant",
  "warum": "umkehrbar (Archiv zurückholen) — sofort, sobald Archivvorschlag gemessen; Recht dokument_archivieren nur GF/Admin: Serverweg nötig",
  "profil": "dispo:lnb"
 },
 {
  "id": "165f524c0a",
  "ort": "LN · Postfach",
  "was": "Priorität ändern (mit Grund)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "0a1027690b",
  "ort": "LN · Postfach · Deckung",
  "was": "Erwartung bestätigen / Bestätigung zurücknehmen",
  "wartet": "Leistung im Plan ohne bestätigte Erwartung",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "2e3b7668a5",
  "ort": "LN · Postfach · Deckung",
  "was": "Ausnahme nennen / zurücknehmen",
  "wartet": "Erwartung bestätigt, kein LN",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "619bb48339",
  "ort": "LN · Postfach · Deckung",
  "was": "Woche dokumentarisch abschließen / Woche wieder öffnen (mit Grund)",
  "wartet": "alle Erwartungen der KW gedeckt oder mit Ausnahme",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "ebf8ef5cfe",
  "ort": "LN · Postfach",
  "was": "Unterschrift anfordern (Anfrage senden / Text kopieren)",
  "wartet": "Unterschrift oder Seite fehlt",
  "wird": "geplant",
  "warum": "geht an Empfänger — nach 24 Std. Einspruch (Zwilling-Band hat dafür schon die Schreibung)",
  "profil": "dispo:lnb"
 },
 {
  "id": "b25319a81b",
  "ort": "LN · Postfach",
  "was": "Neuen Eingang ablegen (Scan/QR)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "74de6dbc07",
  "ort": "LN · Postfach",
  "was": "Korrekturgrund-Liste ein-/ausschalten",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "c99f58a704",
  "ort": "LN-Dossier",
  "was": "Phase setzen / Phase zurücknehmen (mit Grund)",
  "wartet": "manuell nach Lesen der Belege",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "eeff4c629a",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "Vorbereitung anlegen",
  "wartet": "Periode ohne Vorbereitung",
  "wird": "geplant",
  "warum": "umkehrbar — Vorbereitung für Periode ohne Vorbereitung anlegen, sofort",
  "profil": "dispo:lnb"
 },
 {
  "id": "f4cbdba847",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "An den Sakra senden / Zur Unterschrift senden",
  "wartet": "Vorbereitung fertig, Pflichtangaben vollständig",
  "wird": "geplant",
  "warum": "geht an den Sakra/Kunden — nach 24 Std. Einspruch, wenn Pflichtangaben vollständig",
  "profil": "dispo:lnb"
 },
 {
  "id": "7db7c50462",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "Neuen Planstand nachziehen",
  "wartet": "Vorbereitung veraltet (Plan geändert)",
  "wird": "geplant",
  "warum": "umkehrbar — Vorbereitung auf neuen Planstand nachziehen, sofort",
  "profil": "dispo:lnb"
 },
 {
  "id": "9e7011f639",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "Pflichtangabe quittieren / Quittung zurücknehmen / übernehmen",
  "wartet": "Pflichtangabe fehlt",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "98a4efbdda",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "Änderungen speichern (LN-Angaben korrigieren)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "3672fae4b5",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "Akte anlegen",
  "wartet": "Baustelle ohne Akte",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): die Akte gehört zur Baustelle/zum Projekt — bleibt beim Menschen",
  "profil": "dispo:lnb"
 },
 {
  "id": "8cfe602677",
  "ort": "LN · Vorbereiten (LNW)",
  "was": "LN-Zeitraum speichern",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "38f625185d",
  "ort": "LN · Pflichtliste",
  "was": "LNW-Typ für Kunde bestätigen",
  "wartet": "Kunde ohne LNW-Typ",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:lnb"
 },
 {
  "id": "ad43a8941f",
  "ort": "LN-Management",
  "was": "Nie benutzte Vorbereitungen archivieren",
  "wartet": "manuell (Aufräumen)",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:lnb"
 },
 {
  "id": "adfcb2da0e",
  "ort": "Projekte · LN-Versand",
  "was": "Jetzt versenden (nur freigegebene)",
  "wartet": "LN freigegeben, noch nicht versendet",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "97d18d708e",
  "ort": "Projekte · LN-Versand",
  "was": "Erneut senden (mit Grund)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "7fa320b8b6",
  "ort": "Projekte · LN-Versand",
  "was": "Verpasste Termine — Versand nachholen?",
  "wartet": "automatischer Termin verpasst",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "9084a07869",
  "ort": "Projekte · LN-Versand · Rückläufe",
  "was": "Unterschrift Bauüberwacher vorhanden ✓ (Rücklauf einem LN zuordnen) / Verwerfen",
  "wartet": "Antwort-Mail eingegangen (Rücklauf)",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "7291efb3c5",
  "ort": "Projekte · LN-Versand · Einstellungen",
  "was": "Empfänger, Standardnachricht und Versandplan speichern",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "5099db80cb",
  "ort": "Projekte · LN-Versand · Absender",
  "was": "Absender hinzufügen / aktivieren / abwesend melden / Testmail",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "3f0cadfeec",
  "ort": "Projekt · Leistungsnachweis — LN-Modus",
  "was": "LN-Modus (Standard / Infrago Büro), LN-Buchstabe, «Unterschrift vor Freigabe erforderlich» setzen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "e73f5c47b3",
  "ort": "Projekte & Nachträge",
  "was": "Neues Projekt anlegen (auch aus Plan-Nummern ohne Projekt übernehmen)",
  "wartet": "manuell / Nummer im Plan ohne Projekt",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "6beb79b3cf",
  "ort": "Projekt-Detail",
  "was": "Projekt archivieren / Aus dem Archiv holen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "835fea1b81",
  "ort": "Projekt-Detail",
  "was": "Projekt löschen (Wort LÖSCHEN + Grund)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "50ef629914",
  "ort": "Projekt-Detail · Zuordnung",
  "was": "Baustelle / A-Nummer dem Projekt zuordnen oder entfernen",
  "wartet": "passende Baustellen des Kunden vorgeschlagen",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "b610deae35",
  "ort": "Projekt-Detail · Soll / Budget",
  "was": "Soll-Stunden, Verkaufspreise, Material-Soll und Budget speichern",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "d3544fb8c3",
  "ort": "Projekt-Detail · Ist",
  "was": "Ist von Hand korrigieren",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "06517ae3b5",
  "ort": "Projekte · Katalog",
  "was": "Kundenkatalog-Preis je Funktion setzen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "b1f574de96",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Als Nachtrag erfassen (Kandidat Mehrstunden/Budget)",
  "wartet": "Ist über Soll (Kandidat)",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "4d9bd84ed1",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag frei erfassen / bearbeiten",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "e0af30d848",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag zur Prüfung geben",
  "wartet": "Nachtrag erfasst",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "f56da55361",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag einreichen (beim Kunden)",
  "wartet": "Nachtrag geprüft",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "c28db2ac59",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag genehmigt (Kunde) / abgelehnt (Kunde) — mit genehmigter Menge",
  "wartet": "Nachtrag eingereicht",
  "wird": "mensch",
  "warum": "Antwort des Kunden (genehmigt/abgelehnt, Menge) wird erfasst, nicht erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "3df4591396",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag abgerechnet (Rechnungs-Nr. Pflicht)",
  "wartet": "Nachtrag genehmigt",
  "wird": "mensch",
  "warum": "Rechnungs-Nr. Pflicht — Bereich AUTO-GELD",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "6b697c96c7",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachtrag stornieren / zurück zu erfasst",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "3c1c852982",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Nachweis anhängen / speichern",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "9b8e0ebcc7",
  "ort": "Projekt-Detail · Nachträge",
  "was": "Zahlungseingang erfassen (freiwillig)",
  "wartet": "Nachtrag abgerechnet",
  "wird": "mensch",
  "warum": "Zahlungseingang — Bereich AUTO-GELD",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "83e1cf3eae",
  "ort": "Projekt-Detail · Nachträge",
  "was": "PDF (für den Kunden) erzeugen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "d2b04934e9",
  "ort": "Einsatz / Wochenplan-Kasten",
  "was": "Mehrleistung melden (Menge, Fotos)",
  "wartet": "Mehrleistung auf der Baustelle",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "4a6424522d",
  "ort": "Projekt-Detail · Mehrleistungen",
  "was": "Als Nachtrag erfassen (gemeldete Mehrleistung übernehmen)",
  "wartet": "Glocke mehrleistung_gemeldet",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "81f3da902f",
  "ort": "Projekt-Detail · Nachtrag (Terrain)",
  "was": "Mehrleistung bestätigen",
  "wartet": "Nachtrag aus Mehrleistung",
  "wird": "mensch",
  "warum": "Bestätigung der Mehrleistung vor Ort",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "112c60b418",
  "ort": "Projekt-Detail · Nachtrag (Terrain)",
  "was": "LN / Nachweis beifügen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "ad9168dc7e",
  "ort": "Projekt-Detail · LV / Lose",
  "was": "LV importieren (Mengenermittlung xlsx) — Prüfen / Übernehmen",
  "wartet": "manuell (neues LV)",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "65f82afde3",
  "ort": "Projekt-Detail · LV / Lose",
  "was": "LN speichern (Abruf: LN-Nummer + Mengen je Position)",
  "wartet": "LN abgerechnet",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "a436ffb92a",
  "ort": "Projekt-Detail · LV / Lose",
  "was": "Abruf-Vorschlag aus gesendetem LN übernehmen",
  "wartet": "LN gesendet (Schalter Abruf-Vorschlag)",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "639043d34e",
  "ort": "Projekt-Detail · LV / Lose",
  "was": "Nachtrag beantragen (Los fast ausgeschöpft)",
  "wartet": "LV-Alarm",
  "wird": "mensch",
  "warum": "Entscheidung der Eigentümerin (14.12.): alles in Projekte läuft nicht automatisch — bleibt beim Menschen (höchstens Vorschlag oder Glocke an das richtige Profil)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "3dd71b4e9e",
  "ort": "Projekt-Detail · LV-Nachtrag",
  "was": "Nachtrag LV erfassen (Positionen, Mengen, neue NT-Positionen)",
  "wartet": "LV-Alarm / manuell",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "413f0f6447",
  "ort": "Projekt-Detail · Tracker · NT-Antrag",
  "was": "Ins Register übernehmen / PDF",
  "wartet": "Menge NT eingetragen",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "bbb6f7b758",
  "ort": "Projekt-Detail · Tracker · Los",
  "was": "LN-Zeile korrigieren / entfernen; Rechnung brutto, Bemerkung eintragen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "9e15cdfdf7",
  "ort": "Projekt-Detail · Tracker · Parameter",
  "was": "Parameter speichern (Alarmschwellen, Projektende …)",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "b87759d370",
  "ort": "Projekt-Detail · Machbarkeit",
  "was": "Machbarkeit prüfen / Variante speichern (mit Grund)",
  "wartet": "neue Anfrage/Projekt",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "b265b9521c",
  "ort": "Projekt-Detail · Machbarkeit",
  "was": "Unter Bedingungen annehmen / Verwerfen",
  "wartet": "Variante gespeichert",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "42a37ff10b",
  "ort": "Akte",
  "was": "Akte anlegen / Register setzen / konsolidieren",
  "wartet": "Baustelle ohne Akte",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "8684311cef",
  "ort": "Akte",
  "was": "Audit-Probe / Audit-Paket vorbereiten",
  "wartet": "manuell (Audit)",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "39f918624a",
  "ort": "Akte",
  "was": "Abschluss vorbereiten",
  "wartet": "Baustelle endet",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "67763d35ac",
  "ort": "Akte · Checkliste",
  "was": "Punkt geprüft («Ich habe diesen Punkt vor Ort geprüft») / Prüfung zurücknehmen",
  "wartet": "Checkliste der Baustelle",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "c7d733be5c",
  "ort": "Akte · Checkliste",
  "was": "Entwurf in das Baustellen-Postfach legen / Neue Version aus dem aktuellen Plan erzeugen",
  "wartet": "manuell / Plan geändert",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "66c4797f9d",
  "ort": "Akte · Checkliste",
  "was": "Diese Akte nehmen (Baustelle berührt mehrere Akten) / Akte anlegen und Entwurf erzeugen",
  "wartet": "mehrdeutige Akte",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "d074bd5e4a",
  "ort": "Akte · Kontrolle vorbereiten",
  "was": "Baustellenkontrolle vorbereiten / herunterladen",
  "wartet": "manuell",
  "wird": "mensch",
  "warum": "Eingabe oder Korrektur eines Menschen — kein Auslöser, nichts zu erraten",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "4b664b13a7",
  "ort": "Akte · Kontrolle vorbereiten",
  "was": "Vorlage freigeben / Freigabe zurückziehen (QM-Freigabe)",
  "wartet": "neue interne Version der Vorlage",
  "wird": "mensch",
  "warum": "Entscheidung mit Grund oder Prüfung durch einen Menschen (Profil LN-Management)",
  "profil": "dispo:projektmanager"
 },
 {
  "id": "bb8cac2e06",
  "ort": "Akte · Kontrolle erfassen",
  "was": "Erfassung speichern (Sicherungskräfte, Bemerkungen, Mängel mit Frist und Verantwortlichem)",
  "wartet": "Kontrolle durchgeführt",
  "wird": "mensch",
  "warum": "Handlung mit menschlicher Eingabe (Menge, Datei, Unterschrift)",
  "profil": "dispo:projektmanager"
 }
].map((z) => Object.freeze(z)));
