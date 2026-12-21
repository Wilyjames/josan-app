// ============================================================
//  Planspiel 1215 · STADT 3D — Schicht „netz“ (Vordergrund und Rand der Stadt).
//  1) Das Josan-Netz (z 43..57): 17 Funktionen als Bahnhöfe, 53 Abläufe als Linien (Bögen von Bahnhof zu Bahnhof, jede
//     Linie auf ihrer eigenen Spur), 46 Signaltürme, 183 Weichen je Funktion, 8 Starter im Stellwerk, Aufgaben als Kisten,
//     Eskalationstreppe J+1 → J+5, Blockaden-Turm (5 Ebenen × 4 Gründe), 8 Ereignisse des Konzepts (Kap. 13).
//  2) Die 9 Bereiche (z 58..64) mit 72 Modulhäusern (+1 Konzept-Platz), 67 Verhalten als Fenster, 1019 Schalter als Lichter.
//  3) Der Boulevard der Phasen um die ganze Stadt (x −6..106, z −6..70): Phasen, 8 Umsetzungsschritte, Audits, 15 Korrekturen,
//     Schutz an den Toren.
//  Vertrag: docs/planspiel-1215/stadt/AGENTEN.md. Zahlen kommen aus dem Adapter (window.PlanspielAdapter) ; die Tabellen unten
//  sind wörtlich aus dem Code gelesen (Quelle je Tabelle) — hier wird nichts gerechnet, nur gezählt und gezeichnet.
// ============================================================
(() => {
  const Z = window.ZS; if (!Z) return;
  const T = () => window.THREE;
  const esc = Z.esc;

  // ---------- Tabellen aus dem Code (generiert von scratchpad/netz/gen.py, Lesung 15.12.2026) ----------
  // Ablauf-Namen und Schritt-Titel : src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json
  const TITEL = {"abwesenheit_ersatz":["Krankmeldung oder Absage: Ersatz und Folgen (Ergänzung zur Kette)",["Krankmeldung des Mitarbeiters erfassen und AU-Bescheinigung anfordern","Nachweise des Ersatzes prüfen (Führerschein, Schulungen)","Kunden über den Personalwechsel informieren","Abwesenheit für die Stundenprüfung vermerken"]],"altfall_klaerung":["Altfall: Klärung eines offenen Altfalls",["Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären","Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen","Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen"]],"arbeitsunfall":["Arbeitsunfall eines Mitarbeiters",["Unfallmeldung aufnehmen, Baustelle und Ersatz sichern","Baustelle koordinieren: Unfallort prüfen und Sicherung anpassen","Arbeitsunfall: Verbandbuch prüfen und Unfallanzeige an die BG senden","Unfall als Nichtkonformität bewerten und Maßnahme festlegen","Ausfallzeit für die Lohnabrechnung vermerken"]],"audit_probe":["Audit-Probe und Nachweis-Paket (Ergänzung zur Kette)",["Fehlende LN zur Audit-Probe nachreichen"]],"auslagen":["Auslagenerstattung eines Mitarbeiters",["Antrag und Beleg des Mitarbeiters aufnehmen","Auslage dem Einsatz zuordnen und bestätigen","Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten","Beleg in Lexoffice zuordnen","Zahlung erfassen"]],"ausschreibung_angebot":["Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe",["Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen","Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)","Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren","Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen","Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen","Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben"]],"austritt":["Austritt eines Mitarbeiters",["Personalwesen: Kündigung und Austrittsdatum erfassen","Mitarbeiter aus der Einsatzplanung nehmen und Ersatz einplanen","Fahrzeugrückgabe prüfen (Rückgabeprotokoll)","Material und PSA zurücknehmen","Auszug aus der Unterkunft abwickeln","Offene Tankbelege und Rückzahlungen klären","Austritt: Sozialversicherung abmelden und Personalakte archivieren","Austritt: Endabrechnung und Arbeitspapiere"]],"baustellenende":["Baustellenende: Abschluss einer Baustelle (Ergänzung zur Kette)",["Baustellenende in der Einsatztabelle eintragen","Fahrzeugrückgabe der Baustelle prüfen (Protokoll)","Schlussrechnung der Baustelle vorbereiten und schreiben","Baustellendokumentation prüfen und archivieren"]],"eingangsrechnung":["Eingangsrechnung bis Zahlung",["Rechnungsprüfung, Eingangsrechnung in Lexoffice zuordnen und Partner pflegen","Rechnungsprüfung und Angaben in der Eingangsrechnungs-Übersicht","Zahlung in der Eingangs- und Ausgangsrechnungs-Tabelle erfassen"]],"einsatz_zur_rechnung":["Vom Einsatz zur Rechnung",["Einsatz abgeschlossen: Einsatztabelle aktualisieren","Schichtverfolgung abschließen und LN pflegen","Aktuelle Leistungsnachweise verarbeiten und Eingang in der Einsatztabelle eintragen","Rechnung vorbereiten und schreiben","Ausgangsrechnungs-Tabelle pflegen","Rechnung der Baustelle im Plan bestätigen (RE-Haken)","Ausgangsrechnung in Lexoffice zuordnen (DB, Raten) und Zahlung verfolgen","Steuerberater: Rechnungen übermitteln"]],"fahrgemeinschaft_ausfall":["Fahrer einer Fahrgemeinschaft fällt aus",["Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren","Fahrzeug an den neuen Fahrer übergeben (Übernahmeprotokoll)","Tankfreigabe auf den neuen Fahrer umstellen"]],"fahrzeug":["Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung",["Fuhrpark: Anmeldung, TÜV oder Wartung terminieren","Autoversicherung prüfen und aktualisieren","Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern","Kfz-Kosten des Fahrzeugs erfassen","Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen","Zahlung erfassen"]],"fahrzeug_nehmen":["Fahrzeug nehmen: Übernahme durch einen Mitarbeiter",["Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen","Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)","Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)","Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten"]],"fahrzeug_rueckgabe":["Fahrzeug zurückgeben: Rückgabe durch einen Mitarbeiter",["Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos)","Tankstand und Tankverlauf bei der Rückgabe abgleichen","Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben"]],"fahrzeug_schaden":["Panne, Schaden oder Unfall mit einem Fahrzeug",["Panne oder Schaden aufnehmen und Ersatzfahrzeug stellen","Fahrzeugausfall in der Einsatzplanung berücksichtigen","Autoversicherung: Schaden melden und Werkstatt beauftragen","Schuldfrage klären und Kfz-Kosten erfassen","Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters","Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen","Zahlung erfassen"]],"fuehrerschein_kontrolle":["Führerschein: Kontrolle und Erneuerung",["Führerscheine der Fahrer kontrollieren (Ablauf, Klasse)","Führerschein & Schulung: Nachweis in der Personalakte erneuern","Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen"]],"jahresabschluss":["Jahresabschluss und Bilanz",["Inventur: Lagerbestand erfassen","Inventur: Fahrzeuge und Anlagen erfassen","Bilanz – Vorbereitung: Inventarliste und Unterlagen","Konten abstimmen und offene Posten klären (Steuerberater)","Bilanz vorbereiten und mit dem Steuerberater abgeben (Jahresabschluss)","Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen"]],"ln_anforderung":["Leistungsnachweis: Anforderung bis Eingang",["LN-Anforderungen an die Baustelle senden (Sakra, Mitarbeiter)","LN anmahnen und Unterschrift des Kunden einholen","Eingegangenen LN verarbeiten und Einsatztabelle mit dem Eingang aktualisieren","Abweichungen zwischen LN und Einsatztabelle klären","Alte Leistungsnachweise nachsuchen und ablegen"]],"material_qr":["Material per QR-Code nehmen und zurückgeben",["QR-Ausgabe des Mitarbeiters prüfen und Bestand buchen","QR-Rückgabe des Mitarbeiters prüfen und entscheiden (Zustand, Menge)","Lagerbestand verfolgen und Nachbestellung melden"]],"material_verlust":["Material nicht erhalten, verloren oder defekt",["Nicht erhalten, Verlust und Defekt bearbeiten: Meldung prüfen","Ersatzmaterial für die Baustelle sicherstellen","Verlust buchen oder Defekt erledigen (Reparatur, Ersatz)","Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters","Materialbestellung für den Ersatz auslösen"]],"materialbestellung":["Material- und PSA-Bestellung",["Lagerbestand verfolgen: Bestand prüfen und Bedarf melden","Lagerbestand verfolgen: Material bestellen","Wareneingang prüfen und Lagerbestand verfolgen","Lieferantenrechnung in Lexoffice zuordnen","Rechnungsprüfung","Zahlung erfassen"]],"mietmaterial":["Mietmaterial: Anmietung bis Rückgabe",["Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)","Mietmaterial: anmieten, Preis und Kaution erfassen","Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben","Mietmaterial: Rückgabe bestätigen und Kosten verfolgen","Mietrechnung in Lexoffice zuordnen","Kosten der Baustelle zuordnen und Zahlung erfassen"]],"mitarbeitergespraech":["Mitarbeitergespräch oder sonstiger Antrag",["Antrag aufnehmen und Termin mit der Geschäftsführung vereinbaren","Termin mit dem Einsatz abstimmen","Ergebnis in der Personalakte dokumentieren und dem Mitarbeiter antworten"]],"monatsabschluss_lohn":["Monatsabschluss Stunden und Lohn",["Einsatztabelle des Monats abschließen","Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege)","Rückzahlungen und Lohnabzüge aus Tank des Monats melden","Stundenprüfung mit den Mitarbeitern","Lohnabrechnung mit Niquelle erstellen und Monatsabschluss schließen","Kontoführung: Lohnzahlungen anweisen und abgleichen","Steuerberater: Lohnjournal übermitteln"]],"nachtrag":["Nachtrag bei einem Projekt: vom Erkennen bis zur Abrechnung",["Mehrleistung auf der Baustelle melden (Menge, Fotos, LN)","Nachträge erfassen und prüfen","Brücke Einsatzleitung–Rechnungswesen: LN und Nachweise der Mehrleistung beifügen","Nachtrag beim Kunden einreichen und der Geschäftsführung zur Entscheidung vorlegen","Verfolgung Nachträge: Entscheidung nachhalten und abrechnen","Ausgangsrechnungs-Tabelle pflegen","Nachtragsrechnung in Lexoffice zuordnen"]],"nachweis_ablauf":["Ablauf eines Nachweises: Erneuerung",["Ablauf von Nachweisen überwachen: Dokument beim Mitarbeiter anfordern","Betroffene Schichten bis zur Erneuerung absichern","Eingereichtes Dokument prüfen und freigeben","Nachweis für Audit und Ecota ablegen"]],"neue_baustelle":["Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette)",["Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen","Sicherungspläne erstellen und Baustelle koordinieren","Fahrzeugbedarf der neuen Baustelle decken","Unterkunftsbedarf der neuen Baustelle prüfen und Unterkünfte buchen","Baustellencheckliste und Qualitätsvorgaben prüfen","Baustellenstart bestätigen und Baustelle verfolgen","Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart"]],"neueinstellung":["Neueinstellung eines Mitarbeiters (Ergänzung zur Kette)",["Personalwesen: Vertrag erstellen","Stammdaten anlegen und Sozialversicherung anmelden","PSA & Materialbestellung: PSA bestellen","PSA und Arbeitsmaterial ausgeben","Unterkunft organisieren, falls nötig"]],"nichtkonformitaet":["Nichtkonformität: Bewertung bis Abschluss",["Nichtkonformitäten bewerten und Maßnahmen festlegen","Maßnahme auf der Baustelle umsetzen und melden","Baustellencheck: Wirksamkeit der Maßnahme prüfen","Nichtkonformität zum Abschluss vorlegen und dokumentieren","Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten"]],"problem_baustelle":["Problem auf der Baustelle (Meldung eines Mitarbeiters)",["Problemmeldung des Mitarbeiters aufnehmen und klären","Baustelle koordinieren: vor Ort klären und Sicherung anpassen","Lösung umsetzen und dem Mitarbeiter antworten"]],"projekt_controlling":["Projekt-Controlling: Budget, Soll/Ist und Rentabilität",["Projekt-Budget und Soll/Ist pflegen","Ist-Stunden und Einsätze je Projekt bestätigen","Kosten- und Erlös-Zuordnung je Baustelle prüfen","Abweichungen Soll/Ist und mögliche Nachträge erkennen","Statistik: Rentabilität an die Geschäftsführung berichten"]],"projekt_wochenstatus":["Großprojekt: Wochenstand und Steuerung",["Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)","Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern","Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen"]],"prozess_verbesserung":["Prozess verbessern (App, Tabellen, Vorlagen)",["Prozessautomatisierung: Verbesserung beschreiben","Optimierung der App und der Excel-Tabellen umsetzen (Verwaltungs-Cockpit)","QM-Freigabe der Vorlagen, neuen Ablauf einführen und alle Beteiligten schulen"]],"qm_jahresbewertung":["QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen",["Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)","Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern","Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen","QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren"]],"qualitaet_baustelle":["Qualitätsprüfung und Ecota-Nachweis",["Baustellencheck planen (Ecota, Nachhaltigkeit)","Baustellencheck mit der Baustellencheckliste durchführen","Mängel aus dem Baustellencheck beheben","Schulungsnachweise der Mitarbeiter prüfen","Ergebnis dokumentieren und Ecota-Zertifikat pflegen"]],"rechnung_verfolgung":["Offene Ausgangsrechnung: Verfolgung und Mahnung",["Verfolgung Ausgangsrechnungen: offene Posten feststellen","Ansprechpartner: Kunden wegen der offenen Rechnung kontaktieren","Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen","Zahlung erfassen oder Mahnung vorbereiten und berichten"]],"schicht_tausch":["Schicht-Tausch zwischen zwei Mitarbeitern",["Tausch prüfen (Qualifikation, Fahrzeug, Unterkunft) und im Plan umsetzen","Fahrzeugzuordnung nach dem Tausch anpassen","Belegung der Unterkunft nach dem Tausch anpassen","Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen"]],"sicherungsplan":["Sicherungsplan: Planung, Vier-Augen-Prüfung und Betra",["Sicherungspläne erstellen und das Dossier zur Prüfung geben","Planprüfung der Sicherungspläne (Vier-Augen)","Betra-Antrag stellen und verfolgen","Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten","Geprüften Sicherungsplan im Nachweis-Paket ablegen"]],"steuer_finanzamt":["Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung",["Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen","Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen","Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF","Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)","Kontoführung: Steuerzahlung erfassen und abgleichen"]],"storno_ausgangsrechnung":["Storno einer Ausgangsrechnung",["Storno prüfen und erstellen","Bearbeitung Storno in der Ausgangsrechnungs-Tabelle","LN und Einsatztabelle anpassen","Korrigierte Rechnung vorbereiten, schreiben und in der Ausgangsrechnungs-Tabelle eintragen","Storno in Lexoffice zuordnen","Steuerberater informieren"]],"strafzettel":["Strafzettel bearbeiten",["Strafzettelbrief scannen und erfassen","Fahrer zur Tatzeit aus Zuordnung und Protokollen ermitteln","Fahrer am Tattag in der Einsatztabelle bestätigen","Anhörungsbogen beantworten","Lohnabzüge prüfen: Bußgeld erstatten oder abziehen","Zahlung erfassen"]],"tank_beleg_fehlt":["Tankbeleg fehlt: Rückfrage, Belegverlust und Rückzahlung",["Fehlenden Tankbeleg beim Mitarbeiter anmahnen","Fahrten und Einsatz am Tanktag bestätigen","Belegverlust erfassen oder Rückzahlung und Lohnabzug vorschlagen","Lohnabzüge prüfen: vorgeschlagenen Tank-Abzug entscheiden","Rückzahlung oder Abzug in der Kontoführung abgleichen"]],"tank_kontrolle":["Monatliche Tankkontrolle: Verbrauch und Fahrtkosten",["Tankverlauf und Verbrauch je Fahrzeug kontrollieren","Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen","Tankgeld oder Unterkunft: Fahrtkosten mit der Einsatzleitung abwägen","Einsatzplanung nach den Fahrtkosten anpassen","Statistik: Tankkosten je Baustelle prüfen"]],"tankbeleg":["Tankanfrage eines Mitarbeiters bis zur Buchung",["Tankanfragen der Mitarbeiter prüfen und freigeben","Tankbeleg prüfen (Betrag, OCR, Doppelbeleg) und für Lexoffice bereitstellen","Tankrechnung in Lexoffice zuordnen","Kontoführung: Zahlung abgleichen"]],"unterkunft":["Unterkunft für eine Baustelle",["Bedarf melden: Baustelle, Zeitraum, Anzahl Personen","Tankgeld oder Unterkunft: Fahrtkosten abwägen","Unterkünfte suchen und buchen","Mietverträge, Kaution und Unterlagen ablegen","Mitarbeiter einer Unterkunft zuweisen (Belegung)","Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen","Rechnung der Unterkunft in Lexoffice zuordnen","Zahlung erfassen"]],"unterkunft_auszug":["Auszug aus einer Unterkunft und Kündigung",["Belegung beenden, Auszug terminieren und Leerstand prüfen","Auszug, Schlüssel und Schäden abwickeln","Unterkunft: Kündigung des Mietvertrags und Rückzahlung der Kaution","Schlussrechnung der Unterkunft in Lexoffice zuordnen","Kaution und Zahlungen in der Kontoführung abgleichen"]],"unterkunft_einzug":["Einzug eines Mitarbeiters in eine Unterkunft",["Freies Bett suchen und Mitarbeiter zuweisen (Belegung)","Adresse, Schlüssel und Hausregeln an den Mitarbeiter senden","Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen"]],"unterkunft_problem":["Problem in der Unterkunft (Meldung eines Mitarbeiters)",["Probleme in der Unterkunft bearbeiten: Meldung übernehmen und mit dem Vermieter klären","Einsatz der betroffenen Mitarbeiter prüfen","Schaden oder Mangel dokumentieren","Problem erledigen und dem Mitarbeiter antworten","Lohnabzüge prüfen: Kostenbeteiligung bei verursachtem Schaden"]],"unterweisung_schulung":["Unterweisung und Schulung",["Schulungsbedarf feststellen (Ecota, Nachhaltigkeit)","Unterweisungen und Schulungen planen und ankündigen","Teilnehmer in der Einsatzplanung freistellen","Teilnahme und Zertifikat in der Personalakte ablegen","Wirksamkeit dokumentieren und Ecota-Nachweis pflegen"]],"urlaub_antrag":["Urlaubsantrag eines Mitarbeiters",["Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen","Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen","Entscheidung im Antrag eintragen und den Mitarbeiter informieren","Urlaub für die Lohnabrechnung vermerken"]],"ust_bwa":["Monatliche Umsatzsteuer und BWA",["Tankbelege des Monats für Lexoffice bereitstellen","Eingangsrechnungen des Monats vollständig zuordnen und Umsatzsteuer-Voranmeldung vorprüfen","Ausgangsrechnungen des Monats in Lexoffice zuordnen","Prüfung der Umsatzsteuer-Voranmeldung und BWA anfordern"]],"vorschuss":["Vorschussantrag eines Mitarbeiters",["Vorschussanträge bearbeiten: prüfen und entscheiden","Kontoführung: Vorschuss auszahlen und erfassen","Vorschuss in der Lohnabrechnung verrechnen"]],"wochenplan_bestaetigung":["Wochenplan senden und Bestätigungen der Mitarbeiter",["Wochenplan senden und Bestätigungen nachhalten (Absagen, offene Antworten)","Fahrzeugbedarf aus dem Wochenplan decken (Spalte Auto)","Unterkunftsbedarf aus dem Wochenplan prüfen und Mitarbeiter zuweisen","Materialvorbereitung der Woche je Baustelle","Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen"]]};
  // Die 183 Drähte [id, von, nach, wirkung s|m|b] : src/lib/zwilling/drahtVorschlaege.js (+ drahtT15, T15bis, LnOffenbach1208, NkVerw1214, ResPsa1214)
  const DR = [["S01","kalender:woechentlich","wochenplan_bestaetigung","s"],["S02","regel:tausch_offen","schicht_tausch","s"],["S03","glocke:ma_absage","abwesenheit_ersatz","s"],["S04","kette:abwesenheit","abwesenheit_ersatz","s"],["S05","glocke:antrag_neu","abwesenheit_ersatz","s"],["S06","glocke:krank_aus_durchfuehrung","abwesenheit_ersatz","s"],["S07","glocke:arbeitsunfall","arbeitsunfall","s"],["S08","glocke:antrag_neu","urlaub_antrag","s"],["S09","glocke:antrag_neu","vorschuss","s"],["S10","glocke:antrag_neu","mitarbeitergespraech","s"],["S11","ereignis:antrag:auslagen","auslagen","s"],["S12","kette:aufnahme","neueinstellung","s"],["S13","ereignis:verwaltung:austritt","austritt","s"],["S14","regel:nachweis_laeuft_ab","nachweis_ablauf","s"],["S15","regel:pflicht_vor_einsatz","nachweis_ablauf","s"],["S16","regel:ma_nicht_planbar","nachweis_ablauf","s"],["S17","kette:erneuerung_nachweis","nachweis_ablauf","s"],["S18","glocke:unterweisung_faellig","unterweisung_schulung","s"],["S20","glocke:machbarkeit_angenommen","neue_baustelle","s"],["S21","kette:neuer_auftrag","neue_baustelle","s"],["S22","regel:schicht_problem","problem_baustelle","s"],["S23","glocke:ma_problem","problem_baustelle","s"],["S24","glocke:ma_notfall","problem_baustelle","s"],["S25","glocke:bautagebuch_behinderung","problem_baustelle","s"],["S26","regel:kontrolle_offen","qualitaet_baustelle","s"],["S27","regel:nk_bewertung_offen","nichtkonformitaet","s"],["S28","glocke:nichtkonformitaet_qm_neu","nichtkonformitaet","s"],["S29","kette:audit_probe","audit_probe","s"],["S30","kette:baustellenende","baustellenende","s"],["S31","ereignis:plan:baustelle_abgeschlossen","baustellenende","s"],["S32","kalender:jaehrlich","audit_probe","s"],["S40","regel:ln_fehlt","ln_anforderung","s"],["S41","glocke:ln_akzeptiert","einsatz_zur_rechnung","s"],["S42","regel:lv_alarm","nachtrag","s"],["S43","ereignis:rechnung:ausgang_ueberfaellig","rechnung_verfolgung","s"],["S44","ereignis:rechnung:storno","storno_ausgangsrechnung","s"],["S45","ereignis:rechnung:eingang","eingangsrechnung","s"],["S46","kalender:monatlich","projekt_controlling","s"],["S47","kalender:monatlich","monatsabschluss_lohn","s"],["S48","kalender:monatlich","ust_bwa","s"],["S49","kalender:jaehrlich","jahresabschluss","s"],["S50","regel:fahrzeug_tuev_laeuft_ab","fahrzeug","s"],["S51","kette:erneuerung_tuev","fahrzeug","s"],["S52","ereignis:fuhrpark:wartung_faellig","fahrzeug","s"],["S53","ereignis:fuhrpark:versicherung_faellig","fahrzeug","s"],["S96","ereignis:fuhrpark:tuev_faellig","fahrzeug","s"],["S54","regel:fuehrerschein_laeuft_ab","fuehrerschein_kontrolle","s"],["S55","kette:erneuerung_fuehrerschein","fuehrerschein_kontrolle","s"],["S56","kalender:halbjaehrlich","fuehrerschein_kontrolle","s"],["S57","regel:fahrzeug_bedarf","fahrzeug_nehmen","s"],["S58","glocke:fz_anfrage","fahrzeug_nehmen","s"],["S59","glocke:fahrzeug_entzogen","fahrzeug_rueckgabe","s"],["S60","glocke:fz_panne","fahrzeug_schaden","s"],["S61","glocke:fahrgemeinschaft_fahrzeug_problem","fahrzeug_schaden","s"],["S62","glocke:fz_protokoll","fahrzeug_schaden","s"],["S97","ereignis:fuhrpark:rueckgabe_mangel","fahrzeug_schaden","s"],["S63","ereignis:fuhrpark:bussgeld","strafzettel","s"],["S64","regel:kraftstoff_offen","tankbeleg","s"],["S65","regel:beleg_fehlt","tank_beleg_fehlt","s"],["S66","glocke:tankbeleg_verloren_gemeldet","tank_beleg_fehlt","s"],["S67","kalender:monatlich","tank_kontrolle","s"],["S68","glocke:fahrgemeinschaft_fahrer_ausgefallen","fahrgemeinschaft_ausfall","s"],["S69","glocke:fahrgemeinschaft_fahrer_fehlt","fahrgemeinschaft_ausfall","s"],["S70","regel:fahrt_nach_planaenderung","fahrgemeinschaft_ausfall","s"],["S80","regel:material_nicht_bereit","material_verlust","s"],["S81","glocke:material_verlust_ma","material_verlust","s"],["S82","glocke:verlust_nachtraeglich","material_verlust","s"],["S83","glocke:material_uebergabe_fehlgeschlagen","material_verlust","s"],["S84","regel:bestand_niedrig","materialbestellung","s"],["S85","kette:erneuerung_material","materialbestellung","s"],["S86","glocke:material_mitgenommen","material_qr","s"],["S87","glocke:material_rueckgabe_pruefung","material_qr","s"],["S88","ereignis:projektierung:geprueft","mietmaterial","s"],["S90","regel:unterkunft_fehlt","unterkunft","s"],["S91","glocke:unterkunft_vertrag_ablauf","unterkunft_auszug","s"],["S92","glocke:unterkunft_leerstand_warnung","unterkunft_auszug","s"],["S93","glocke:unterkunft_problem","unterkunft_problem","s"],["S95","glocke:qm_nachfass","prozess_verbesserung","s"],["U01","schritt:neue_baustelle#2","sicherungsplan","s"],["U02","schritt:neue_baustelle#3","fahrzeug_nehmen","s"],["U03","schritt:neue_baustelle#4","unterkunft","s"],["U04","schritt:neue_baustelle#5","qualitaet_baustelle","s"],["U05","schritt:arbeitsunfall#4","nichtkonformitaet","s"],["U06","schritt:austritt#3","fahrzeug_rueckgabe","s"],["U07","schritt:austritt#5","unterkunft_auszug","s"],["U08","schritt:baustellenende#2","fahrzeug_rueckgabe","s"],["U09","schritt:material_verlust#5","materialbestellung","s"],["U10","schritt:neueinstellung#3","materialbestellung","s"],["U11","schritt:neueinstellung#5","unterkunft_einzug","s"],["U12","schritt:wochenplan_bestaetigung#3","unterkunft_einzug","s"],["U13","schritt:wochenplan_bestaetigung#2","fahrzeug_nehmen","s"],["U14","schritt:nachtrag#5","rechnung_verfolgung","s"],["U15","schritt:qualitaet_baustelle#4","unterweisung_schulung","s"],["U16","schritt:projekt_controlling#4","nachtrag","s"],["U17","schritt:unterkunft#2","tank_kontrolle","s"],["F01","ende:arbeitsunfall","abwesenheit_ersatz","s"],["F02","ende:urlaub_antrag","abwesenheit_ersatz","s"],["F03","ende:abwesenheit_ersatz","fahrgemeinschaft_ausfall","s"],["F04","ende:abwesenheit_ersatz","unterkunft_einzug","s"],["F05","ende:neueinstellung","unterweisung_schulung","s"],["F06","ende:baustellenende","unterkunft_auszug","s"],["F07","ende:baustellenende","prozess_verbesserung","s"],["F08","ende:einsatz_zur_rechnung","rechnung_verfolgung","s"],["F09","ende:storno_ausgangsrechnung","einsatz_zur_rechnung","s"],["F10","ende:qualitaet_baustelle","nichtkonformitaet","s"],["F11","ende:problem_baustelle","nichtkonformitaet","s"],["F12","ende:unterkunft_problem","nichtkonformitaet","s"],["F13","ende:nichtkonformitaet","unterweisung_schulung","s"],["F14","ende:nichtkonformitaet","prozess_verbesserung","s"],["F15","ende:nichtkonformitaet","audit_probe","s"],["F16","ende:schicht_tausch","wochenplan_bestaetigung","s"],["F17","ende:fuehrerschein_kontrolle","fahrzeug_rueckgabe","s"],["F18","ende:fahrzeug_schaden","strafzettel","s"],["F19","ende:monatsabschluss_lohn","ust_bwa","s"],["F20","ende:tank_kontrolle","fahrzeug","s"],["F21","ende:neue_baustelle","mietmaterial","s"],["R01","glocke:ln_angefordert","ln_anforderung#1","m"],["R02","glocke:ln_unterschrift_angefordert","ln_anforderung#2","m"],["R03","glocke:ln_eingereicht","ln_anforderung#3","m"],["R04","glocke:ln_abgelehnt","ln_anforderung#4","m"],["R05","glocke:ln_klaerung","ln_anforderung#4","m"],["R06","regel:rechnung_fehlt","einsatz_zur_rechnung#4","m"],["R07","glocke:rechnung_zuordnung_vorschlag","einsatz_zur_rechnung#7","m"],["R08","glocke:rechnung_zugeordnet","einsatz_zur_rechnung#7","m"],["R09","glocke:nachtrag_eingereicht","nachtrag#4","m"],["R10","glocke:nachtrag_entschieden","nachtrag#5","m"],["R11","glocke:nachtrag_abrechenbar","nachtrag#6","m"],["R12","glocke:tankbeleg_eingereicht","tankbeleg#2","m"],["R13","glocke:tankbeleg_doppelt","tankbeleg#2","m"],["R14","glocke:tankbeleg_mahnung","tank_beleg_fehlt#1","m"],["R15","glocke:kraftstoff_rueckzahlung","tank_beleg_fehlt#3","m"],["R16","glocke:kraftstoff_ueber_schaetzung","tank_kontrolle#1","m"],["R17","glocke:fz_protokoll","fahrzeug_nehmen#2","m"],["R18","glocke:fz_protokoll","fahrzeug_rueckgabe#1","m"],["R19","glocke:fz_ohne_uebergabe","fahrzeug_nehmen#2","m"],["R20","glocke:unterkunft_kuendigungsfrist","unterkunft_auszug#3","m"],["R21","glocke:unterkunft_zugewiesen","unterkunft#5","m"],["R22","glocke:unterkunft_zahlung_ueberfaellig","unterkunft#8","m"],["R23","glocke:unterkunft_kaution","unterkunft_auszug#3","m"],["R24","glocke:unterkunft_problem_status","unterkunft_problem#1","m"],["R25","glocke:material_ausgegeben","material_qr#1","m"],["R26","glocke:material_rueckgabe_faellig","material_qr#2","m"],["R27","glocke:nichtkonformitaet","nichtkonformitaet#2","m"],["R28","glocke:qm_freigabe","qualitaet_baustelle#5","m"],["R29","glocke:projektierung_erinnerung","sicherungsplan#2","m"],["R30","glocke:dokument_angefordert","nachweis_ablauf#1","m"],["R31","glocke:dokument_freigegeben","nachweis_ablauf#3","m"],["R32","glocke:schulung_angekuendigt","unterweisung_schulung#2","m"],["R33","glocke:bestaetigung_offen","wochenplan_bestaetigung#1","m"],["R34","glocke:tausch_kollege","schicht_tausch#1","m"],["R35","glocke:schicht_nicht_durchgefuehrt","einsatz_zur_rechnung#1","m"],["R36","glocke:fahrgemeinschaft_empfang","fahrgemeinschaft_ausfall#1","m"],["R37","glocke:au_eingegangen","abwesenheit_ersatz#1","m"],["R38","glocke:einsatz_freigabe_angefordert","urlaub_antrag#2","m"],["B01","glocke:tausch_zurueckgezogen","schicht_tausch","b"],["B02","glocke:tausch_umgesetzt","schicht_tausch","b"],["B03","glocke:unterkunft_problem_erledigt","unterkunft_problem","b"],["B04","glocke:material_nicht_erhalten_zurueckgezogen","material_verlust","b"],["B05","glocke:urlaub_storniert","urlaub_antrag","b"],["B06","glocke:fahrgemeinschaft_storno","fahrgemeinschaft_ausfall","b"],["B07","glocke:kraftstoff_anfrage_abgelehnt","tankbeleg","b"],["B08","ereignis:rechnung:bezahlt","rechnung_verfolgung","b"],["S98","kalender:jaehrlich","qm_jahresbewertung","s"],["S99","kalender:woechentlich","projekt_wochenstatus","s"],["F22","ende:qm_jahresbewertung","prozess_verbesserung","s"],["F23","ende:projekt_wochenstatus","nachtrag","s"],["F24","ende:altfall_klaerung","prozess_verbesserung","s"],["S100","ereignis:fuhrpark:adac_faellig","fahrzeug","s"],["S101","ereignis:material:miete_ende","mietmaterial","s"],["S102","ereignis:material:bestand_niedrig","materialbestellung","s"],["S103","ereignis:fuehrerschein:laeuft_ab","fuehrerschein_kontrolle","s"],["S104","ereignis:plan:schicht_problem","problem_baustelle","s"],["S105","ereignis:plan:fahrzeug_bedarf","fahrzeug_nehmen","s"],["S106","ereignis:plan:unterkunft_fehlt","unterkunft","s"],["S107","ereignis:plan:fahrt_nach_planaenderung","fahrgemeinschaft_ausfall","s"],["S108","ereignis:plan:material_nicht_bereit","material_verlust","s"],["R39","glocke:ln_ruecklauf_bestaetigt","ln_anforderung#3","m"],["S109","glocke:ln_ruecklauf_bestaetigt","einsatz_zur_rechnung","s"],["R40","regel:nk_frist_ueberschritten","nichtkonformitaet#2","m"],["R41","regel:nk_wirksamkeit_offen","nichtkonformitaet#3","m"],["S110","regel:nk_frist_ueberschritten","nichtkonformitaet","s"],["S111","regel:nk_wirksamkeit_offen","nichtkonformitaet","s"],["S112","ereignis:psa:unter_mindest","materialbestellung","s"]];
  // Die 67 Verhalten und ihre Ansichten : src/modules/zwillingRegler/verhalten/register.js (VERHALTEN, VERHALTEN_JE_VIEW)
  const VH = {"V":{"band":{"c":true,"s":null,"t":"Was die Bande selbst zeigt","d":null,"m":[]},"bestaetigung_risiko":{"c":true,"s":null,"t":"Bestätigungen mit Risiko zuerst, nach den Antwortgewohnheiten; Schichten bis Montag ohne Zusage gemeldet","d":"src/modules/zwillingRegler/verhalten/bestaetigungRisiko.js","m":["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"]},"durchfuehrung_abgleich":{"c":true,"s":null,"t":"Nur Widersprüche zwischen Plan und Ist; Übereinstimmendes gesammelt zur Feststellung","d":"src/modules/zwillingRegler/verhalten/planIstAbgleich.js","m":["src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx"]},"bestaetigung_erinnerung":{"c":true,"s":null,"t":"Erinnerung zum richtigen Zeitpunkt, nach der gewohnten Antwortzeit jeder Person","d":"src/modules/zwillingRegler/verhalten/erinnerungZeitpunkt.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"ln_vorbereitet_geprueft":{"c":true,"s":null,"t":"LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft (Auftragsnummer, Funktionen, Unterschrift), Rücklauf vorhergesagt, Nachfassen zum richtigen Zeitpunkt","d":"src/modules/zwillingRegler/verhalten/lnZwilling.js","m":["src/modules/ln/components/LnPruefPanel.jsx"]},"ln_postfach_erwartet":{"c":true,"s":null,"t":"Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen","d":"src/modules/zwillingRegler/verhalten/lnZwilling.js","m":["src/modules/dateien/components/BaustellenPostfach.jsx"]},"fuhrpark_plan":{"c":true,"s":null,"t":"Fahrzeug aus dem Plan vorgeschlagen; TÜV, Führerschein und Versicherung gegen die künftigen Schichten; ein offener Schaden macht das Fahrzeug unverfügbar und ordnet die Fahrten neu","d":"src/modules/zwillingRegler/verhalten/fuhrparkZwilling.js","m":["src/modules/fuhrpark/components/FuhrparkBereich.jsx"]},"unterkunft_plan":{"c":true,"s":null,"t":"Buchungen gegen den Plan, bezahltes leeres Bett und Kapazität gemeldet; Unterkunft oder Tankgeld bleibt der Vergleich des Schirms","d":"src/modules/zwillingRegler/verhalten/unterkunftZwilling.js","m":["src/modules/unterkunft/components/UnterkunftBereich.jsx"]},"fahrgemeinschaft_plan":{"c":true,"s":null,"t":"Gruppen bei jeder Planänderung und jeder Absage neu gerechnet, die übrigen Mitfahrer genannt, bester Kompromiss der Kilometer","d":"src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js","m":["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"]},"material_bestand":{"c":true,"s":null,"t":"Bedarf aus dem Plan; Mindestbestand vorhergesagt; Rückgaben am Baustellenende ausgelöst (der Bedarf der Projektierung bleibt im Lager-Abgleich der Projektierung)","d":"src/modules/zwillingRegler/verhalten/materialZwilling.js","m":["src/modules/material/components/MaterialModulKopf.jsx"]},"material_rueckgaben":{"c":true,"s":null,"t":"Rückgaben am Baustellenende ausgelöst, überfällige zuerst","d":"src/modules/zwillingRegler/verhalten/materialZwilling.js","m":["src/modules/material/components/MaterialVerfolgung.jsx"]},"projekte_huelle":{"c":true,"s":null,"t":"LV-Hülle bis zum Ende vorhergesagt, Nachtrag rechtzeitig, Funktion außerhalb des LV schon beim Planen","d":"src/modules/zwillingRegler/verhalten/projekteZwilling.js","m":["src/modules/projekte/components/ProjekteBereich.jsx"]},"projektierung_bedarf":{"c":true,"s":null,"t":"Bedarf an Personen, Funktionen und Material aus dem gelesenen Sicherungsplan, gegen die Vorplanung","d":"src/modules/zwillingRegler/verhalten/projekteZwilling.js","m":["src/modules/projektierung/components/ProjektierungBereich.jsx"]},"kraftstoff_plan":{"c":true,"s":null,"t":"Anfrage und Tankbeleg gegen die geplante Fahrt, Verbrauch gegen das Fahrzeug, geprüfte Belege gesammelt an Lexoffice — Betrag nur im Kraftstoff-Leitstand und in der eigenen Anfrage","d":"src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js","m":["src/modules/kraftstoff/components/KraftstoffLeitstand.jsx","src/modules/kraftstoff/components/KraftstoffAnfrage.jsx"]},"periode_prognose":{"c":true,"s":null,"t":"Monat und Quartal: Stunden gemessen (Status der Schichten) und bis zum Ende vorhergesagt (Plan), ohne Beträge","d":"src/modules/zwillingRegler/verhalten/periodeZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"plan_abdeckung":{"c":true,"s":null,"t":"Abdeckung der nächsten Wochen: Bedarf aus dem Plan gegen die einsetzbaren Personen, Woche für Woche; nicht gelesene Quellen genannt","d":"src/modules/zwillingRegler/verhalten/appZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"plan_wirkung_vor_speichern":{"c":null,"s":"concept:impakt_vor_speichern_1214","t":"Wirkung vor dem Speichern","d":"src/modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx","m":["src/legacy/App.jsx"]},"plan_ersatz_wirkung":{"c":true,"s":null,"t":"Ersatz nach Wirkung gereiht: für jeden Ausfall der Woche die drei Vorschläge des Servers (Wochenlast, niemand, der an dem Tag schon eingeplant ist), ohne Namen und Motiv des Ausfalls","d":"src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"plan_ablauf":{"c":true,"s":null,"t":"Ablauf der nächsten Woche gegen sein Modell: angelegt, jede Schicht mit Person, Plan gesendet, Zusage da; verspätet nur nach einer bestehenden Frist (24 Std. nach dem Versand, Plan zwei Tage vor Wochenbeginn bestätigt), sonst „fehlt“","d":"src/modules/zwillingRegler/verhalten/planZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"plan_auffaellig":{"c":true,"s":null,"t":"Auffälliges gegenüber der Gewohnheit: geplante Stunden je Baustelle (±50 %, mindestens 16 Std.) und je Person (50 % und 10 Std. darüber) gegen den Median der letzten 8 Wochen; ohne Gewohnheit „nicht gemessen“","d":"src/modules/zwillingRegler/verhalten/planZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"antr_tausch_vorschuss":{"c":true,"s":null,"t":"Tausch: Qualifikation (Funktion, Nachweise am Tag), Einweisung (Pflicht des Tages, Baustelle schon gearbeitet) und Wirkung vor der Entscheidung; Vorschuss: nur das entscheidende Profil, nie ein Betrag","d":"src/modules/zwillingRegler/verhalten/appZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"finanzen_wirtschaftlichkeit":{"c":true,"s":null,"t":"Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt (Regel der Statistik, nur für Profile mit Gewinn und Marge)","d":"src/modules/zwillingRegler/verhalten/geldZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"bilanz_verhindert":{"c":true,"s":null,"t":"Verhindert = Fall der Momentaufnahme, mit Geste im Verlauf vor Schichtbeginn geschlossen; Stunden der Schicht im Plan; ohne Momentaufnahme oder Verlauf „nicht gemessen“","d":"src/modules/zwillingRegler/verhalten/appZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"cockpit_stundenkette":{"c":true,"s":null,"t":"Die Kette der Stunde dieser Woche und ihre Ausnahmen; Ersatz nach Wirkung für die Ausfälle","d":"src/modules/zwillingRegler/verhalten/leitungZwilling.js","m":["src/modules/zwillingRegler/f5bAppHosts.js"]},"nk_wirksamkeit":{"c":true,"s":null,"t":"Wirksamkeit gemessen: nach der gemeldeten Maßnahme wird geprüft, ob dieselbe Abweichung am selben Objekt wiedergekommen ist","d":"src/modules/zwillingRegler/verhalten/qmZwilling.js","m":["src/modules/audit/components/NkRegister.jsx"]},"mappe_ursache":{"c":true,"s":null,"t":"Jede Abweichung der Mappe mit ihrer Ursache (fünf Warum) und dem Glied „Abweichungen“ ihrer Nachweiskette","d":"src/modules/zwillingRegler/verhalten/qmZwilling.js","m":["src/modules/audit/components/AuditMappe.jsx"]},"kontrolle_risiko":{"c":true,"s":null,"t":"Baustellen nach gemessenem Risiko gereiht (Abweichung hoch, wiedergekommen, rote Fakten, offene Abweichungen, orange Fakten): Kontrolle zuerst dort","d":"src/modules/zwillingRegler/verhalten/qmZwilling.js","m":["src/modules/audit/components/QmUebersicht.jsx","src/modules/koordination/components/TeamleiterBereich.jsx"]},"aufgabe_abweichung":{"c":true,"s":null,"t":"Abweichung ohne Aufgabe vorgeschlagen; Aufgabe zur Abnahme vorgeschlagen, wenn ihr Fakt verschwunden ist und die Quelle geantwortet hat","d":"src/modules/zwillingRegler/verhalten/qmZwilling.js","m":["src/modules/koordination/components/TeamleiterBereich.jsx"]},"aufgaben_wirkung":{"c":true,"s":null,"t":"Offene Aufgaben nach der Wirkung ihrer Abweichung gereiht, dann nach Frist; Aufgabe ohne Objekt genannt","d":"src/modules/zwillingRegler/verhalten/qmZwilling.js","m":["src/modules/koordination/components/TeamleiterBereich.jsx"]},"verlauf_gedaechtnis":{"c":true,"s":null,"t":"Spur eines Objekts nachspielen, Einträge ohne Urheber belegen, Löschungen mit dem Rückweg über den Papierkorb","d":"src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js","m":["src/modules/verlauf/components/VerlaufView.jsx"]},"verlauf_rueckgaengig":{"c":true,"s":null,"t":"Rückgängig machen über die Tür, die das Objekt hat: Papierkorb (solange es dort liegt), Rücknahme der Entscheidung oder Vertagung — mit Rückfrage, Recht und Verlauf","d":"src/modules/zwillingRegler/verhalten/rueckwegZwilling.js","m":["src/modules/verlauf/components/VerlaufView.jsx"]},"speicher_rueckgaengig":{"c":null,"s":"concept:verhalten_rest_1214","t":"Rückgängig im Speicher: eine Freigabe ist endgültig, die App hat dafür keine Tür (der Zwilling sagt es, statt eine zu erfinden)","d":"src/modules/zwillingRegler/verhalten/speicherRueckweg.js","m":["src/modules/dateien/SpeicherView.jsx"]},"ziele_ist":{"c":true,"s":null,"t":"Jedes Ziel mit dem Ist seiner Abteilung im Zeitraum (Aufgaben in der Frist erledigt), gemessen, nie erfasst; ohne Kennzahl „nicht gemessen“","d":"src/modules/zwillingRegler/verhalten/zieleZwilling.js","m":["src/modules/koordination/components/TeamleiterBereich.jsx"]},"speicher_belege":{"c":true,"s":null,"t":"Kein Beleg wird vor seiner Prüfung freigegeben; Freigabe endgültig, Nachweise bleiben","d":"src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js","m":["src/modules/dateien/SpeicherView.jsx"]},"diagnose_gesundheit":{"c":true,"s":null,"t":"Frische der Messungen, Fehler der letzten 24 Stunden, Vorhersage gegen Ist als nicht gemessen","d":"src/modules/zwillingRegler/verhalten/diagnoseZwilling.js","m":["src/modules/diagnose/components/DiagnoseView.jsx"]},"diagnose_vorhersage":{"c":true,"s":null,"t":"Vorhersage der Woche (Stunden aus Plan und Status) per Klick festgehalten, nach dem Sonntag gegen das gemessene Ist gelegt","d":"src/modules/zwillingRegler/verhalten/vorhersageZwilling.js","m":["src/modules/diagnose/components/DiagnoseView.jsx"]},"msgs_anfragen_wirkung":{"c":true,"s":null,"t":"Offene Anfragen an ihrer nächsten Schicht, nach Wirkung gereiht","d":"src/modules/zwillingRegler/verhalten/msgsZwilling.js","m":["src/modules/mitteilungen/MsgsView.jsx"]},"nachricht_aufgabe":{"c":true,"s":null,"t":"Eine offene Anfrage wird auf Klick eine Aufgabe des Profils an ihrer Schicht, ohne den Text der Nachricht","d":"src/modules/zwillingRegler/verhalten/aufgabenZwilling.js","m":["src/modules/mitteilungen/MsgsView.jsx"]},"meine_aufgaben_wirkung":{"c":true,"s":null,"t":"Meine Aufgaben aus einer Abweichung, an ihrem Objekt, nach Wirkung gereiht; eine Abweichung ohne Antwort ihrer Quelle bleibt nicht gemessen","d":"src/modules/zwillingRegler/verhalten/aufgabenZwilling.js","m":["src/modules/todo/components/AufgabeSchirm.jsx"]},"berichte_ursachenkette":{"c":true,"s":null,"t":"Kritische Berichte mit ihrer Ursachenkette bis zur blockierten Aufgabe","d":"src/modules/zwillingRegler/verhalten/leitungZwilling.js","m":["src/modules/koordination/components/GfCockpit.jsx"]},"tagesbericht_vorbelegt":{"c":true,"s":null,"t":"Der Bericht des Tages wird auf Klick mit Schichten, Konstat und Leistungsnachweisen des Tages vorbelegt","d":"src/modules/zwillingRegler/verhalten/aufgabenZwilling.js","m":["src/modules/todo/components/TodoEcke.jsx"]},"tagesbericht_ist_checkin":{"c":true,"s":null,"t":"Ist-Zeiten und Check-in des Tages im vorbelegten Bericht (gezählt je Schicht, ohne Namen; nicht gelesen = „nicht gemessen“); das Tagesbericht-Modul (A-ersatz) selbst bleibt unberührt","d":"src/modules/zwillingRegler/verhalten/TagesberichtZwilling.jsx","m":["src/modules/todo/components/TodoEcke.jsx"]},"kosten_zuordnung_vorschlag":{"c":true,"s":null,"t":"Kosten-Zuordnung vorgeschlagen","d":"src/modules/zwillingRegler/verhalten/geldZwilling.js","m":["src/modules/statistik/components/StatistikBereich.jsx"]},"kosten_je_baustelle_prognose":{"c":true,"s":null,"t":"Kosten je Baustelle, gemessen und vorhergesagt (Prognose aus Kosten je Einsatztag × geplante Einsatztage)","d":"src/modules/zwillingRegler/verhalten/geldZwilling.js","m":["src/modules/statistik/components/StatistikBereich.jsx","src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"wirtschaftlichkeit_prognose":{"c":true,"s":null,"t":"Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt","d":"src/modules/zwillingRegler/verhalten/geldZwilling.js","m":["src/modules/statistik/components/StatistikBereich.jsx"]},"defizit_ursache_kette":{"c":true,"s":null,"t":"Defizite mit ihrer Ursache in der Kette Plan → Einsatz → Kosten → Rechnung","d":"src/modules/zwillingRegler/verhalten/geldZwilling.js","m":["src/modules/statistik/components/StatistikBereich.jsx"]},"fuhrpark_eingang_fahrzeug":{"c":true,"s":null,"t":"Eingänge des Fuhrparks an ihrem Fahrzeug","d":"src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js","m":["src/modules/fuhrpark/components/FuhrparkBereich.jsx"]},"fuhrpark_fahrten_plan":{"c":true,"s":null,"t":"Fahrten gegen den Plan abgeglichen","d":"src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js","m":["src/modules/fuhrpark/components/FuhrparkBereich.jsx"]},"fuhrpark_kosten_prognose":{"c":true,"s":null,"t":"Kosten je Fahrzeug, gemessen und vorhergesagt","d":"src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js","m":["src/modules/fuhrpark/components/FuhrparkBereich.jsx"]},"bestaetigung_akte_risiko":{"c":true,"s":null,"t":"Bestätigungen der kommenden Woche, Risiko zuerst (Regel der Bestätigung); Schichten, die bis Montag nicht halten, gemeldet","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"urlaub_wirkung":{"c":true,"s":null,"t":"Zu jedem offenen Urlaubsantrag: Schichten und Stunden im Plan, mögliche Vertretungen, Optionen","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx","src/modules/zwillingRegler/f5bAppHosts.js"]},"stamm_nachweis_ein_austritt":{"c":true,"s":null,"t":"Nachweise gegen den künftigen Plan; Eintritt mit offener Aufnahme, Austritt mit neu zu besetzenden Schichten","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/stammdaten/StammdatenSchirm.jsx"]},"nachweis_gegen_plan":{"c":true,"s":null,"t":"Jeder Nachweis gegen den Tag seiner Schicht und deren Funktion geprüft, bevor er abläuft","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"unterweisung_vor_schicht":{"c":true,"s":null,"t":"Abgelaufene Unterweisung vor der Schicht rot; fehlende Pflichtthemen nicht gemessen (kein Katalog)","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"psa_vor_schicht":{"c":true,"s":null,"t":"PSA-Quittung gegen den Tag der Schicht und Lager unter Mindestbestand als Bedingung vor der Schicht","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"vorsorge_vor_schicht":{"c":true,"s":null,"t":"Fällige Vorsorge gegen den Tag der Schicht, nur Datum, ohne Gesundheitsangaben","d":"src/modules/zwillingRegler/verhalten/personalZwilling.js","m":["src/modules/verwaltung/components/VerwaltungBereich.jsx"]},"dokumentation_objekt":{"c":true,"s":null,"t":"Jede archivierte Dokumentation an ihrem Objekt (Fokus: Mitarbeiter oder Fahrzeug); ein Fokus ohne erkanntes Objekt wird gemeldet","d":"src/modules/zwillingRegler/verhalten/alarmZwilling.js","m":["src/modules/dokumentation/components/DokumentationBereich.jsx"]},"notation_fakten":{"c":true,"s":null,"t":"Objektive Punkte aus erfassten Fakten vorgeschlagen (Tankbeleg fehlt seit 7 Tagen, Nachweis abgelaufen und nicht erneuert) — nur Vorschläge, die Entscheidung bleibt beim Menschen; LN-Verspätung je Person wird nicht erfasst und so gesagt","d":"src/modules/zwillingRegler/verhalten/NotationZwilling.jsx","m":["src/modules/notation/components/StellungnahmeBereich.jsx"]},"dokumentation_leitfaeden":{"c":false,"s":null,"t":"Leitfäden an ihrem Objekt (die App führt keine Leitfäden)","d":null,"m":[]},"datencenter_eingang_objekt":{"c":true,"s":null,"t":"Jedes neue Dokument an seinem Objekt (Baustelle, Schicht, Mitarbeiter, Fahrzeug) und die offene Anfrage, die es erfüllt; Schließen auf Knopfdruck","d":"src/modules/zwillingRegler/verhalten/alarmZwilling.js","m":["src/modules/datencenter/components/DatencenterView.jsx"]},"abwesenheit_ersatz":{"c":true,"s":null,"t":"Eine gemeldete Abwesenheit (Grund nie gelesen) macht die Schichten der nächsten 14 Tage frei; Ersatz mit gleicher Funktion, frei, einsetzbar vorgeschlagen, mit gemessener Wirkung (freie Stunden, Nachweis ändert sich, Fahrt neu ordnen, Bett frei; nicht gelesen = nicht gemessen) — an den Einsatzleiter","d":"src/modules/zwillingRegler/verhalten/alarmZwilling.js","m":["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"]},"aushang_vor_schicht":{"c":true,"s":null,"t":"Ein Aushang oder eine Unterweisung im Team-Chat ohne Lesebestätigung wird vor der Schicht (14 Tage) im Büro genannt, die Art benannt, rot unter 24 Stunden — an den Einsatzleiter; Unterweisungen gemessen über team_unterweisung_offen_buero (nur Zahl je Mitarbeiter, Recht schreiben.plan), sonst „nicht gemessen“ gesagt","d":"src/modules/zwillingRegler/verhalten/aushangVorSchicht.js","m":["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"]},"listen_nach_stunden":{"c":true,"s":null,"t":"Listen nach Stunden im Spiel: die Personen ohne Bestätigung nach den Stunden ihrer offenen, geänderten und abgelehnten Schichten (bei gleichen Stunden die Reihenfolge des Risikos); im LN-Postfach „zu tun“ nach den Stunden der Schichten des Nachweises (bei gleichen Stunden die Priorität)","d":"src/modules/zwillingRegler/verhalten/listenNachStunden.js","m":["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx","src/modules/ln/components/LnPostfach.jsx"]},"arbeitsunfall_gf_alarm":{"c":true,"s":null,"t":"Arbeitsunfall direkt an die Geschäftsführung: Tag und Baustelle jeder Meldung der letzten 14 Tage, ohne Gesundheitsangaben","d":"src/modules/zwillingRegler/verhalten/alarmZwilling.js","m":["src/modules/koordination/components/GfCockpit.jsx"]},"band_handeln":{"c":true,"s":null,"t":"Die beste Aktion der Bande läuft selbst, wenn ihre Katalogzeile auf Stufe 3 steht (eine Hand), sie eine Schreibung des Moduls mit sicherem Rückweg hat und nie Lohn, Abwesenheit, Gesundheit, Unfall oder Übung betrifft — einmal, im Verlauf, mit Rückgängig (Schalter zwilling:band_handeln_1213)","d":"src/modules/zwillingRegler/verhalten/bandHandeln.js","m":["src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx"]},"zeitbefund_abgleich":{"c":true,"s":null,"t":"Plan, Präsenz, Check-in per Telefon, LN, Durchführung und gemeldete Stunden abgeglichen; nur Abweichungen; Freigabe vorgeschlagen","d":"src/modules/zwillingRegler/verhalten/planIstAbgleich.js","m":["src/modules/zeitbefund/components/Zeiterfassung.jsx"]},"gf_kette":{"c":true,"s":null,"t":"Die Kette der Stunde und ihre Ausnahmen, im Zahlen-Cockpit","d":"src/modules/zwillingRegler/verhalten/GfKette.jsx","m":["src/modules/koordination/components/GfCockpit.jsx"]}},"J":{"unbest":["bestaetigung_risiko"],"wa":["bestaetigung_erinnerung"],"ln":["ln_vorbereitet_geprueft"],"unterkunft":["unterkunft_plan"],"projekte":["projekte_huelle"],"material":["material_bestand"],"fuel":["kraftstoff_plan"],"dokumentation":["dokumentation_objekt","dokumentation_leitfaeden"],"notation":["notation_fakten"],"datencenter":["datencenter_eingang_objekt"],"ziele":["ziele_ist"],"todos":["meine_aufgaben_wirkung"],"kosten":["kosten_je_baustelle_prognose"],"bestaetigungen":["bestaetigung_akte_risiko"],"urlaubverw":["urlaub_wirkung"],"abwesenheiten":["urlaub_wirkung"],"stamm":["stamm_nachweis_ein_austritt"],"dokumente":["nachweis_gegen_plan"],"schulungen":["unterweisung_vor_schicht"],"psakleidung":["psa_vor_schicht"],"medizinisch":["vorsorge_vor_schicht"],"statzuord":["kosten_zuordnung_vorschlag"],"statkosten":["kosten_je_baustelle_prognose"],"rentab":["wirtschaftlichkeit_prognose"],"defizit":["defizit_ursache_kette"],"fzpostfach":["fuhrpark_eingang_fahrzeug"],"fzfahrten":["fuhrpark_fahrten_plan"],"fzkosten":["fuhrpark_kosten_prognose"],"verlauf":["verlauf_gedaechtnis","verlauf_rueckgaengig"],"speicher":["speicher_belege","speicher_rueckgaengig"],"diagnose":["diagnose_gesundheit","diagnose_vorhersage"],"msgs":["msgs_anfragen_wirkung","nachricht_aufgabe"],"berichte":["berichte_ursachenkette","tagesbericht_vorbelegt","tagesbericht_ist_checkin"],"abweichungen":["nk_wirksamkeit"],"auditmappe":["mappe_ursache"],"qmcockpit":["kontrolle_risiko"],"ueberwachung":["kontrolle_risiko"],"koord":["aufgabe_abweichung"],"todosall":["aufgaben_wirkung"],"monat":["periode_prognose"],"quartal":["periode_prognose"],"plan":["plan_wirkung_vor_speichern","plan_abdeckung","plan_ersatz_wirkung","plan_ablauf","plan_auffaellig"],"antr":["antr_tausch_vorschuss"],"finanzen":["finanzen_wirtschaftlichkeit"],"bilanz":["bilanz_verhindert"],"cockpit":["cockpit_stundenkette"],"matverfolgung":["material_rueckgaben"],"fahrgemeinschaft":["fahrgemeinschaft_plan"],"postfach":["ln_postfach_erwartet"],"durchfuehrung":["durchfuehrung_abgleich","zeitbefund_abgleich"],"gfcockpit":["gf_kette"],"lohn":["band"],"lohnauto":["band"],"lohnmonat":["band"],"loehne":["band"],"fzliste":["fuhrpark_plan"],"fzzuord":["fuhrpark_plan"],"fzprotokoll":["fuhrpark_plan"],"fzfuehrerschein":["fuhrpark_plan"],"fzadac":["fuhrpark_plan"],"fzwartung":["fuhrpark_plan"],"fzereignis":["fuhrpark_plan"],"fzversicherung":["fuhrpark_plan"]}};

  // ---------- Wörter (Beschriftung, keine Daten) ----------
  const FN_NAME = {
    buchhaltung: "Buchhaltung", ln_ausgang: "LN-Ausgang", einsatzleitung: "Einsatzleitung", personal_lohn: "Personal & Lohn", verwaltung: "Verwaltung",
    steuer: "Steuer", lager_fuhrpark: "Lager & Fuhrpark", rechnung_unterkunft: "Rechnung & Unterkunft", qm: "QM", rechnungswesen: "Rechnungswesen",
    sicherung: "Sicherung", tank_ln: "Tank & LN", bilanz_eingang: "Bilanz & Eingang", material_logistik: "Materiallogistik",
    fuhrpark_uebergabe: "Fuhrpark-Übergabe", projekt_altlasten_steuer: "Projekt, Altlasten, Steuer", ausschreibung_qm: "Ausschreibung & QM",
  };
  // Reihenfolge der Bahnhöfe von West nach Ost (kurze Wege für die meisten Linien ; Einsatzleitung in der Mitte)
  const FN_ORDNUNG = ["projekt_altlasten_steuer", "ausschreibung_qm", "rechnungswesen", "qm", "sicherung", "verwaltung", "personal_lohn", "einsatzleitung",
    "fuhrpark_uebergabe", "lager_fuhrpark", "material_logistik", "tank_ln", "ln_ausgang", "rechnung_unterkunft", "bilanz_eingang", "steuer", "buchhaltung"];
  const LOHN_FN = "personal_lohn";
  const LOHN_ABL = new Set(["monatsabschluss_lohn", "vorschuss"]);
  // Rattachement (VORSCHLAG): Gruppe → Glied der Kette oder Bedingung, und Farbe = Profil des Glieds / der Bedingung (daten.json)
  const GRUPPE_ZIEL = {
    "1 Beauftragt": { ids: ["g1"], kurz: "Beauftragt" }, "2–3 Geplant / Bestätigt": { ids: ["g2", "g3"], kurz: "Geplant / Bestätigt" },
    "4 Durchgeführt": { ids: ["g4"], kurz: "Durchgeführt" }, "5 Nachgewiesen": { ids: ["g5"], kurz: "Nachgewiesen" },
    "6 Freigegeben": { ids: ["g6"], kurz: "Freigegeben" }, "7 Bilanz": { ids: ["g7"], kurz: "Bilanz" },
    "Person in Regel": { ids: ["bed.person_regel"], kurz: "Person in Regel" }, "Eingewiesen": { ids: ["bed.einweisung"], kurz: "Eingewiesen" },
    "Fahrzeug & Fahrer": { ids: ["bed.fahrzeug"], kurz: "Fahrzeug & Fahrer" }, "Unterkunft": { ids: ["bed.unterkunft"], kurz: "Unterkunft" },
    "Material": { ids: ["bed.material"], kurz: "Material" }, "Kraftstoff": { ids: ["bed.kraftstoff"], kurz: "Kraftstoff" },
  };
  // Verschmelzung Ablauf ↔ Kette des Codes (src/lib/zwilling/katalog.js FUSION, die 8 mit Kette ; Kette „ersatz_schichten“ ohne Modell)
  const KETTE_ABL = { abwesenheit: ["abwesenheit_ersatz"], baustellenende: ["baustellenende"], neuer_auftrag: ["neue_baustelle"], aufnahme: ["neueinstellung"],
    audit_probe: ["audit_probe"], erneuerung_nachweis: ["nachweis_ablauf"], erneuerung_tuev: ["fahrzeug"], erneuerung_fuehrerschein: ["fuehrerschein_kontrolle"],
    erneuerung_material: ["materialbestellung", "material_verlust", "material_qr", "mietmaterial"], ersatz_schichten: [] };
  // Ereignis (Konzept Kap. 13, stadt.json) → Abläufe, die es startet (inventar/5-checkliste.md I040–I047, 2.D)
  // was die Ereignis-Tür der App startet (supabase/migrations/20261213661000_n3_ereignis_start.sql:79-90) ; Planänderung und LN abgelehnt starten nichts
  const EV_ABL = { krank: ["abwesenheit_ersatz"], planaenderung: [], auftrag: ["neue_baustelle"], baustellenende: ["baustellenende"],
    aufnahme: ["neueinstellung"], ablauf: ["nachweis_ablauf"], ln_abgelehnt: [], unfall: ["arbeitsunfall"] };
  const EV_KETTE = { abwesenheit: "abwesenheit", neuerAuftrag: "neuer_auftrag", baustellenende: "baustellenende", aufnahme: "aufnahme", erneuerung: "erneuerung_nachweis" };
  // Beispiel-Vorgänge (Züge) — Übungswelt, erfunden ; Zustände und Gründe = die des Codes (ablaufNetz.js LAUF_STAND, netzLeitstand.js MOTIVE)
  // PUPITRE 1217 : sans les anciens Abläufe (app.ohneAlt, filtrés par l'adaptateur), seuls les Züge dont l'Ablauf est lu (lesen)
  const ZUEGE_ALLE = [
    { abl: "wochenplan_bestaetigung", nr: 2, zustand: "ok", stand: "laeuft", text: "läuft" },
    { abl: "urlaub_antrag", nr: 2, zustand: "ok", stand: "laeuft", text: "läuft" },
    { abl: "neue_baustelle", nr: 3, zustand: "ok", stand: "laeuft", text: "läuft" },
    { abl: "ln_anforderung", nr: 2, zustand: "ok", stand: "laeuft", text: "läuft" },
    { abl: "tank_beleg_fehlt", nr: 1, zustand: "zb", stand: "ueberfaellig", grund: "verspaetet", text: "verspätet (Erinnerung J+1 an Tank & LN)", steht: true },
    { abl: "fahrzeug_schaden", nr: 3, zustand: "eng", stand: "wartet", grund: "kein_traeger", text: "blockiert: heute ohne Träger", steht: true },
    { abl: "einsatz_zur_rechnung", nr: 7, zustand: "eng", stand: "wartet", grund: "wartet_fakt", text: "blockiert: wartet auf ein Ereignis (Rechnung zugeordnet)", steht: true },
    { abl: "arbeitsunfall", nr: 3, zustand: "eng", stand: "wartet", grund: "wartet_mensch", text: "blockiert: wartet auf einen Menschen (Unfallanzeige an die BG)", steht: true },
  ];
  let ZUEGE = ZUEGE_ALLE;
  const GRUENDE = [["verspaetet", "verspätet", "zb"], ["kein_traeger", "heute ohne Träger", "eng"], ["wartet_mensch", "wartet auf einen Menschen", "eng"], ["wartet_fakt", "wartet auf ein Ereignis", "eng"]];
  const EBENEN = [["schritt", "Schritt"], ["ablauf", "Ablauf"], ["funktion", "Funktion"], ["abteilung", "Abteilung"], ["unternehmen", "Unternehmen"]];
  const ESK = [
    { n: 1, tag: "J+1", t: "Erinnerung", s: "Einen Werktag nach der Frist klingelt der Motor beim Träger des Tages.", an: [] },
    { n: 2, tag: "J+2", t: "Vertretung", s: "Zwei Werktage danach geht die Glocke an die Vertretung des Profils aus dem Katalog (erstes anwesendes Konto); nur wenn dort niemand ist, an die Vertretung der Funktion nach Rang. Nicht bei Lohn, Geld, Kunde.", an: [], schloss: true },
    { n: 3, tag: "J+3", t: "Leitung", s: "Drei Werktage danach: Träger der verantwortlichen Funktion (sonst Einsatzleitung); ist sie selbst zu spät, die Geschäftsführung.", an: ["fn.einsatzleitung"] },
    { n: 4, tag: "J+5", t: "Geschäftsführung", s: "Fünf Werktage danach die anwesenden Konten mit dem Profil Geschäftsführung (nicht bei Lohn, Geld, Kunde). Die Treppe klingelt nur: sie verschiebt keinen Träger und erledigt nichts.", an: ["prof.chefin"], schloss: true },
  ];
  // Phasen (inventar/7-ebenen-phasen.md C1–C7) : Ort auf dem Boulevard, Stand an | teil | nein
  const PHASEN = [
    { id: "n1128", d: "28.11.", t: "Netz-Konzept V1", s: "Fünf Bausteine, Register der Signale, Routing, Motor 0–3, Steuerung, Zwilling.", stand: "an", ort: ["l", 32], k: "ablaufNetz.js" },
    { id: "q3011", d: "30.11.", t: "Entscheidungen Q-A … Q-R", s: "Stufen 2/3 geöffnet, Modelle mit Ketten verschmolzen, wer sieht was (Q-V).", stand: "an", ort: ["l", 27] },
    { id: "n1201", d: "01.12.", t: "Netz Etappen 4–8", s: "Motor, Stufen, Leitstand, Steuerung, Testmodus, Echtbetrieb, Verlauf.", stand: "an", ort: ["l", 22], k: "netz:motor_1201 · netz:leitstand_1201 · netz:steuerung_1201" },
    { id: "n1202", d: "02.12.", t: "Netz im Echtbetrieb", s: "Stufe 3 für alle Abläufe, Lohn auf Stufe 1, Cockpit, Schutz-Klassen.", stand: "an", ort: ["l", 17], k: "netz:echt_alles_1202 · netz:schutz_erweitert_1202" },
    { id: "n1203", d: "03.12.", t: "Lernen, Rejeu, Messung", s: "Das Netz lernt, Rejeu eines Reglers, Messung der Schritte, Was wäre wenn.", stand: "an", ort: ["l", 12], k: "zwilling:lernen_1203 · zwilling:messung_1203 · zwilling:was_waere_1203" },
    { id: "n1204", d: "04.12.", t: "Lose T/G/S/P", s: "Katalog 1204, Fusion mit den Ketten, Eskalation, Signale einmal, Verteilung, Starter am Server.", stand: "an", ort: ["l", 7], k: "zwilling:eskalation_1204 · netz:antrag_art_1204 · netz:regel_server_1204" },
    { id: "n0508", d: "05.–08.12.", t: "Mein Zwilling, Profile", s: "Mein digitaler Zwilling, Empfang je Profil, Teile, Verteilung, Ende-Fakten.", stand: "an", ort: ["l", 2], k: "zwilling:mein_zwilling_1205 · netz:profil_empfang_1206 · netz:ende_fakten_1208" },
    { id: "k1213", d: "13.12.", t: "Konzept Zwilling + Auftrag Z1", s: "Das Konzept in 17 Kapiteln und die acht Umsetzungsschritte.", stand: "teil", ort: ["r", 2], k: "zwilling:katalog_verteilung_1213 …" },
    { id: "audit", d: "13.12.", t: "Audits A und B", s: "Audit A: 25 gemacht, 130 teilweise, 48 fehlen (217 Punkte). Audit B: 57 / 87 / 31 (180 Punkte).", stand: "teil", ort: ["r", 65] },
    { id: "q1", d: "13.12.", t: "Q1 · Regelschleife", s: "Gegenprüfung Q1: Regelschleife, 4 fehlende Punkte nachgezogen.", stand: "an", ort: ["f", 101], k: "zwilling:q1_konzept_1213" },
    { id: "q2", d: "13.12.", t: "Q2 · Kap. 5–6", s: "Neue Baustelle, Frist-Rejeu, Vergleich.", stand: "an", ort: ["f", 96], k: "zwilling:q2_konzept_1213" },
    { id: "q3", d: "13.12.", t: "Q3 · Kap. 7–8", s: "Organe, Netz-Wirkung in Stunden, Notation und Material im Rang.", stand: "an", ort: ["f", 91], k: "zwilling:q3_konzept_1213" },
    { id: "q4", d: "13.12.", t: "Q4 · Kap. 9–11", s: "Katalog, Verteilung, Profile (Bank q4-kapitel-9-11-1213.test.js).", stand: "an", ort: ["f", 86], k: "Bank q4-kapitel-9-11-1213" },
    { id: "q5", d: "13.12.", t: "Q5 · Los t7", s: "Gegenprüfung Q5, Los t7.", stand: "an", ort: ["f", 81], k: "zwilling:q5_t7_1213" },
    { id: "q6", d: "13.12.", t: "Q6 · Kap. 15–17", s: "Wirkung, Netz-Reiter, Simulationsabsicht.", stand: "an", ort: ["f", 76], k: "zwilling:q6_konzept_1213" },
    { id: "p1214", d: "14.12.", t: "Konzept-Reste, Autopilot", s: "Kette im Leitstand, Wirkung vor dem Speichern, LV-Wächter, Autopilot je Bereich (nie Lohn).", stand: "teil", ort: ["f", 69], k: "zwilling:autopilot_1214 · concept:impakt_vor_speichern_1214" },
    { id: "k1215", d: "15.12.", t: "15 Korrekturen", s: "Die 15 Korrekturen des 15.12.: 6 korrigiert, die anderen teilweise, in Arbeit oder offen.", stand: "teil", ort: ["f", 62], k: "hotfix:*_1215" },
    { id: "planspiel", d: "15.12.", t: "Planspiel", s: "Diese Stadt: Planspiel 0/A/B/C/D, Schalter concept:planspiel_1215.", stand: "teil", ort: ["f", 9.5], k: "concept:planspiel_1215" },
    { id: "spaeter", d: "später", t: "Am Horizont: noch nicht gebaut", s: "Ein Simulator für alles, eine Hand, eine Verteiltabelle, Wirkung eines Handgriffs gemessen, Optimieren: im Konzept, nicht programmiert.", stand: "nein", ort: ["h", 44] },
  ];
  const SCHRITT_BEZUG = { 1: ["kat", "rk.hebel"], 2: ["zw.tuerme"], 3: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"], 4: ["prof.chefin", "prof.einsatzleiter", "prof.verwaltung"], 5: [], 6: ["rk.beobachter"], 7: ["sicht.regler"], 8: [] };
  const KORR_TEXT = {
    1: "Eine Person zählt nur einmal am Tag, auch in mehreren Funktionen.", 2: "Eine reservierte Nacht macht den Aufenthalt nicht „gedeckt“.", 3: "Bestand wird zwischen den Zeilen abgezogen. Machbarkeit Material: „4 gebraucht, 2 frei — 2 fehlen“; Singular „1 Person“.",
    4: "Wirkung (Q6) nach Position und Datum zugeordnet.", 5: "Freie Tage = Team (Neue Baustelle).", 6: "8 Std. → 16 Std.: Stunden nur einmal gezählt.",
    7: "Abdeckung −53 gegen „6 offen machbar“. Gleicher Nenner: sagen, was gezählt wird (Posten, Blöcke, Stunden).", 8: "Lage und Ziele: gleiche Fenster.", 9: "Kraftstoff: „unbekannt“ statt 0,00 €.",
    10: "„Hebel starten“ wird ohne Beweis nicht gutgeschrieben.", 11: "Berichte des Teams: 43/176 ; „Alles erledigt“.", 12: "Autonomie 661/104.",
    13: "280,5 / 211,5 Std. → „69 Std. zu prüfen“.", 14: "Späte Antwort einer alten Woche unter neuem Datum.", 15: "Sommerzeit, Ruhe Sonntag/Montag. Die Ruhezeit wird innerhalb der Kalenderwoche geprüft.",
  };
  const KORR_BEZUG = { 1: ["g2", "g3"], 2: ["bed.unterkunft"], 3: ["bed.material"], 4: ["phase.q6"], 5: ["abl.neue_baustelle"], 6: ["g1", "g2", "g3", "g4"], 7: ["mod.plan", "verh.plan_abdeckung"],
    8: ["mod.lage", "mod.ziele"], 9: ["mod.fuel", "verh.kraftstoff_plan", "bed.kraftstoff"], 10: ["rk.hebel"], 11: ["mod.berichte", "mod.tagesberichte_team"], 12: ["kat"], 13: ["g3"], 14: ["mod.lage", "mod.cockpit"], 15: ["esk"] };
  const KORR_REG = { 7: ["Z-VO2-02", "Z-VO2-03"], 9: ["Z-KRA-01", "Z-KRA-02"], 11: ["Z-TEAM-03"], 14: ["Z-ROB-14"] };
  const BER_FARBE = { "Planung": "einsatzleiter", "Abläufe & Koordination": "teamleiter", "LN & Projekte": "lnb", "Geld": "kraftstoff", "Ressourcen": "fuhrpark",
    "Verwaltung & Konformität": "verwaltung", "Kommunikation & Smart": "statistiker", "Leitung": "chefin", "Zwilling": "zw-gold" };
  const VERH_GAST = { projektierung_bedarf: "projekte", abwesenheit_ersatz: "unbest", aushang_vor_schicht: "unbest", listen_nach_stunden: "unbest", arbeitsunfall_gf_alarm: "gfcockpit", band_handeln: "lage" };
  const ABL_REG = ["Z-ABL-01", "Z-ABL-02", "Z-ABL-03", "Z-ABL-04", "Z-ABL-05", "Z-ABL-06", "Z-ABL-07", "Z-ABL-08", "Z-ABL-09"];

  // ---------- Avenant V9 (Konzept vivant v3) : Kap. 6, 9, 13, 17 ----------
  // Katalog je Domäne × Art (gezählt aus docs/ZWILLING-1213/KATALOG-1213.json, Felder d und art ; Summe = A.katalog().nachDomaene)
  const KAT_DA = {"planung": {"entscheidung": 64, "aktion": 71, "meldung": 45}, "terrain": {"entscheidung": 31, "aktion": 63, "meldung": 67}, "ablaeufe": {"entscheidung": 71, "aktion": 130, "meldung": 14}, "leistung": {"entscheidung": 49, "aktion": 83, "meldung": 31}, "geld": {"entscheidung": 71, "aktion": 41, "meldung": 20}, "ressourcen": {"entscheidung": 43, "aktion": 72, "meldung": 47}, "konformitaet": {"entscheidung": 57, "aktion": 94, "meldung": 27}, "kommunikation": {"entscheidung": 47, "aktion": 162, "meldung": 22}, "zentral": {"entscheidung": 56, "aktion": 49, "meldung": 8}};
  // Draht → Wechselwirkung des Inventars (inventar/inventar.json, Gruppe „Drähte (183)“)
  const DRAHT_I = {"S01": "I-0372", "S02": "I-0373 I-0562", "S03": "I-0374", "S04": "I-0375", "S05": "I-0376 I-0556", "S06": "I-0377", "S07": "I-0378", "S08": "I-0379 I-0555", "S09": "I-0380 I-0557", "S10": "I-0381 I-0558", "S11": "I-0382", "S12": "I-0383 I-0560", "S13": "I-0384", "S14": "I-0385", "S15": "I-0386", "S16": "I-0387", "S17": "I-0388 I-0561", "S18": "I-0389", "S20": "I-0390", "S21": "I-0391", "S22": "I-0392", "S23": "I-0393", "S24": "I-0394", "S25": "I-0395", "S26": "I-0396", "S27": "I-0397", "S28": "I-0398", "S29": "I-0399", "S30": "I-0400", "S31": "I-0401", "S32": "I-0402", "S40": "I-0403", "S41": "I-0404", "S42": "I-0405", "S43": "I-0406", "S44": "I-0407", "S45": "I-0408", "S46": "I-0409", "S47": "I-0410", "S48": "I-0411", "S49": "I-0412", "S50": "I-0413", "S51": "I-0414", "S52": "I-0415", "S53": "I-0416", "S96": "I-0417", "S54": "I-0418", "S55": "I-0419", "S56": "I-0420", "S57": "I-0421", "S58": "I-0422", "S59": "I-0423", "S60": "I-0424", "S61": "I-0425", "S62": "I-0426", "S97": "I-0427", "S63": "I-0428", "S64": "I-0429", "S65": "I-0430", "S66": "I-0431", "S67": "I-0432", "S68": "I-0433", "S69": "I-0434", "S70": "I-0435", "S80": "I-0436", "S81": "I-0437", "S82": "I-0438", "S83": "I-0439", "S84": "I-0440", "S85": "I-0441", "S86": "I-0442", "S87": "I-0443", "S88": "I-0444", "S90": "I-0445", "S91": "I-0446", "S92": "I-0447", "S93": "I-0448", "S95": "I-0449", "U01": "I-0450", "U02": "I-0451", "U03": "I-0452", "U04": "I-0453", "U05": "I-0454", "U06": "I-0455", "U07": "I-0456", "U08": "I-0457", "U09": "I-0458", "U10": "I-0459", "U11": "I-0460", "U12": "I-0461", "U13": "I-0462", "U14": "I-0463", "U15": "I-0464", "U16": "I-0465", "U17": "I-0466", "F01": "I-0467", "F02": "I-0468", "F03": "I-0469", "F04": "I-0470", "F05": "I-0471", "F06": "I-0472", "F07": "I-0473", "F08": "I-0474", "F09": "I-0475", "F10": "I-0476", "F11": "I-0477", "F12": "I-0478", "F13": "I-0479", "F14": "I-0480", "F15": "I-0481", "F16": "I-0482", "F17": "I-0483", "F18": "I-0484", "F19": "I-0485", "F20": "I-0486", "F21": "I-0487", "R01": "I-0488", "R02": "I-0489", "R03": "I-0490", "R04": "I-0491", "R05": "I-0492", "R06": "I-0493", "R07": "I-0494", "R08": "I-0495", "R09": "I-0496", "R10": "I-0497", "R11": "I-0498", "R12": "I-0499", "R13": "I-0500", "R14": "I-0501", "R15": "I-0502", "R16": "I-0503", "R17": "I-0504", "R18": "I-0505", "R19": "I-0506", "R20": "I-0507", "R21": "I-0508", "R22": "I-0509", "R23": "I-0510", "R24": "I-0511", "R25": "I-0512", "R26": "I-0513", "R27": "I-0514", "R28": "I-0515", "R29": "I-0516", "R30": "I-0517", "R31": "I-0518", "R32": "I-0519", "R33": "I-0520", "R34": "I-0521", "R35": "I-0522", "R36": "I-0523", "R37": "I-0524", "R38": "I-0525", "B01": "I-0526", "B02": "I-0527", "B03": "I-0528", "B04": "I-0529", "B05": "I-0530 I-0559", "B06": "I-0531", "B07": "I-0532", "B08": "I-0533", "S98": "I-0534", "S99": "I-0535", "F22": "I-0536", "F23": "I-0537", "F24": "I-0538", "S100": "I-0539", "S101": "I-0540", "S102": "I-0541", "S103": "I-0542", "S104": "I-0543", "S105": "I-0544", "S106": "I-0545", "S107": "I-0546", "S108": "I-0547", "R39": "I-0548", "S109": "I-0549", "R40": "I-0550", "R41": "I-0551", "S110": "I-0552", "S111": "I-0553", "S112": "I-0554"};
  // Konzept-Viertel (Kap. 9) → Domäne des Katalogs. „Wochenplan & Zentrale“ hat im Code keinen eigenen Bereich : Vorschlag = „Leitung“.
  const BER_DOM = { "Planung": "planung", "Abläufe & Koordination": "ablaeufe", "LN & Projekte": "leistung", "Geld": "geld", "Ressourcen": "ressourcen", "Verwaltung & Konformität": "konformitaet", "Kommunikation & Smart": "kommunikation", "Leitung": "zentral" };
  const DOM_NAME = { planung: "Planung", terrain: "Terrain (Mitarbeiter-App)", ablaeufe: "Abläufe & Koordination", leistung: "LN & Projekte", geld: "Geld", ressourcen: "Ressourcen", konformitaet: "Verwaltung & Konformität", kommunikation: "Kommunikation & Smart", zentral: "Wochenplan & Zentrale" };
  // Das Viertel Terrain (Konzept Kap. 6, Tabelle „Terrain“) : 7 Module der Mitarbeiter-App, jeder Stand im Code nachgesehen.
  const TERRAIN = [
    { id: "ter.heute", t: "Heute · Mein Zwilling", satz: "Die Person sieht ihre eigene Kette: Schicht, Fahrt, Unterkunft, Material, Unterlagen zum Unterschreiben — und eine einzige nächste Handlung.", datei: "src/modules/maHeute/maKette.js", funktion: "maKette (Karte „Dein Stand“) · raccord7/MaZwilling.jsx (Leiste, nur lesend)", schl: "ma:zwilling_einfach_1213 · zwilling:raccord_7_1213", schirm: "Mitarbeiter-App › Heute", komp: "src/modules/maHeute/components/DeinStand.jsx", kat: ["maHeute", "zwillingMa", "ma", "maDesign2"] },
    { id: "ter.einreichen", t: "Einreichen (krank, Urlaub, Unfall)", satz: "Nach dem Senden sieht die Person, wer entscheidet und was jetzt passiert; das Büro bekommt die Wirkung schon gemessen. Die Krankmeldung bekommt keinen Satz: Gesundheit bleibt außen.", datei: "src/modules/maTeamB1/wasPassiertJetzt.js", funktion: "wasPassiertJetzt (antragZiel · gesendetAnsicht.schritt) · VERHALTEN.abwesenheit_ersatz", schl: "ma:zwilling_einfach_1213", schirm: "Mitarbeiter-App › Für dich › Gesendet", komp: "src/modules/maTeamB1/gesendetGruppen.js", kat: ["ma-einreichen", "maTeamB1", "maTeamB2", "anforderungen"] },
    { id: "ter.nachweise", t: "Profil · Nachweise", satz: "Vor dem Ablauf gewarnt, mit den Schichten, die die Person ohne neuen Nachweis verlieren würde.", datei: "src/modules/ma-profil/nachweisFolgen.js", funktion: "nachweisFolgen (dieselbe Regel wie vorschauFuerPerson)", schl: "ma:zwilling_einfach_1213", schirm: "Mitarbeiter-App › Profil", komp: "src/modules/ma-profil/ProfilMaquette.jsx", kat: ["ma-profil", "ma-design"] },
    { id: "ter.tank", t: "Kraftstoff-Anfrage", satz: "„Nach deinem Plan“: die nächste Fahrt mit vorgeschlagenem Betrag; eine Abweichung wird nur begründet, wenn es eine gibt.", datei: "src/modules/maB3/TankPlanVorschlag.jsx", funktion: "TankPlanVorschlag (naechsteFahrt.js) — die Disposition bleibt Richterin", schl: "ma:zwilling_einfach_1213", schirm: "Mitarbeiter-App › Tank", komp: "src/modules/maB3/TankMa.jsx", kat: ["maB3"] },
    { id: "ter.fg", t: "Fahrgemeinschaft", satz: "„Kann nicht mitfahren“ rechnet die Gruppe neu und sagt den anderen Bescheid; danach sieht die Person ihre neue Gruppe.", datei: "src/modules/fahrgemeinschaft/absageWeiter.js", funktion: "fgAbsagen (maDesign2/plan/Plan.jsx) → mitfahrtAbsagen → meldeTeilnehmer · VERHALTEN.fahrgemeinschaft_plan · neueFahrgemeinschaft", schl: "ma:zwilling_einfach_1213 · zwilling:modul_verhalten_1213", schirm: "Mitarbeiter-App › Plan · Fahrgemeinschaft", komp: "src/modules/maDesign2/plan/Plan.jsx", kat: ["mitteilungen"] },
    { id: "ter.aushang", t: "Checkliste · Unterweisung · Aushang", satz: "Was nicht gelesen oder abgehakt ist, wird vor der Schicht eine rote Bedingung im Büro.", datei: "src/modules/zwillingRegler/verhalten/aushangVorSchicht.js", funktion: "VERHALTEN.aushang_vor_schicht · VERHALTEN.unterweisung_vor_schicht (personalZwilling.js)", schl: "zwilling:modul_verhalten_1213", schirm: "Bestätigung › Unbestätigt (Büro)", komp: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", kat: [] },
    { id: "ter.unfall", t: "Arbeitsunfall · Bautagebuch", satz: "Ein Arbeitsunfall geht als Alarm direkt an die Geschäftsführung; eine gemeldete Behinderung geht ans Projekt (Mehrleistung, Nachtrag).", datei: "src/modules/zwillingRegler/verhalten/alarmZwilling.js", funktion: "VERHALTEN.arbeitsunfall_gf_alarm · projekte/behinderungKandidaten.js (n3:q2_reste_1213)", schl: "zwilling:modul_verhalten_1213 · n3:q2_reste_1213", schirm: "Cockpit der Geschäftsführung", komp: "src/modules/koordination/components/GfCockpit.jsx", route: "/gfcockpit", kat: ["arbeitsunfall", "bautagebuch"] },
  ];
  // Übungswelt W11 (scripts/planspiel-1215/zahlen.mjs, Kommentar der 3 Kästen) : Personen mit Schicht am Mo 14.12. und davon nicht bestätigt
  const TER_WELT = [{ bs: "A", n: 15, offen: 6 }, { bs: "B", n: 9, offen: 0 }, { bs: "C", n: 9, offen: 2 }];
  // Handlungsketten des Codes : wer trägt welchen Schritt (src/lib/ketten/*.js ; abwesenheit.js:163-165 mitTraeger fahrgemeinschaft)
  const KETTE_TR = { neuer_auftrag: ["einsatzleiter", "projektmanager", "material", "unterkunft"], abwesenheit: ["einsatzleiter", "unterkunft", "fahrgemeinschaft", "teamleiter"], aufnahme: ["verwaltung", "master", "einsatzleiter"],
    baustellenende: ["lnb", "material", "unterkunft", "verwaltung", "teamleiter"], ersatz_schichten: ["einsatzleiter", "verwaltung"], erneuerung_nachweis: ["verwaltung", "einsatzleiter"], erneuerung_tuev: ["fuhrpark", "einsatzleiter"],
    erneuerung_fuehrerschein: ["fuhrpark", "einsatzleiter"], erneuerung_material: ["material", "einsatzleiter"], audit_probe: ["qm", "verwaltung"] };
  // Ereignis → bestehende Ketten (Kap. 13 : „die 10 Ketten bewegen sich“)
  const EV_KETTEN = { krank: ["abwesenheit"], planaenderung: [], auftrag: ["neuer_auftrag"], baustellenende: ["baustellenende"], aufnahme: ["aufnahme"], ablauf: ["erneuerung_nachweis", "erneuerung_tuev", "erneuerung_fuehrerschein", "ersatz_schichten"], ln_abgelehnt: [], unfall: [] };
  // Zusätzlich im Konzept (Tabelle Kap. 13), nicht in stadt.json : Sakra bei „LN abgelehnt“
  const EV_EXTRA = {};
  // Namen der Szenarien des Inventars (S-002 … S-009)
  const EV_INV = { krank: ["S-002", "Propagation 1 — Krankmeldung"], planaenderung: ["S-003", "Propagation 2 — Planänderung"], auftrag: ["S-004", "Propagation 3 — Neuer Auftrag (bereits angenommen, nie ‚können wir ihn nehmen‘)"],
    baustellenende: ["S-005", "Propagation 4 — Baustellenende"], aufnahme: ["S-006", "Propagation 5 — Aufnahme einer neuen Person"], ablauf: ["S-007", "Propagation 6 — Nachweis / TÜV / Führerschein läuft ab"],
    ln_abgelehnt: ["S-008", "Propagation 7 — LN im Rücklauf abgelehnt"], unfall: ["S-009", "Propagation 8 — Arbeitsunfall (Alarm direkt oben bei der GF)"] };
  // „Und wenn?“ : zwei Geister nebeneinander = zwei bestehende Simulatoren (Schicht zeit, uw.*), „übernehmen“ = das bestehende Schirm, das ausführt (Zuordnung: Vorschlag)
  const EV_SIM = {
    krank: { a: ["uw.3", "Ersatz-Simulation (Kette Abwesenheit)"], b: ["uw.2", "Vergleich: Personal fällt aus"], ueb: ["Wochenplan › Ersatz vorbereiten", "/plan"] },
    planaenderung: { a: ["uw.1", "Was wäre wenn? · Variante A gegen B"], b: ["uw.4", "Fahrgemeinschaft · Szenarien A–D"], ueb: ["Wochenplan", "/plan"] },
    auftrag: { a: ["uw.2", "Vergleich: neue Baustelle (zeigt Deckung, entscheidet nie)"], b: ["uw.1", "Was wäre wenn? · Wochenplan"], ueb: ["Projekte › Akte · Baustelle anlegen", "/projekte"] },
    baustellenende: { a: ["uw.2", "Vergleich: Baustelle fällt aus"], b: ["uw.6", "Was wäre, wenn? · Netz (Ereignis)"], ueb: ["Projekte › Akte · Abschluss vorbereiten", "/projekte"] },
    aufnahme: { a: ["uw.6", "Was wäre, wenn? · Netz (Ereignis)"], b: null, ueb: ["Verwaltung › Aufnahme starten", "/dokumente"] },
    ablauf: { a: ["uw.6", "Was wäre, wenn? · Netz (Funktion fällt aus)"], b: ["uw.2", "Vergleich: Personal fällt aus"], ueb: ["Lage › Ketten · Vorschläge", "/lage"] },
    ln_abgelehnt: { a: ["uw.5", "Einstellung testen (Rücklauf, LN 3 Tage)"], b: ["uw.6", "Was wäre, wenn? · Netz (Ereignis)"], ueb: ["Leistungsnachweise", "/ln"] },
    unfall: { a: ["uw.6", "Was wäre, wenn? · Netz (Unfall am Dienstag)"], b: ["uw.2", "Vergleich: Personal fällt aus"], ueb: ["Lage › Störung melden", "/lage"] },
  };
  // Vorsteuerung (Kap. 2/13) : nur „Nachweis läuft ab“ startet heute VOR dem Ereignis (Kette erneuerung_*, Vorschlag 30 Tage vorher, Schlüssel smart.vorschau_kette)
  const EV_VOR = { ablauf: true };
  // Kap. 17 : die bestehende Basis (Konzept „Ce qui existe déjà“) — jede im Code nachgesehen
  const BASIS = [
    { n: 1, t: "53 Ablauf-Modelle", s: "Die 53 Modelle mit ihren Schritten, Fristen und Funktionen.", datei: "src/lib/zwilling/katalogModelle-1204.gen.json", bez: ["netz.fahrplan"] },
    { n: 2, t: "~90 smarte Bausteine", s: "Rund 90 Bausteine (Konzept), 184 sichtbare Zeilen im Inventar: Josan-Assistent, Planungsassistent, Lohn-Prüfassistent, Netz …", datei: "docs/planspiel-1215/inventar/6-assistenten.md", bez: ["org.sinne", "org.haende"] },
    { n: 3, t: "Echte Dauer je Schritt", s: "Die Messung des Netzes: echte Dauer je Etappe und Funktion, Anteil pünktlich, Engpässe.", datei: "src/modules/tagesbericht/netzMessung.js", bez: ["netz.rechnen"] },
    { n: 4, t: "Rejeu der letzten 4 Wochen", s: "Ein Simulator spielt die letzten vier Wochen mit einem anderen Wert nach (Einstellung testen).", datei: "src/modules/tagesbericht/rejeuReglage.js", bez: ["uw.5"] },
    { n: 5, t: "10 Handlungsketten", s: "Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz.", datei: "src/lib/ketten/repository.js#KETTEN_DEFINITIONEN", bez: ["kette.abwesenheit", "kette.neuer_auftrag", "kette.baustellenende", "kette.aufnahme"] },
    { n: 6, t: "Soll je LV-Hülle (Offenbach)", s: "Das Soll je LV-Hülle der vier Offenbach-Projekte, in Prod seit dem 12.12.2026.", datei: "src/lib/zwilling/drahtLnOffenbach1208.js · Projekte › LV-Soll", bez: ["lv", "g1", "g7"] },
  ];
  // Kap. 17 « Limites » : ehrlich gestrichelt (Konzept „à construire“)
  const GRENZEN = [
    { n: 1, t: "Abweichungen in Stunden übersetzen", s: "Die App hat die Daten, die Übersetzung jeder Abweichung in Stunden ist noch zu bauen." },
    { n: 2, t: "Querwirkungen zwischen Gliedern", s: "Wirkung eines Glieds auf die anderen: noch zu bauen (heute nur „hängt zusammen mit“)." },
    { n: 3, t: "Vorhersage", s: "Vorhersehen ist nur teilweise da; es hängt von der Menge an Historie ab." },
    { n: 4, t: "Ungewöhnliches erkennen", s: "Auffälliges erkennen: noch nicht programmiert." },
    { n: 5, t: "Optimieren", s: "Bester Ersatz + Fahrt + Bett + Fahrzeug zusammen: noch nicht programmiert." },
  ];
  // Die Netz-Zentrale (West, außerhalb des Boulevards) : Motor 15 Min., Pult, Rechenwerk, Lernen, Schirme des Netzes
  const ZENTRALE = {
    "netz.motor": { t: "Motor des Netzes · alle 15 Min.", art: "Motor (pg_cron)", satz: "Alle 15 Minuten liest der Server die Lage, startet Abläufe, beobachtet Endbedingungen, schließt, gibt an den Träger des Tages der nächsten Etappe weiter, erinnert und eskaliert. Der Lichtpuls zieht dann einmal durchs Netz.", datei: "supabase/functions/netz-vorschlaege/index.ts · migr. 20261201001100", funktion: "netz_motor_ticken ⓐ–ⓖ · netz_motor_ausfuehren · netz_motor_stufe / _schutz · netz_motor_fakt_da", schl: "netz:motor_1201", kap: [7, 14], ebene: "ablaeufe",
      fakten: [["6 Gesten", "Ablauf starten · automatische Gesten · Endbedingung beobachten · Relais weitergeben · erinnern und eskalieren · Ende erzeugt Signal"], ["Grenzen je Lauf", "25 Gesten, 10 Glocken, 3 Glocken je Person und Tag"], ["Nachbar-Crons", "Kette mahnen (6:23 Werktage), Daueraufträge, Tagesbericht-Erinnerung, Komm-Autopilot"], ["Fakt da?", "true / false / null — bei null wird nie geschlossen"], ["Migrationen", "~153, davon ~110 *_netz_*"]] },
    "netz.pult": { t: "Pult: Stufen und Einstellungen", art: "Pult der Zentrale", satz: "Am Pult stellt die Leitung zwei Dinge. Je Draht: Aus oder Vorschlagen — ein Draht erzeugt heute immer nur einen Vorschlag (160 Drähte entschieden: 149 Vorschlagen, 11 Aus; 23 noch ohne Entscheidung). Je Verbindung, was mit dem Vorschlag geschieht (0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch 24 Std. · 3 Automatisch). Dazu den Testmodus, die Pause „fragt vorher“ und die fünf Karten der Einstellungen. Schutz deckelt: Lohn 0, Person 2, Geld 1, Kunde 1, unumkehrbar 1.", datei: "src/lib/zwilling/verdrahtungKern.js · src/modules/tagesbericht/netzSteuerung.js", funktion: "stufeVon (Einstellung ↓ SCHUTZ ↓ STUFE_FREIGEGEBEN) · Steuerung: Entwurf → Simulieren 4 Wochen → Übernehmen → Versionen", schl: "netz:steuerung_1201 · netz:schutz_erweitert_1202", kap: [14, 15], ebene: "autonomie",
      fakten: [["Stufen", "0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 Automatisch ; „alles auf Stufe 3 außer Lohn“"], ["STUFE_FREIGEGEBEN", "1 (der Kern schlägt nur vor ; der Server-Motor ehrt 2/3)"], ["Einstellungen", "Signal-Schwelle 0–168 Std. · Kanal (Glocke / Digest 7 Uhr / still) · Höchstlast je Funktion · Schritt-Steuerung · Mindest-Frist · Entlastung Einsatzleitung"], ["Testmodus", "alles simuliert, ohne Wirkung"]] },
    "netz.rechnen": { t: "Rechenwerk des Netzes", art: "reine Funktionen", satz: "Die reinen Rechnungen des Netzes: prüfen (12 Befunde), verdrahten, Unterschied, Stufe, Reaktion auf einen Fakt (nie zwei Abläufe für dasselbe Objekt), Stand jedes Dossiers, datierte Kaskade, Ausfall einer Funktion, Messung der echten Dauern.", datei: "src/lib/zwilling/ablaufNetz.js · verdrahtungKern.js · netzLauf.js · netzMessung.js", funktion: "netzPruefen · verdrahten · verdrahtungDiff · stufeVon · reaktion · draehteMitEntscheidung · netzLauf · netzStand · simuliereSignal · ausfallWirkung · ausfuehrendeKette", kap: [7, 13], ebene: "ablaeufe",
      fakten: [["simuliereSignal", "datierte Kaskade, Tiefe 6 → Zeitlinie, Blockaden, Kreise, Last, Ende"], ["ausfallWirkung", "fehlt die Funktion: blockierende Etappe je Ablauf + Anzahl dahinter"], ["Messung", "echte Dauer je Etappe, Anteil pünktlich, Engpässe (teilweise)"]] },
    "netz.lernen": { t: "Archiv: das Netz lernt", art: "Lernen", satz: "Geschlossene Vorgänge ergeben echte Dauern; ab 5 Fällen schlägt das Netz eine Frist (Median), Eskalationsstufen oder eine verschiebbare Etappe als Entwurf vor — übernommen wird nur über die Steuerung, nie allein.", datei: "src/modules/tagesbericht/zwillingLernen.js", funktion: "Das Netz lernt (Median ≥ 5 Fälle) · Lern-Vorschlag G3 · Josan im Tagesbericht · Frist D5 · Auftrag GF → Funktion", schl: "zwilling:lernen_1203", kap: [12, 14], ebene: "lernen",
      fakten: [["Auftrag GF → Funktion", "offen → übernommen → erledigt (Quittung)"], ["Aufgabe-Eskalation", "24 Std. ohne Antwort → Absender + GF (teilweise)"], ["Josan am Abend", "schlägt Zeilen vor, nie ohne Geste (teilweise)"]] },
    "netz.schirme": { t: "Die Schirme des Netzes", art: "Schirme der App", satz: "Die bestehenden Schirme des Netzes: Cockpit (Wartet auf dich · Läuft gerade · Probleme), Leitstand, Vorschläge, Leitung, Verbindungen, Steuerung, Schutz, Regel-Test, Schritt erledigt, Meine Ablaufschritte, Ablaufverwaltung, Fristen, Druck.", datei: "src/modules/tagesbericht/components/", funktion: "NetzCockpit · CockpitFuenf · NetzLeitstand · NetzVorschlaege · NetzLeitung · NetzVerbindungen · NetzSteuerung · NetzSchutz* · NetzRegelTest · NetzSchrittErledigt · NetzQvLesen · MeineAblaufSchritte · AblaufVerwaltung · AblaeufeNeu · Fristen/LernVorschlaege/Signale · netzBerichtDruck", kap: [15], ebene: "ablaeufe",
      fakten: [["Schirme", "17 (davon 3 teilweise: CockpitFünf, Leitstand, Ablaeufe neu)"], ["Lohn", "„Lohn entscheidest immer du“"]] },
  };
  // Inventar-Bezüge (Bank stadt-pruefen.cjs) : id → E-/I-Nummern
  const INV_ID = {
    netz: "E-0238 I-0153", "netz.fahrplan": "E-0361 E-0362 E-0363 E-0364 E-0365 E-0366 I-0161 I-0162 I-0164 I-0176 I-0185", "netz.abh": "E-0303 E-0304 E-0305 E-0306 I-0166",
    "sig.licht": "E-0243 E-0244 E-0291 E-0292 E-0294 E-0295 E-0296 E-0297 E-0298 E-0299 E-0302 I-0158 I-0159 I-0163 I-0165 I-0170 I-0171 I-0174 I-0181 I-0186 I-0188",
    "netz.motor": "E-0409 E-0410 E-0411 E-0412 E-0413 E-0415 E-0416 E-0417 E-0371 E-0372 E-0374 E-0376 I-0182 I-0184 I-0187 I-0196 I-0202",
    "netz.pult": "E-0384 E-0385 E-0386 E-0388 E-0390 E-0394 E-0396 E-0397 E-0398 E-0400 E-0401 E-0402 E-0403 E-0404 I-0167 I-0199 I-0200 I-0201 I-0202 I-0204 I-0215 I-0297",
    "netz.rechnen": "E-0419 E-0420 E-0421 E-0422 E-0423 E-0424 E-0425 E-0426 E-0427 E-0428 E-0429 E-0431 I-0178 I-0213 I-0217 I-0218 I-0219",
    "netz.lernen": "E-0377 E-0378 E-0380 E-0381 E-0382 E-0383 I-0210 I-0211 I-0214 I-0215",
    "netz.schirme": "E-0433 E-0434 E-0435 E-0436 E-0437 E-0438 E-0439 E-0440 E-0441 E-0442 E-0443 E-0444 E-0445 E-0447 E-0449 E-0450 E-0451 I-0208",
    "lex.bruecke": "E-0738 E-0670", esk: "E-0392 I-0191 I-0194", "esk.2": "E-0240 I-0191", "esk.4": "E-0392 I-0194",
  };
  const INV_PRE = { fn: "E-0238 E-0239 E-0240 I-0154 I-0155 I-0210", abl: "E-0361 I-0161", dossier: "E-0369 E-0370 E-0371 E-0372 I-0180 I-0182 I-0183 I-0187", sig: "E-0243 E-0244", ber: "E-0662 E-0665 E-0666 I-0129 I-0368", mod: "E-0665 E-0666 I-0129", weiche: "E-0303 E-0304 I-0166", schalter: "E-0739 E-0743", ter: "E-0665 I-0368" };

  // ---------- Zustand der Schicht (in plaetze() aus dem Adapter gefüllt) ----------
  const N = { fn: new Map(), abl: new Map(), sig: new Map(), start: [], auf: [], mod: new Map(), ber: [], verh: new Map(), weiche: new Map(), ev: [], gruppe: new Map(), ablGruppe: new Map(), spurZ: new Map(), fnX: new Map(), ok: false };
  const istHex = (name) => "#" + Z.farbe(name).getHexString();
  const kurzAbl = (id) => (TITEL[id] ? TITEL[id][0] : id);
  const rund = (x) => Math.round(x * 100) / 100;

  function lesen(A) {
    if (N.ok) return; N.ok = true;
    const fnListe = A.funktionen(), abl = A.ablaeufe(), sig = A.signale(), st = A.starter(), rat = A.rattachement(), mods = A.module();
    // Bahnhöfe
    FN_ORDNUNG.forEach((id, i) => { const f = fnListe.find((x) => x.id === id) || { id, abteilung: null }; N.fnX.set(id, 9 + i * 5.25); N.fn.set(id, { id, abteilung: f.abteilung, schritte: 0, ablaeufe: new Set(), signale: [], aufgaben: [], w: { s: 0, m: 0, b: 0 }, draehte: [] }); });
    // Rattachement → Gruppen
    Object.entries(rat.tabelle).forEach(([g, ids]) => { N.gruppe.set(g, ids); ids.forEach((a) => N.ablGruppe.set(a, g)); });
    // Spuren : Gruppen nacheinander, Lücke zwischen Gruppen
    const reihe = []; [...N.gruppe.keys()].forEach((g, gi) => N.gruppe.get(g).forEach((a) => reihe.push([a, gi])));
    abl.forEach((a) => { if (!N.ablGruppe.has(a.id)) reihe.push([a.id, 99]); });
    const z0 = 45.4, z1 = 55.4, gaps = new Set(reihe.map((r) => r[1])).size - 1, s = (z1 - z0 - gaps * 0.2) / (reihe.length - 1);
    let z = z0, last = null; reihe.forEach(([a, gi]) => { if (last != null && gi !== last) z += 0.2; N.spurZ.set(a, rund(z)); z += s; last = gi; });
    abl.forEach((a) => {
      const g = N.ablGruppe.get(a.id); const ziel = GRUPPE_ZIEL[g] || { ids: [] };
      const farbe = LOHN_ABL.has(a.id) ? null : farbeGruppe(A, g);
      const e = { id: a.id, a, gruppe: g, ziel: ziel.ids, farbe, starter: [], draehteRein: [], folge: [], vor: [], regel: [] };
      N.abl.set(a.id, e);
      a.schritte.forEach((sx) => { const f = N.fn.get(sx.f); if (f) { f.schritte += 1; f.ablaeufe.add(a.id); } });
    });
    ZUEGE = ZUEGE_ALLE.filter((zg) => N.abl.has(zg.abl));
    sig.forEach((x) => { N.sig.set(x.typ, x); const f = x.funktion_id && N.fn.get(x.funktion_id); if (f && x.stand !== "paie") { f.signale.push(x.typ); if (x.aufgabe && !f.aufgaben.includes(x.aufgabe)) f.aufgaben.push(x.aufgabe); } });
    N.fn.forEach((f) => f.aufgaben.forEach((t, i) => N.auf.push({ id: `auf.${f.id}.${i + 1}`, fn: f.id, t })));
    st.forEach((x, i) => { const e = { ...x, n: i + 1, id: `start.${i + 1}` }; N.start.push(e); const a = N.abl.get(x.ablauf); if (a) a.starter.push(e.id); });
    // Drähte → Funktion des Schritts, den sie treffen ; startet → Schritt 1
    DR.forEach(([id, von, nach, w]) => {
      const [ab, nr] = nach.split("#"); const a = N.abl.get(ab); if (!a) return;
      const sx = a.a.schritte.find((q) => q.nr === (nr ? +nr : 1)) || a.a.schritte[0]; const f = N.fn.get(sx.f);
      if (f) { f.w[w] += 1; f.draehte.push(id); }
      a.draehteRein.push(id);
      if (von.startsWith("regel:") && w === "s") { a.regel.push(von.slice(6)); }
      if (von.startsWith("ende:")) { const q = N.abl.get(von.slice(5)); if (q) { q.folge.push(ab); a.vor.push(q.id); } }
    });
    // Module und Bereiche
    const bereiche = Object.keys(A.stadt() ? A.stadt().bereiche : {}); const reihenfolge = bereiche.length ? bereiche : [...new Set(mods.map((m) => m.bereich))];
    reihenfolge.forEach((b, i) => N.ber.push({ id: `ber.${i + 1}`, name: b, mods: mods.filter((m) => m.bereich === b).map((m) => m.view) }));
    mods.forEach((m) => N.mod.set(m.view, { ...m, id: `mod.${m.view}`, ber: `ber.${reihenfolge.indexOf(m.bereich) + 1}`, verh: [] }));
    // Verhalten → Gastgeber-Ansichten
    Object.keys(VH.V).forEach((vid) => { const views = Object.entries(VH.J).filter(([, l]) => l.includes(vid)).map(([v]) => v); if (!views.length && VERH_GAST[vid]) views.push(VERH_GAST[vid]); N.verh.set(vid, { id: `verh.${vid}`, vid, ...VH.V[vid], views }); views.forEach((v) => { const m = N.mod.get(v); if (m) m.verh.push(vid); }); });
    const kz = A.stadt() && A.stadt().konzept; N.ev = (kz && kz.ereignisse) || [];
  }
  function farbeGruppe(A, g) {
    const ziel = GRUPPE_ZIEL[g]; if (!ziel) return "z-nm";
    const id = ziel.ids[0];
    if (id.startsWith("g")) { const gl = A.glied(+id.slice(1)); return gl ? gl.profil : "z-nm"; }
    const b = A.bedingungen().find((x) => `bed.${x.key}` === id); return b ? b.profil : "z-nm";
  }
  const verhDa = (v) => v && v.c === true;
  const lampe = (m) => (m.schutz === "lohn" ? "z-nm" : m.ohneBand ? "z-blau" : satzStand(m) === "fait" ? "zw-gold" : "z-zb");
  const katZeile = (A, dom) => { const k = A.katalog && A.katalog(); const n = dom && k && k.nachDomaene ? k.nachDomaene[dom] : null; const d = KAT_DA[dom];
    return n == null ? "" : `<br><span style="color:#E9C979">${A.zahl(n)} Zeilen</span>${d ? ` · ${d.entscheidung} Entsch. · ${d.aktion} Akt. · ${d.meldung} Meld.` : ""}`; };
  const satzStand = (m) => { const l = VH.J[m.view] || []; return l.length && l.every((x) => verhDa(VH.V[x])) ? "fait" : "geplant"; };

  // ---------- kleine Bausteine ----------
  const box = (w, h, d, farbe, o = {}) => { const m = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), Z.mat(Z.farbe(farbe), { leucht: o.leucht ? Z.farbe(farbe).clone().multiplyScalar(o.leucht) : null, deckkraft: o.deckkraft, metall: o.metall, rau: o.rau })); return m; };
  function kanten(w, h, d, farbe, o = {}) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().BoxGeometry)(w, h, d)), Z.linienMat(Z.farbe(farbe), { gestrichelt: o.gestrichelt !== false, deckkraft: o.deckkraft ?? 0.9, strich: 0.18, luecke: 0.14 })); l.computeLineDistances(); return l; }
  function schloss(x, y, z, s = 1, farbe = "#C9D2DE") {
    const g = new (T().Group)(); const m = Z.mat(farbe, { metall: 0.6, rau: 0.35, leucht: "#40464F" });
    const k = new (T().Mesh)(new (T().BoxGeometry)(0.42 * s, 0.34 * s, 0.16 * s), m); g.add(k);
    const b = new (T().Mesh)(new (T().TorusGeometry)(0.13 * s, 0.035 * s, 6, 14, Math.PI), m); b.position.y = 0.17 * s; g.add(b);
    g.position.set(x, y, z); return g;
  }
  function figur(x, y, z, farbe, o = {}) {
    const g = new (T().Group)(); const c = Z.farbe(farbe);
    if (o.gestrichelt) { const l = kanten(0.22, 0.5, 0.22, farbe); l.position.y = 0.25; g.add(l); }
    else { const k = new (T().Mesh)(new (T().CylinderGeometry)(0.06, 0.13, 0.5, 8), Z.mat(c, { leucht: c.clone().multiplyScalar(o.leucht ?? 0.5), metall: 0.4 })); k.position.y = 0.25; g.add(k);
      if (o.kopf) { const kopf = new (T().Mesh)(new (T().SphereGeometry)(0.1, 10, 8), k.material); kopf.position.y = 0.58; g.add(kopf); } }
    g.position.set(x, y, z); return g;
  }
  const lab = (html, x, y, z, o) => Z.label(html, x, y, z, o);
  function haus2(x, z, w, d, h, farbe, o = {}) {
    const g = new (T().Group)(); const c = Z.farbe(o.grau ? "z-nm" : farbe);
    if (o.gestrichelt) { const k = kanten(w, h, d, o.grau ? "z-nm" : farbe); k.position.set(x, h / 2, z); g.add(k); return g; }
    const k = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), Z.mat(c.clone().multiplyScalar(o.grau ? 0.45 : 0.32).add(new (T().Color)("#10161E")), { rau: 0.6, metall: 0.25, leucht: c.clone().multiplyScalar(0.05) })); k.position.set(x, h / 2, z); g.add(k);
    const dach = new (T().Mesh)(new (T().BoxGeometry)(w * 1.03, 0.07, d * 1.03), Z.mat(c.clone().multiplyScalar(0.7), { leucht: c.clone().multiplyScalar(o.grau ? 0.05 : 0.16), metall: 0.3, rau: 0.5 })); dach.position.set(x, h + 0.035, z); g.add(dach);
    return g;
  }
  // durchgezogene Linie ohne Strich-Parameter (Z.linienMat gibt dashSize auch an LineBasicMaterial weiter → Warnung)
  const linMat = (farbe, deck = 0.9) => { const m = new (T().LineBasicMaterial)({ color: Z.farbe(farbe), transparent: true, opacity: deck }); m.userData.basis = deck; return m; };
  const linie = (pts, farbe, deck) => new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), linMat(farbe, deck));
  function bogen3(a, b, farbe, hoehe, deck) { const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + hoehe; const k = new (T().QuadraticBezierCurve3)(a, mid, b); return linie(k.getPoints(32), farbe, deck); }
  const umbruch = (t, n = 20) => { const w = String(t).split(" "); const z = []; let c = ""; w.forEach((x) => { if ((c + " " + x).trim().length > n && c) { z.push(c); c = x; } else c = (c + " " + x).trim(); }); if (c) z.push(c); return z.map(esc).join("<br>"); };
  const zeile = (a, b) => `${a}<br><span style="font-weight:500;opacity:.78;font-size:.82em">${b}</span>`;
  const add = (G, obj, id, o) => { if (id) Z.kennung(obj, id, o); G.add(obj); return obj; };
  // Bogen-Kurve (Polylinie) zwischen zwei Bahnhöfen auf einer Spur
  function bogenPunkte(xa, xb, z, out) {
    if (Math.abs(xa - xb) < 0.01) { for (let i = 0; i <= 10; i += 1) { const t = i / 10, w = Math.sin(t * Math.PI); out.push(new (T().Vector3)(xa - 0.55 * Math.sin(t * Math.PI * 2) * 0.6, 0.15 + 0.7 * w, z + 0.0)); } return; }
    const h = 0.7 + 0.072 * Math.abs(xb - xa);
    for (let i = 0; i <= 16; i += 1) { const t = i / 16; out.push(new (T().Vector3)(xa + (xb - xa) * t, 0.15 + 4 * h * t * (1 - t), z)); }
  }

  // ======================================================================
  Z.schicht({
    name: "netz",
    plaetze(ctx) {
      const A = ctx.A; lesen(A);
      N.fn.forEach((f) => Z.platz(`fn.${f.id}`, N.fnX.get(f.id), 0, 56.6));
      N.abl.forEach((a) => { const x0 = N.fnX.get(a.a.schritte[0].f) ?? 9; Z.platz(`abl.${a.id}`, x0, 0.2, N.spurZ.get(a.id)); });
      let iOhne = 0; N.sig.forEach((s) => { const p = sigOrt(s, iOhne); if (!s.funktion_id || s.stand === "paie") iOhne += 1; Z.platz(`sig.${s.typ}`, p[0], 1.6, p[1]); });
      N.start.forEach((s) => Z.platz(s.id, starterX(s), 0.6, N.spurZ.get(s.ablauf) ?? 50));
      N.fn.forEach((f) => Z.platz(`weiche.${f.id}`, N.fnX.get(f.id), 0.3, 44.3));
      N.auf.forEach((a, i) => Z.platz(a.id, N.fnX.get(a.fn) + 1.35, 0.4, 56.2));
      ZUEGE.forEach((zg) => Z.platz(`dossier.${zg.abl}`, N.fnX.get(N.abl.get(zg.abl).a.schritte[zg.nr - 1].f), 0.4, N.spurZ.get(zg.abl)));
      Z.platz("esk", 99.5, 1, 46.5); ESK.forEach((e, i) => Z.platz(`esk.${e.n}`, 96.9 + i * 1.75, 0.6 + i * 0.6, 46.5));
      Z.platz("blk", 100, 1.5, 52.5); EBENEN.forEach((e, i) => Z.platz(`blk.${e[0]}`, 100, 0.4 + i * 0.85, 52.5)); GRUENDE.forEach((g, i) => Z.platz(`blk.grund.${g[0]}`, 98.2 + i * 1.2, 2, 53.7));
      N.ev.forEach((e, i) => Z.platz(`ev.${e.id}`, 13 + i * 10.6, 8.6, 57.4));
      // Bereiche und Module
      bereichePlan().forEach((b) => { Z.platz(b.id, b.x0 + b.w / 2, 0, 58); b.mods.forEach((m) => Z.platz(`mod.${m.view}`, m.x, 0.8, m.z)); });
      { const ex = bereichePlan().extra; if (ex) Z.platz("mod.konzept", ex.x, 0.8, 59.15); }
      N.verh.forEach((v) => { const m = v.views[0] && N.mod.get(v.views[0]); const p = m && Z.wo(m.id); Z.platz(v.id, p ? p.x : 50, 1, p ? p.z + 0.8 : 60); });
      Z.platz("schalter.fiche", 40, 0.3, 65.6); Z.platz("schalter.ohneFiche", 96, 0.3, 65.6); Z.platz("schalter.ohneRueckweg", 99.6, 0.3, 65.6);
      PHASEN.forEach((p) => { const q = bOrt(p.ort); Z.platz(`phase.${p.id}`, q[0], 1, q[1]); });
      for (let n = 1; n <= 8; n += 1) Z.platz(`schritt.${n}`, 106, 1, 2 + n * 7);
      for (let n = 1; n <= 15; n += 1) Z.platz(`korr.${n}`, 57 - (n - 1) * 3, 1, 70);
      [[-6, -6], [106, -6], [106, 70], [-6, 70]].forEach((p, i) => Z.platz(`schutz.${i + 1}`, p[0], 1.5, p[1]));
      Z.platz("audit.a", 101.5, 0.3, 62); Z.platz("audit.b", 103.7, 0.3, 62);
      Z.platz("boulevard", 50, 0, 70); Z.platz("netz", 50, 0, 50); Z.platz("sig.licht", 50, 3, 43);
      Z.platz("netz.fahrplan", -4.6, 0.3, 55.2); Z.platz("netz.abh", 50, 2, 50);
      // V9 : Terrain (vorne, außerhalb des Boulevards), Lexoffice-Brücke, Zentrale (West), Basis und Grenzen (Kap. 17)
      Z.platz("ter", TER.x0 + TER.w / 2, 0, TER.z0 + 5.5); TERRAIN.forEach((m, i) => Z.platz(m.id, terX(i), 0.8, TER.zHaus));
      Z.platz("ter.punkte", 77, 0.3, 75.6); Z.platz("ter.licht", 79, 1, 75.6);
      { const f = Z.wo("mod.fuel"); Z.platz("lex.bruecke", f ? f.x : 25, 0.4, 70); }
      Object.keys(ZENTRALE).forEach((id) => { const p = ZORT[id]; Z.platz(id, p[0], 0.8, p[1]); });
      BASIS.forEach((b) => Z.platz(`basis.${b.n}`, 74 + (b.n - 1) * 5, 0.5, -6));
      GRENZEN.forEach((g) => Z.platz(`grenze.${g.n}`, 30 + (g.n - 1) * 6, 0.6, -9.2));
      Z.platz("schritt.weg", 106, 0.3, 33); Z.platz("sim.ereignisse", 70, 6, 52);
      szenarien(A);
    },

    bauen(ctx) {
      const A = ctx.A, G = ctx.gruppe; lesen(A);
      netzBauen(A, G); bereicheBauen(A, G); boulevardBauen(A, G);
      terrainBauen(A, G); lexBauen(A, G); ereignisBahnen(A, G); umsetzungBauen(A, G); zentraleBauen(A, G);
    },

    bezug(id, ctx) { lesen(ctx.A); return bezug2(id, ctx.A); },
    info(id, ctx) { lesen(ctx.A); return infoV9(id, ctx.A); },
    warum(id, ctx) { try { lesen((ctx && ctx.A) || window.PlanspielAdapter); return warum(id, (ctx && ctx.A) || window.PlanspielAdapter); } catch (e) { return null; } },
    verlauf(id, ctx) { try { lesen((ctx && ctx.A) || window.PlanspielAdapter); return verlauf(id, (ctx && ctx.A) || window.PlanspielAdapter); } catch (e) { return null; } },
    undWenn(id, ctx) { try { lesen((ctx && ctx.A) || window.PlanspielAdapter); return undWenn(id, (ctx && ctx.A) || window.PlanspielAdapter); } catch (e) { return null; } },
    innen(id, gruppe, ctx) { try { const A = (ctx && ctx.A) || window.PlanspielAdapter; lesen(A); return innen(id, gruppe, A); } catch (e) { console.warn("netz.innen", id, e); return false; } },
  });

  // ---------- Orte ----------
  function sigOrt(s, iOhne) {
    if (!s.funktion_id || s.stand === "paie") return [0.6 + iOhne * 0.62, 43.25];
    const f = N.fn.get(s.funktion_id); const k = f.signale.indexOf(s.typ), n = f.signale.length;
    return [N.fnX.get(f.id) + (k - (n - 1) / 2) * 0.42, 43.25];
  }
  const TER = { x0: 58, w: 41, z0: 72.6, d: 8.8, zHaus: 80.0 };
  const terX = (i) => TER.x0 + 2.6 + i * 5.95;
  const ZORT = { "netz.motor": [-22.6, 45.2], "netz.pult": [-25.6, 49.6], "netz.rechnen": [-19.0, 49.6], "netz.lernen": [-25.6, 54.4], "netz.schirme": [-19.0, 54.4] };
  function starterX(s) { const gleich = N.start.filter((x) => x.ablauf === s.ablauf); return 2.4 + gleich.indexOf(s) * 1.5; }
  function bOrt(o) { const [r, v] = o; return r === "h" ? [v, -6] : r === "r" ? [106, v] : r === "f" ? [v, 70] : [-6, v]; }
  let PLAN = null;
  function bereichePlan() {
    if (PLAN) return PLAN;
    const spalten = N.ber.map((b) => Math.ceil(b.mods.length / 2)); const gesamt = spalten.reduce((a, b) => a + b, 0) + 1;
    const luecke = 1.0, w = (100 - luecke * N.ber.length) / gesamt; let x = 0;
    PLAN = N.ber.map((b, i) => { const breite = spalten[i] * w; const e = { id: b.id, name: b.name, x0: x, w: breite, mods: [] };
      b.mods.forEach((v, k) => { const col = Math.floor(k / 2), row = k % 2; e.mods.push({ view: v, x: x + (col + 0.5) * w, z: row === 0 ? 59.15 : 62.15, w: w * 0.8 }); });
      x += breite + luecke; return e; });
    PLAN.extra = { x: x + w * 0.5, w: w * 0.8 };
    return PLAN;
  }

  // ======================================================================
  //  1) DAS JOSAN-NETZ
  // ======================================================================
  function netzBauen(A, G) {
    const zw = Z.wo("zw.tuerme"), turm = zw ? zw.clone().setY((zw.y || 0) + 14) : new (T().Vector3)(50, 14, 7);
    // Boden des Viertels
    G.add(Z.boden(-1.5, 42.9, 107, 14.6, "#141B24"));
    const fpZeilen = [...N.gruppe.entries()].map(([g, ids]) => { const f = ids.every((x) => LOHN_ABL.has(x)) ? "z-nm" : farbeGruppe(A, g); return `<span style="color:${istHex(f)}">●</span> ${esc(g)} · ${ids.length}`; });
    add(G, lab(`Josan-Netz<br><span style="font-size:.6em;letter-spacing:.03em;text-transform:none;color:#AEB8C6;font-weight:600">17 Funktionen · ${N.abl.size} Abläufe · ${[...N.abl.values()].reduce((s2, a) => s2 + a.a.schritte.length, 0)} Schritte<br>${N.sig.size} Signale · ${DR.length} Weichen · ${N.start.length} Starter<br><span style="color:#7CC0FF">● ${N.ev.length} Ereignisse (Kap. 13) schweben darüber</span></span>`, -1.5, 5.6, 48.5, { k: "netz", lod: 1, cls: "gross" }), null);
    add(G, lab(`<b>Linien nach Glied / Bedingung</b><br><span style="font-weight:500;font-size:.86em;line-height:1.35;display:inline-grid;grid-template-columns:auto auto;column-gap:.9em;text-align:left">${fpZeilen.map((z) => `<span>${z}</span>`).join("")}</span><br><span style="font-size:.78em;color:#FFB547">Vorschlag, von der Inhaberin zu bestätigen</span>`, -4.6, 0.3, 55.2, { k: "netz.fahrplan", lod: 3, cls: "t" }), null);

    // --- Bahnhöfe (Funktionen) ---
    let li = 0;
    N.fn.forEach((f) => {
      const x = N.fnX.get(f.id), id = `fn.${f.id}`, lohn = f.id === LOHN_FN, ohne = !f.abteilung;
      const farbe = lohn ? "z-nm" : ohne ? "z-nm" : f.abteilung;
      const gr = new (T().Group)();
      // Bahnsteig quer über alle Spuren
      if (ohne) { const k = kanten(1.1, 0.12, 12.4, "z-zb"); k.position.set(x, 0.07, 49.6); gr.add(k); const b = box(1.1, 0.08, 12.4, "#222B36", { deckkraft: 0.6 }); b.position.set(x, 0.04, 49.6); gr.add(b); }
      else { const b = box(1.1, 0.08, 12.4, "#222B36", { rau: 0.9 }); b.position.set(x, 0.04, 49.6); gr.add(b); const st = box(0.16, 0.1, 12.4, farbe, { leucht: lohn ? 0.05 : 0.55 }); st.position.set(x, 0.06, 49.6); gr.add(st); }
      // Bahnhofshaus : Höhe = getragene Schritte
      const h = 0.8 + f.schritte * 0.09;
      const haus = haus2(x, 56.6, 2.3, 1.3, h, farbe, { grau: lohn || ohne, gestrichelt: ohne });
      gr.add(haus);
      // Träger des Tages (gold) und Vertretung in der Reihe (grau = in Prod nicht gelesen)
      if (!lohn) { gr.add(figur(x - 0.55, h + 0.05, 56.35, "zw-gold", { kopf: true })); gr.add(figur(x, h + 0.05, 56.75, "z-nm", { leucht: 0.1 })); gr.add(figur(x + 0.5, h + 0.05, 57.1, "z-nm", { leucht: 0.1 })); }
      else gr.add(schloss(x, h + 0.45, 56.6, 1.1));
      add(G, gr, id, { lohn });
      const y = h + (li % 2 ? 3.1 : 1.25); li += 1;
      add(G, lab(zeile(esc(FN_NAME[f.id]), `${f.schritte} Schritte`), x, y, 57.3, { k: id, lod: 2, cls: lohn ? "lohn" : ohne ? "warn" : "t" }), null);
      if (ohne) add(G, lab("ohne Abteilung", x, 0.4, 58.0 - 0.6, { k: id, lod: 4, cls: "warn" }), null);
      // Weichen (Drähte) : startet grün, meldet blau, beendet rot — Gitter auf dem Bahnsteig-Kopf
      const ws = f.w.s + f.w.m + f.w.b;
      if (ws) {
        const im = new (T().InstancedMesh)(new (T().BoxGeometry)(0.15, 0.12, 0.15), Z.mat("#FFFFFF", { leucht: "#1A1A1A" }), ws);
        const m4 = new (T().Matrix4)(); let k = 0; const farben = [["s", "z-ok"], ["m", "z-blau"], ["b", "z-eng"]];
        farben.forEach(([w, c]) => { for (let i = 0; i < f.w[w]; i += 1) { const col = k % 6, row = Math.floor(k / 6); m4.makeTranslation(x - 0.55 + col * 0.22, 0.2, 43.75 + row * 0.2); im.setMatrixAt(k, m4); im.setColorAt(k, Z.farbe(c)); k += 1; } });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        add(G, im, `weiche.${f.id}`, { lohn });
      }
      // Aufgaben als Kisten neben dem Haus
      f.aufgaben.forEach((t, i) => { const c = box(0.42, 0.34, 0.42, "#B98A4E", { leucht: 0.12, rau: 0.9 }); c.position.set(x + 1.45, 0.17 + i * 0.36, 56.2 + (i % 2) * 0.12); add(G, c, `auf.${f.id}.${i + 1}`); });
    });

    // --- Signaltürme ---
    const lichtStart = [], masten = []; let iOhne = 0;
    const ohneOderLohn = [];
    N.sig.forEach((s) => {
      const lohn = s.stand === "paie", ohneF = !s.funktion_id && !lohn; const p = sigOrt(s, iOhne); if (!s.funktion_id || lohn) { iOhne += 1; ohneOderLohn.push(s); }
      const hoehe = s.familie === "c2" ? 2.1 : s.familie === "schalter" ? 1.4 : 1.75;
      const zustand = lohn ? "z-nm" : s.stand === "zugeordnet" ? "z-ok" : s.stand === "ohne_aufgabe" ? "z-zb" : "z-eng";
      masten.push([p[0], p[1], hoehe]);
      const lamp = Z.kugel(p[0], hoehe + 0.08, p[1], 0.13, zustand, { leuchtStaerke: lohn ? 0.2 : 1.6 });
      add(G, lamp, `sig.${s.typ}`, { lohn });
      if (!lohn) lichtStart.push(new (T().Vector3)(p[0], hoehe + 0.1, p[1]));
    });
    { const im = new (T().InstancedMesh)(new (T().CylinderGeometry)(0.05, 0.06, 1, 6), Z.mat("#AEB8C6", { metall: 0.4 }), masten.length); const m4 = new (T().Matrix4)();
      masten.forEach(([x, z, h], i) => { m4.makeScale(1, h, 1).setPosition(x, h / 2, z); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; add(G, im, "sig.licht"); }
    // Licht steigt zum Turm = ein Signal (eine Lampe je Signal mit Funktion)
    if (lichtStart.length) {
      const im = new (T().InstancedMesh)(new (T().SphereGeometry)(0.12, 8, 6), Z.mat(Z.farbe("z-blau"), { leucht: Z.farbe("z-blau"), leuchtStaerke: 2.2 }), lichtStart.length);
      const m4 = new (T().Matrix4)(), p = new (T().Vector3)();
      const setz = (t) => { lichtStart.forEach((a, i) => { const u = ((t * 0.07) + i * 0.137) % 1; p.copy(a).lerp(turm, u); p.y += Math.sin(u * Math.PI) * 6; m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; };
      setz(0.3); Z.tick((dt, t) => setz(t)); im.frustumCulled = false; add(G, im, "sig.licht");
    }

    // --- Stellwerk (West) : Signale ohne Funktion, Lohn-Signale, 8 Starter auf ihren Spuren ---
    add(G, lab(zeile("Starter des Servers", "8 Hebel · 4 Signale ohne Funktion · 4 Lohn"), 5.6, 0.2, 42.4, { k: "start.1", lod: 4, cls: "t" }), null);
    N.start.forEach((s) => {
      const x = starterX(s), z = N.spurZ.get(s.ablauf) ?? 50, beendet = s.wirkung === "beendet";
      const g = new (T().Group)();
      const sockel = box(0.5, 0.25, 0.32, "#3A4554"); sockel.position.set(x, 0.12, z); g.add(sockel);
      const hebel = box(0.08, 0.6, 0.08, "zw-gold", { leucht: 0.6, metall: 0.5 }); hebel.position.set(x, 0.5, z); hebel.rotation.z = beendet ? 0.5 : -0.5; g.add(hebel);
      g.add(Z.kugel(x + (beendet ? -0.25 : 0.25), 0.8, z, 0.09, beendet ? "z-eng" : "z-ok"));
      if (s.schutz === "paie" || s.schutz === "geld") g.add(schloss(x, 0.95, z + 0.25, 0.6));
      add(G, g, s.id);
      // Strom vom Hebel zum ersten Halt der Linie
      const a = N.abl.get(s.ablauf); if (a && !beendet) { const x1 = N.fnX.get(a.a.schritte[0].f); const k = new (T().LineCurve3)(new (T().Vector3)(x + 0.3, 0.15, z), new (T().Vector3)(x1, 0.15, z)); add(G, Z.lichter(k, { anzahl: 3, farbe: "z-ok", tempo: 0.12, groesse: 0.07, hebung: 0.05 }), s.id); }
    });

    // --- Linien (Abläufe) ---
    const spurPunkte = [], spurFarben = [];
    N.abl.forEach((a) => {
      const z = N.spurZ.get(a.id), id = `abl.${a.id}`, lohn = LOHN_ABL.has(a.id);
      const farbe = lohn ? "z-nm" : a.farbe; const c = Z.farbe(farbe);
      const xs = a.a.schritte.map((s) => N.fnX.get(s.f));
      const g = new (T().Group)();
      // Spur am Boden (dünn)
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      spurPunkte.push(minX, 0.13, z, maxX, 0.13, z); const cc = c.clone().multiplyScalar(0.5); spurFarben.push(cc.r, cc.g, cc.b, cc.r, cc.g, cc.b);
      // Bögen von Halt zu Halt
      const pts = []; for (let i = 1; i < xs.length; i += 1) bogenPunkte(xs[i - 1], xs[i], z, pts);
      if (pts.length > 1) {
        const kurve = Z.polylinie(pts);
        const tube = new (T().Mesh)(new (T().TubeGeometry)(kurve, Math.max(12, pts.length * 2), lohn ? 0.03 : 0.042, 4, false), Z.mat(c, { leucht: c.clone().multiplyScalar(lohn ? 0.2 : 0.85), leuchtStaerke: 1.1, deckkraft: lohn ? 0.6 : 0.95 }));
        g.add(tube);
      }
      // Halte (Schritte)
      const im = new (T().InstancedMesh)(new (T().SphereGeometry)(0.1, 8, 6), Z.mat("#FFFFFF", { leucht: "#2A2A2A" }), xs.length);
      const m4 = new (T().Matrix4)(); xs.forEach((x, i) => { m4.makeTranslation(x, 0.2, z); im.setMatrixAt(i, m4); im.setColorAt(i, a.a.schritte[i].f === LOHN_FN ? Z.farbe("z-nm") : c); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im);
      // ohne Eingangs-Draht : Handhebel (nur von Hand gestartet)
      if (!a.draehteRein.some((d) => DR.find((q) => q[0] === d && q[3] === "s")) && !a.starter.length) { const hd = Z.hand(xs[0] - 0.9, 0.05, z, { gestrichelt: true }); hd.scale.setScalar(0.45); g.add(hd); }
      add(G, g, id, { lohn });
    });

    { const geo = new (T().BufferGeometry)(); geo.setAttribute("position", new (T().Float32BufferAttribute)(spurPunkte, 3)); geo.setAttribute("color", new (T().Float32BufferAttribute)(spurFarben, 3));
      const m = new (T().LineBasicMaterial)({ vertexColors: true, transparent: true, opacity: 0.8 }); m.userData.basis = 0.8; add(G, new (T().LineSegments)(geo, m), "netz.fahrplan"); }
    // --- Züge = Vorgänge (Übungswelt, erfunden) ---
    ZUEGE.forEach((zg, i) => {
      const a = N.abl.get(zg.abl); if (!a) return; const z = N.spurZ.get(zg.abl);
      const xs = a.a.schritte.map((s) => N.fnX.get(s.f)); const pts = []; xs.forEach((x, k) => { if (k === 0 || Math.abs(x - xs[k - 1]) > 0.01) pts.push(new (T().Vector3)(x, 0, z)); });
      if (pts.length < 2) pts.push(pts[0].clone().add(new (T().Vector3)(0.8, 0, 0)));
      const kurve = Z.polylinie(pts); const L = kurve.getLength();
      let start = 0; { const ziel = xs[zg.nr - 1]; let d = 0; for (let k = 1; k < pts.length; k += 1) { if (Math.abs(pts[k - 1].x - ziel) < 0.01) break; d += pts[k].distanceTo(pts[k - 1]); } start = Math.min(0.98, (d + 2.2) / L); }
      const zug = Z.zug(kurve, { farbe: "#DDE4EE", zustand: zg.zustand, tempo: zg.steht ? 0 : 0.6 / L, start: zg.steht ? start : (i * 0.21) % 1, faehrt: !zg.steht, wagen: 3 });
      zug.scale.set(0.7, 0.7, 0.7); add(G, zug, `dossier.${zg.abl}`);
      { const q = Z.wo(`dossier.${zg.abl}`); if (q) add(G, lab(zeile("Vorgang", esc(zg.text.split(":")[0])), q.x, 1.0, q.z - 0.3, { k: `dossier.${zg.abl}`, lod: 5, cls: zg.zustand === "ok" ? "klein" : zg.zustand === "zb" ? "warn" : "rot" }), null); }
    });

    // --- Eskalationstreppe (Ost) ---
    add(G, lab(zeile("Eskalation", "J+1 → J+5 Werktage nach der Frist"), 99.5, 4.7, 46.5, { k: "esk", lod: 2, cls: "t" }), null);
    const hoeh = [0.5, 1.0, 1.6, 2.6];
    ESK.forEach((e, i) => {
      const x = 96.9 + i * 1.75, g = new (T().Group)();
      const stufe = box(1.55, hoeh[i], 2.4, i === 3 ? "chefin" : "#46525F", { leucht: 0.1 }); stufe.position.set(x, hoeh[i] / 2, 46.5); g.add(stufe);
      const glocke = new (T().Mesh)(new (T().ConeGeometry)(0.2, 0.32, 10, 1, true), Z.mat(Z.farbe("zw-gold"), { leucht: Z.farbe("zw-gold"), leuchtStaerke: 0.9, metall: 0.6 })); glocke.material.side = T().DoubleSide; glocke.position.set(x, hoeh[i] + 0.3, 46.5); g.add(glocke);
      if (e.schloss) { const w = kanten(1.5, 0.7, 0.05, "z-eng"); w.position.set(x, hoeh[i] + 0.4, 47.75); g.add(w); g.add(schloss(x + 0.5, hoeh[i] + 0.25, 47.8, 0.7)); }
      add(G, g, `esk.${e.n}`);
      add(G, lab(zeile(`${e.tag}`, e.t), x, hoeh[i] + 0.95, 45.6, { k: `esk.${e.n}`, lod: 4, cls: i === 3 ? "warn" : "klein" }), null);
    });

    // --- Blockaden-Turm : 5 Ebenen × 4 Gründe ---
    add(G, lab(zeile("Blockaden", "5 Ebenen · 4 Gründe"), 100, 6.0, 52.5, { k: "blk", lod: 2, cls: "t" }), null);
    EBENEN.forEach((e, i) => {
      const s = box(5.2 - i * 0.35, 0.68, 2.0 - i * 0.12, i === 4 ? "zw-gold" : "#3A4554", { leucht: i === 4 ? 0.2 : 0.06 }); s.position.set(100, 0.36 + i * 0.85, 52.5); add(G, s, `blk.${e[0]}`);
      add(G, lab(e[1], 103.3 - i * 0.18, 0.4 + i * 0.85, 52.5, { k: `blk.${e[0]}`, lod: 5, cls: "klein" }), null);
      GRUENDE.forEach((gr, k) => { const l = Z.kugel(98.25 + k * 1.15 - 0 + i * 0.0, 0.4 + i * 0.85, 53.55 - i * 0.06, 0.12, `z-${gr[2]}`, { leuchtStaerke: 1.1 }); add(G, l, `blk.grund.${gr[0]}`); });
    });
    GRUENDE.forEach((gr, k) => add(G, lab(gr[1], 98.25 + k * 1.15, -0.15, 54.25, { k: `blk.grund.${gr[0]}`, lod: 5, cls: gr[2] === "zb" ? "warn" : "rot" }), null));

    // --- Die 8 Ereignisse (Konzept Kap. 13) über dem Netz ---
    N.ev.forEach((e, i) => {
      const x = 13 + i * 10.6, g = new (T().Group)();
      const k = Z.kugel(x, 8.6, 57.4, 0.34, e.alarm ? "z-eng" : "z-blau", { leuchtStaerke: 1.4 }); g.add(k);
      const ring = new (T().Mesh)(new (T().TorusGeometry)(0.55, 0.035, 6, 28), Z.mat(Z.farbe("z-blau"), { leucht: Z.farbe("z-blau"), deckkraft: 0.6 })); ring.position.set(x, 8.6, 57.4); g.add(ring);
      Z.tick((dt, t) => { const s = 1 + 0.15 * Math.sin(t * 2 + i); ring.scale.set(s, s, s); });
      const faden = new (T().Line)(new (T().BufferGeometry)().setFromPoints([new (T().Vector3)(x, 8.25, 57.4), new (T().Vector3)(x, 6.2, 57.4)]), Z.linienMat(Z.farbe("z-blau"), { gestrichelt: true, deckkraft: 0.5 })); faden.computeLineDistances(); g.add(faden);
      add(G, g, `ev.${e.id}`);
      add(G, lab(zeile(`${i + 1} · ${umbruch(e.t, 18)}`, e.an.length === 1 ? "1 Profil" : `${e.an.length} Profile zugleich`), x + 0.6, 9.85, 57.4, { k: `ev.${e.id}`, lod: 3, cls: e.alarm ? "rot" : "blau" }), null);
    });

    // --- Abhängigkeiten (nur in der Ansicht „Abhängigkeiten“) ---
    const abh = new (T().Group)();
    // Linien-Gruppe → Glied / Bedingung (Vorschlag, gestrichelt)
    [...N.gruppe.entries()].forEach(([g, ids]) => {
      const zs = ids.map((a) => N.spurZ.get(a)).filter((v) => v != null); if (!zs.length) return; const zm = zs.reduce((s, v) => s + v, 0) / zs.length;
      (GRUPPE_ZIEL[g] || { ids: [] }).ids.forEach((zid) => { const p = Z.wo(zid); if (!p) return; abh.add(Z.bogen(new (T().Vector3)(6.5, 0.3, zm), p.clone().setY((p.y || 0) + 0.8), { farbe: farbeGruppe(A, g), gestrichelt: true, hoehe: 7, deckkraft: 0.7 })); });
    });
    // Signal (Regel) → Ablauf, den es startet
    N.abl.forEach((a) => a.regel.forEach((typ) => { const s = Z.wo(`sig.${typ}`); if (!s) return; const x1 = N.fnX.get(a.a.schritte[0].f); abh.add(bogen3(s.clone().setY(2), new (T().Vector3)(x1, 0.3, N.spurZ.get(a.id)), "z-ok", 1.4, 0.75)); }));
    // Ende eines Ablaufs → nächster Ablauf (F-Drähte)
    N.abl.forEach((a) => a.folge.forEach((b) => { const B = N.abl.get(b); const xa = N.fnX.get(a.a.schritte[a.a.schritte.length - 1].f), xb = N.fnX.get(B.a.schritte[0].f); abh.add(bogen3(new (T().Vector3)(xa, 0.3, N.spurZ.get(a.id)), new (T().Vector3)(xb, 0.3, N.spurZ.get(b)), "zw-gold", 2.2, 0.6)); }));
    Z.ebene(abh, "abh"); Z.kennung(abh, "netz.abh"); G.add(abh);
  }

  // ======================================================================
  //  2) BEREICHE, MODULE, VERHALTEN, SCHALTER
  // ======================================================================
  function bereicheBauen(A, G) {
    const plan = bereichePlan();
    add(G, lab("Bereiche<br>72 Module", -4.6, 0.4, 63.4, { k: "ber.1", lod: 1, cls: "gross" }), null);
    plan.forEach((b, bi) => {
      const farbe = BER_FARBE[b.name] || "z-nm";
      const boden = Z.boden(b.x0 - 0.3, 57.95, b.w + 0.6, 6.1, "#1A222C"); add(G, boden, b.id);
      const kante = linie([[b.x0 - 0.3, 57.95], [b.x0 + b.w + 0.3, 57.95], [b.x0 + b.w + 0.3, 64.05], [b.x0 - 0.3, 64.05], [b.x0 - 0.3, 57.95]].map((p) => new (T().Vector3)(p[0], 0.04, p[1])), farbe, 0.75);
      add(G, kante, b.id);
      add(G, lab(zeile(umbruch(b.name, 16), `${b.mods.length} ${b.mods.length === 1 ? "Modul" : "Module"}${katZeile(A, BER_DOM[b.name])}`), b.x0 + b.w / 2, 0.15, 64.75, { k: b.id, lod: 2, cls: "t" }), null);
      // Kap. 6 : jede Modul-Lampe (eine InstancedMesh je Bereich) — gold = Satz „gemacht“, orange = „geplant“, grau = Lohn, blau = Zwilling-Ansicht
      { const im = new (T().InstancedMesh)(new (T().SphereGeometry)(0.16, 10, 8), Z.mat("#FFFFFF", { leucht: "#9A8A60", leuchtStaerke: 1.0 }), b.mods.length); const m4 = new (T().Matrix4)();
        b.mods.forEach((p, k) => { const m = N.mod.get(p.view); const h = 0.75 + m.verh.length * 0.32; m4.makeTranslation(p.x + p.w * 0.32, h + 0.32, p.z); im.setMatrixAt(k, m4); im.setColorAt(k, Z.farbe(lampe(m))); });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        Z.tick((dt, t) => { im.material.emissiveIntensity = 0.75 + 0.45 * Math.abs(Math.sin(t * 1.3 + bi)); }); add(G, im, b.id); }
      b.mods.forEach((p, k) => {
        const m = N.mod.get(p.view); const lohn = m.schutz === "lohn"; const id = m.id;
        const nVerh = m.verh.length; const h = 0.75 + nVerh * 0.32;
        const g = new (T().Group)();
        const haus = haus2(p.x, p.z, p.w, 1.5, h, farbe, { grau: lohn });
        g.add(haus);
        // Zwilling-Band am Fuß : gold = Satz „fait“ ; gestrichelt = „geplant“ ; kein Band = Zwilling-Ansichten
        if (!m.ohneBand) {
          if (satzStand(m) === "fait") { const band = box(p.w * 1.02, 0.14, 0.06, "zw-gold", { leucht: 0.9 }); band.position.set(p.x, 0.22, p.z + 0.78); g.add(band); }
          else { const band = kanten(p.w * 1.02, 0.14, 0.06, "zw-gold"); band.position.set(p.x, 0.22, p.z + 0.78); g.add(band); }
        }
        if (lohn) g.add(schloss(p.x, h + 0.35, p.z, 0.75));
        add(G, g, id, { lohn });
        // Verhalten als Fenster (Front)
        m.verh.forEach((vid, i) => {
          const v = N.verh.get(vid); const y = 0.62 + i * 0.32, w = Math.min(0.9, p.w * 0.62);
          let f;
          if (v.c === false) { f = kanten(w, 0.2, 0.04, "zw-gold"); }
          else { f = box(w, 0.2, 0.04, v.c === true ? "#FFD27A" : "#FFD27A", { leucht: v.c === true ? 1.1 : 0.5, deckkraft: v.c === true ? 1 : 0.85 }); }
          f.position.set(p.x, y, p.z + 0.77); add(G, f, v.id, { lohn });
          if (v.s) { const sch = new (T().Group)(); const b1 = box(0.2, 0.1, 0.06, "#2A3340"); sch.add(b1); const b2 = box(0.1, 0.1, 0.07, "z-ok", { leucht: 0.8 }); b2.position.x = 0.05; sch.add(b2); sch.position.set(p.x + w / 2 + 0.18, y, p.z + 0.8); add(G, sch, v.id); }
        });
        // Name vor dem Haus
        const gleich = b.mods.filter((q) => N.mod.get(q.view).modul === m.modul).length > 1;
        add(G, lab(esc(m.modul.split(" · ")[0]) + (gleich ? `<br><span style="opacity:.7;font-size:.85em">${esc(m.view)}</span>` : ""), p.x, 0.12, p.z + 1.15, { k: id, lod: 5, cls: lohn ? "lohn" : "klein" }), null);
      });
    });
    // Der 73. Platz des Konzepts (gestrichelt)
    const ex = plan.extra; if (ex) { const g = new (T().Group)(); const k = kanten(ex.w, 1.6, 1.5, "z-nm"); k.position.set(ex.x, 0.8, 59.15); g.add(k); add(G, g, "mod.konzept"); add(G, lab("73. Modul · im Konzept, noch nicht im Code", ex.x, 2.3, 59.15, { k: "mod.konzept", lod: 4, cls: "grau" }), null); }

    // --- 1019 Schalter als Lichter (958 mit Fiche, 61 ohne Fiche, 2 ohne Rückweg) ---
    const sc = A.schalter(); const reihen = 4, n = sc.gesamt, proReihe = Math.ceil(n / reihen), dx = 99.4 / proReihe;
    const teile = [["schalter.fiche", sc.mitFiche - sc.ohneRueckweg, "z-ok"], ["schalter.ohneFiche", sc.ohneFiche, "z-zb"], ["schalter.ohneRueckweg", sc.ohneRueckweg, "z-eng"]];
    let k = 0;
    teile.forEach(([id, anzahl, farbe]) => {
      if (anzahl <= 0) return; const im = new (T().InstancedMesh)(new (T().BoxGeometry)(0.2, 0.12, 0.2), Z.mat(Z.farbe(farbe), { leucht: Z.farbe(farbe), leuchtStaerke: 1.3 }), anzahl); const m4 = new (T().Matrix4)();
      for (let i = 0; i < anzahl; i += 1, k += 1) { const col = Math.floor(k / reihen), row = k % reihen; m4.makeTranslation(0.3 + col * dx, 0.08, 65.0 + row * 0.38); im.setMatrixAt(i, m4); }
      im.instanceMatrix.needsUpdate = true; add(G, im, id);
    });
    add(G, lab(zeile(`${A.zahl(sc.gesamt)} Schalter <span style="opacity:.7">(Konzept: ${A.zaehler().schalter.konzept})</span>`, `${A.zahl(sc.mitFiche)} mit Fiche · ${sc.ohneFiche} ohne Fiche · ${sc.ohneRueckweg} ohne Rückweg`), 50, 1.3, 66.9, { k: "schalter.fiche", lod: 3, cls: "pill" }), null);
  }

  // ======================================================================
  //  3) BOULEVARD DER PHASEN
  // ======================================================================
  function boulevardBauen(A, G) {
    const bg = new (T().Group)();
    const strasse = [[-6, -6, 106, -6], [106, -6, 106, 70], [106, 70, -6, 70], [-6, 70, -6, -6]];
    strasse.forEach(([x0, z0, x1, z1]) => {
      const len = Math.hypot(x1 - x0, z1 - z0) + 1.4; const s = box(Math.abs(x1 - x0) > 0 ? len : 1.4, 0.06, Math.abs(z1 - z0) > 0 ? len : 1.4, "#1D2530", { rau: 1 }); s.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); bg.add(s);
      [-0.72, 0.72].forEach((o) => { const dx = Math.abs(z1 - z0) > 0 ? o : 0, dz = Math.abs(x1 - x0) > 0 ? o : 0; const l = linie([new (T().Vector3)(x0 + dx, 0.08, z0 + dz), new (T().Vector3)(x1 + dx, 0.08, z1 + dz)], "zw-gold", 0.55); bg.add(l); });
    });
    // Laternen (instanziert)
    const orte = []; strasse.forEach(([x0, z0, x1, z1]) => { const len = Math.hypot(x1 - x0, z1 - z0); for (let d = 4; d < len; d += 8) { const t = d / len; orte.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); } });
    const mastIm = new (T().InstancedMesh)(new (T().CylinderGeometry)(0.04, 0.05, 1.6, 5), Z.mat("#7D8794"), orte.length);
    const lampIm = new (T().InstancedMesh)(new (T().SphereGeometry)(0.13, 8, 6), Z.mat("#FFF1D0", { leucht: "#FFE3A3", leuchtStaerke: 1.6 }), orte.length);
    const m4 = new (T().Matrix4)(); orte.forEach(([x, z], i) => { const ox = x < 0 ? -1.0 : x > 100 ? 1.0 : 0, oz = z < 0 ? -1.0 : z > 66 ? 1.0 : 0; m4.makeTranslation(x + ox, 0.8, z + oz); mastIm.setMatrixAt(i, m4); m4.makeTranslation(x + ox, 1.65, z + oz); lampIm.setMatrixAt(i, m4); });
    bg.add(mastIm, lampIm); add(G, bg, "boulevard");
    add(G, lab("Boulevard der Phasen ↑", -13, 0.3, 35.8, { k: "boulevard", lod: 2, cls: "gross" }), null);

    // Phasen-Bornen
    PHASEN.forEach((p, i) => {
      const [x, z] = bOrt(p.ort), id = `phase.${p.id}`;
      const farbe = p.stand === "an" ? "zw-gold" : p.stand === "teil" ? "z-zb" : "z-nm";
      const g = new (T().Group)();
      if (p.stand === "nein") { const k = kanten(0.7, 1.8, 0.7, "z-nm"); k.position.set(x, 0.9, z); g.add(k); }
      else { const s = new (T().Mesh)(new (T().CylinderGeometry)(0.32, 0.42, 1.8, 10), Z.mat(Z.farbe(farbe).clone().multiplyScalar(0.7), { metall: 0.4, leucht: Z.farbe(farbe).clone().multiplyScalar(0.25) })); s.position.set(x, 0.9, z); g.add(s);
        g.add(Z.kugel(x, 1.95, z, 0.2, farbe, { leuchtStaerke: p.stand === "an" ? 1.6 : 1.0 })); }
      add(G, g, id);
      const ly = p.ort[0] === "r" ? 2.6 : p.ort[0] === "l" ? 1.2 : p.ort[0] === "h" ? 0.4 : (i % 2 ? 4.4 : 2.5);
      const lx = p.ort[0] === "l" ? x - 7 : p.ort[0] === "r" ? x + 3.8 : x, lz = p.ort[0] === "h" ? z - 2.6 : z;
      add(G, lab(zeile(`${esc(p.d)} ${p.ort[0] === "l" ? umbruch(p.t, 34) : "<br>" + umbruch(p.t, 18)}`, p.stand === "an" ? "gebaut" : p.stand === "teil" ? "teilweise" : "nicht programmiert"), lx, ly, lz, { k: id, lod: p.ort[0] === "h" ? 3 : 2, cls: p.stand === "nein" ? "grau" : p.stand === "teil" ? "warn" : "t" }), null);
    });
    // 8 Umsetzungsschritte (rechte Seite)
    const schritte = (A.stadt() && A.stadt().konzept.schritte) || [];
    schritte.forEach((s) => {
      const z = 2 + s.nr * 7, id = `schritt.${s.nr}`, farbe = s.status === "an" ? "z-ok" : s.status === "teil" ? "z-zb" : "z-nm";
      const g = new (T().Group)();
      if (s.status === "nein") { const k = kanten(0.6, 1.1, 0.6, "z-nm"); k.position.set(106, 0.55, z); g.add(k); }
      else { const b = box(0.6, 1.1, 0.6, farbe, { leucht: 0.35 }); b.position.set(106, 0.55, z); g.add(b); }
      add(G, g, id);
      add(G, lab(zeile(`Schritt ${s.nr}`, umbruch(s.t, 22)), 109.2, 1.4, z, { k: id, lod: 3, cls: s.status === "nein" ? "grau" : s.status === "teil" ? "warn" : "ok" }), null);
    });
    // Audits A und B : Punkte voll / halb / gestrichelt
    [["audit.a", 100.7, [25, 130, 48]], ["audit.b", 103.0, [57, 87, 31]]].forEach(([id, x0, teile]) => {
      const gesamt = teile.reduce((a, b) => a + b, 0), sp = 6; let k = 0;
      const arten = [["zw-gold", 1, 1.4], ["z-zb", 0.55, 0.5], ["z-nm", 0.35, 0.1]];
      teile.forEach((n, ti) => {
        const [farbe, deck, leucht] = arten[ti]; const im = new (T().InstancedMesh)(new (T().SphereGeometry)(0.11, 6, 5), Z.mat(Z.farbe(farbe), { leucht: Z.farbe(farbe), leuchtStaerke: leucht, deckkraft: deck }), n); const m = new (T().Matrix4)();
        for (let i = 0; i < n; i += 1, k += 1) { m.makeTranslation(x0 + (k % sp) * 0.3, 0.15, 57.2 + Math.floor(k / sp) * 0.3); im.setMatrixAt(i, m); }
        im.instanceMatrix.needsUpdate = true; add(G, im, id);
      });
      add(G, lab(zeile(id === "audit.a" ? "Audit A" : "Audit B", `${teile.join(" / ")} · ${gesamt}`), x0 + 0.8, 1.1, 56.6, { k: id, lod: 4, cls: "klein" }), null);
    });
    // 15 Korrekturen (vorne)
    for (let n = 1; n <= 15; n += 1) {
      const kr = A.korrektur(n), x = 57 - (n - 1) * 3, id = `korr.${n}`;
      const farbe = kr.fertig ? "z-ok" : kr.stand === "offen" ? "z-eng" : "z-zb";
      const g = new (T().Group)();
      if (kr.stand === "offen") { const k = kanten(0.5, 0.9, 0.5, "z-eng"); k.position.set(x, 0.45, 70); g.add(k); }
      else { const c = new (T().Mesh)(new (T().ConeGeometry)(0.32, 0.9, 8), Z.mat(Z.farbe(farbe), { leucht: Z.farbe(farbe).clone().multiplyScalar(0.5) })); c.position.set(x, 0.45, 70); g.add(c); }
      add(G, g, id);
      add(G, lab(`K${n}`, x, 1.35, 70.9, { k: id, lod: 4, cls: kr.fertig ? "ok" : kr.stand === "offen" ? "rot" : "warn" }), null);
    }
    // Schutz an den Toren (Ecken)
    const schutz = (A.stadt() && A.stadt().konzept.schutz) || [];
    [[-6, -6], [106, -6], [106, 70], [-6, 70]].forEach(([x, z], i) => {
      if (!schutz[i]) return; const g = new (T().Group)(); const id = `schutz.${i + 1}`;
      [-0.95, 0.95].forEach((o) => { const p = box(0.28, 3.0, 0.28, "#6E7A88", { metall: 0.5 }); p.position.set(x + o, 1.5, z + o * (i % 2 ? -1 : 1)); g.add(p); });
      const balken = box(2.9, 0.3, 0.3, "#8C97A5", { metall: 0.5 }); balken.position.set(x, 3.05, z); balken.rotation.y = i % 2 ? Math.PI / 4 : -Math.PI / 4; g.add(balken);
      g.add(schloss(x, 3.55, z, 1.1));
      add(G, g, id);
      const nord = z < 30;
      add(G, lab(zeile(`Schutz ${i + 1}`, umbruch(schutz[i], 22)), x + (x < 50 ? -4 : 4), nord ? 0.3 : 6.4, z + (nord ? -3.5 : 2), { k: id, lod: nord ? 4 : 3, cls: "pill" }), null);
    });
  }

  // ======================================================================
  //  V9 · Kap. 6 — DAS VIERTEL TERRAIN (Mitarbeiter-App) : Personen gezählt, nie genannt
  // ======================================================================
  function terrainBauen(A, G) {
    const { x0, w, z0, d } = TER;
    add(G, Z.boden(x0, z0, w, d, "#18211D"), "ter");
    add(G, linie([[x0, z0], [x0 + w, z0], [x0 + w, z0 + d], [x0, z0 + d], [x0, z0]].map((p) => new (T().Vector3)(p[0], 0.05, p[1])), "zw-gold", 0.6), "ter");
    add(G, lab("Terrain · Mitarbeiter-App", x0 + w / 2, 0.3, z0 + d + 1.2, { k: "ter", lod: 1, cls: "gross" }), null);
    add(G, lab(`7 Module · Personen gezählt, nie genannt${katZeile(A, "terrain")}`, x0 + w / 2, 0.2, z0 + d + 2.6, { k: "ter", lod: 3, cls: "t" }), null);
    // 7 Modulhäuser mit Lampe (gold = programmiert)
    const lamp = new (T().InstancedMesh)(new (T().SphereGeometry)(0.2, 10, 8), Z.mat(Z.farbe("zw-gold"), { leucht: Z.farbe("zw-gold"), leuchtStaerke: 1.3 }), TERRAIN.length); const m4 = new (T().Matrix4)();
    TERRAIN.forEach((m, i) => {
      const x = terX(i); add(G, haus2(x, TER.zHaus, 4.6, 1.3, 1.1, "verwaltung"), m.id);
      m4.makeTranslation(x + 1.7, 1.55, TER.zHaus); lamp.setMatrixAt(i, m4);
      add(G, lab(umbruch(m.t, 13), x, 0.2, TER.zHaus + 1.05, { k: m.id, lod: 3, cls: "klein" }), null);
    });
    lamp.instanceMatrix.needsUpdate = true; Z.tick((dt, t) => { lamp.material.emissiveIntensity = 0.9 + 0.5 * Math.abs(Math.sin(t * 1.1)); }); add(G, lamp, "ter");
    // Personen : ein Punkt je Person mit Schicht am Mo 14.12. (Übungswelt W11), grün = bestätigt, orange = noch nicht
    const P = []; let bx = x0 + 3.2;
    TER_WELT.forEach((b) => { for (let i = 0; i < b.n; i += 1) P.push({ bs: b.bs, x: bx + (i % 5) * 0.75, z: z0 + 1.6 + Math.floor(i / 5) * 0.75, offen: i >= b.n - b.offen }); bx += 12.5; });
    const pim = new (T().InstancedMesh)(new (T().SphereGeometry)(0.17, 8, 6), Z.mat("#FFFFFF", { leucht: "#3A3A3A", leuchtStaerke: 1 }), P.length);
    P.forEach((p, i) => { m4.makeTranslation(p.x, 0.25, p.z); pim.setMatrixAt(i, m4); pim.setColorAt(i, Z.farbe(p.offen ? "z-zb" : "z-ok")); });
    pim.instanceMatrix.needsUpdate = true; if (pim.instanceColor) pim.instanceColor.needsUpdate = true; pim.frustumCulled = false; add(G, pim, "ter.punkte");
    TER_WELT.forEach((b, i) => add(G, lab(zeile(`Baustelle ${b.bs} (erfunden)`, `${b.n} Personen${b.offen ? ` · ${b.offen} nicht bestätigt` : ""}`), x0 + 4.7 + i * 12.5, 0.2, z0 + 0.6, { k: "ter.punkte", lod: 4, cls: b.offen ? "warn" : "klein" }), null));
    // Fahrgemeinschaften (Beispiel : je 3 Punkte) als feine Linien ; „Kann nicht mitfahren“ : ein Punkt wechselt die Gruppe, ein Licht steigt zum Turm
    const fg = []; for (let i = 0; i + 2 < P.length; i += 3) { if (P[i].bs !== P[i + 2].bs) continue; fg.push(P[i].x, 0.27, P[i].z, P[i + 1].x, 0.27, P[i + 1].z, P[i + 1].x, 0.27, P[i + 1].z, P[i + 2].x, 0.27, P[i + 2].z); }
    { const geo = new (T().BufferGeometry)(); geo.setAttribute("position", new (T().Float32BufferAttribute)(fg, 3)); const l = new (T().LineSegments)(geo, linMat("fahrgemeinschaft", 0.8)); add(G, l, "ter.fg"); }
    const wer = P.findIndex((p) => p.bs === "B") + 4; const von = P[wer], nach = P[wer - 4 + 7] || P[wer];
    const zw = Z.wo("zw.tuerme"); const turm = zw ? zw.clone().setY((zw.y || 0) + 14) : new (T().Vector3)(50, 14, 7);
    const licht = Z.kugel(von.x, 0.6, von.z, 0.2, "z-blau", { leuchtStaerke: 2.4 }); licht.frustumCulled = false; add(G, licht, "ter.licht");
    const a = new (T().Vector3)(von.x, 0.4, von.z), q = new (T().Vector3)();
    const setz = (t) => { const u = (t % 12) / 12;
      if (u < 0.35) { q.copy(a).lerp(turm, u / 0.35); q.y += Math.sin((u / 0.35) * Math.PI) * 8; licht.position.copy(q); licht.visible = true; } else licht.visible = false;
      const v = u < 0.4 ? 0 : u < 0.6 ? (u - 0.4) / 0.2 : u < 0.9 ? 1 : 1 - (u - 0.9) / 0.1;
      m4.makeTranslation(von.x + (nach.x + 0.4 - von.x) * v, 0.25 + Math.sin(v * Math.PI) * 0.8, von.z + (nach.z + 0.4 - von.z) * v); pim.setMatrixAt(wer, m4); pim.instanceMatrix.needsUpdate = true; };
    setz(1); Z.tick((dt, t) => setz(t));
    add(G, lab(zeile("„Kann nicht mitfahren“", "Licht steigt · Gruppe neu"), von.x + 1.5, 3.4, von.z + 1.2, { k: "ter.fg", lod: 3, cls: "blau" }), null);
  }

  // ======================================================================
  //  V9 · Kap. 9 — die bewachte Brücke nach Lexoffice (nie automatisch)
  // ======================================================================
  function lexBauen(A, G) {
    const f = Z.wo("mod.fuel"); const x = f ? f.x : 25, za = 64.3, zb = 75.2;
    const g = new (T().Group)();
    const pts = []; [-0.35, 0.35].forEach((o) => pts.push(new (T().Vector3)(x + o, 0.3, za), new (T().Vector3)(x + o, 0.3, zb)));
    const rails = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(pts), Z.linienMat(Z.farbe("z-nm"), { gestrichelt: true, deckkraft: 0.9, strich: 0.35, luecke: 0.25 })); rails.computeLineDistances(); g.add(rails);
    [-0.6, 0.6].forEach((o) => { const p = box(0.18, 1.3, 0.18, "#6E7A88", { metall: 0.5 }); p.position.set(x + o, 0.65, 68.1); g.add(p); });
    g.add(schloss(x, 1.55, 68.1, 1.0, "#FF8A80"));
    const pad = kanten(2.4, 0.9, 1.6, "z-nm"); pad.position.set(x, 0.45, zb + 0.9); g.add(pad);
    add(G, g, "lex.bruecke");
    add(G, lab(zeile("Lexoffice", "nie automatisch · nur nach Freigabe"), x, 1.6, zb + 1.6, { k: "lex.bruecke", lod: 3, cls: "grau" }), null);
  }

  // ======================================================================
  //  V9 · Kap. 13 — jedes Ereignis trifft seine Gebäude ; die 10 Ketten bewegen, der Rest gestrichelt
  // ======================================================================
  function evZiele(e) {
    const ketten = EV_KETTEN[e.id] || []; const tr = new Set(ketten.flatMap((k) => KETTE_TR[k] || []));
    const an = [...e.an, ...(EV_EXTRA[e.id] || [])];
    const ablProf = new Set((EV_ABL[e.id] || []).flatMap((a) => (N.abl.get(a) ? N.abl.get(a).a.schritte.map((s) => N.fn.get(s.f) && N.fn.get(s.f).abteilung) : [])));
    return an.map((p) => ({ p, kette: tr.has(p), alarm: !!(e.alarm && p === "chefin"), netz: ablProf.has(p), lohn: p === "lohn" }));
  }
  function evOrt(i) { return new (T().Vector3)(13 + i * 10.6, 8.6, 57.4); }
  function arcPunkte(a, b, h, out) { const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + h; const k = new (T().QuadraticBezierCurve3)(a, mid, b); const p = k.getPoints(18); for (let i = 1; i < p.length; i += 1) out.push(p[i - 1], p[i]); }
  function ereignisBahnen(A, G) {
    const sim = [];
    const ziel = Z.wo("uw.kopie");
    N.ev.forEach((e, i) => {
      const a = evOrt(i); const voll = [], strich = [], rot = [];
      evZiele(e).forEach((z) => { const p = Z.wo(`prof.${z.p}`); if (!p) return; const b = p.clone().setY((p.y || 0) + 2.2); arcPunkte(a, b, 3, z.alarm ? rot : z.kette ? voll : strich); });
      if (voll.length) add(G, new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(voll), linMat("z-blau", 0.55)), `ev.${e.id}`);
      if (rot.length) add(G, new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(rot), linMat("z-eng", 0.85)), `ev.${e.id}`);
      if (strich.length) { const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(strich), Z.linienMat(Z.farbe("z-nm"), { gestrichelt: true, deckkraft: 0.45, strich: 0.5, luecke: 0.4 })); l.computeLineDistances(); add(G, l, `ev.${e.id}`); }
      if (ziel) sim.push(a.clone().setY(8.2), ziel.clone().setY(2.5));
    });
    if (sim.length) { const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(sim), Z.linienMat(Z.farbe("zw-gold"), { gestrichelt: true, deckkraft: 0.28, strich: 0.6, luecke: 0.6 })); l.computeLineDistances(); add(G, l, "sim.ereignisse"); }
  }

  // ======================================================================
  //  V9 · Kap. 17 — Weg der 8 Schritte, Basis, Grenzen
  // ======================================================================
  function umsetzungBauen(A, G) {
    const schritte = (A.stadt() && A.stadt().konzept.schritte) || [];
    const voll = [], strich = []; let vor = new (T().Vector3)(106, 0.12, -6);
    schritte.forEach((s) => { const p = new (T().Vector3)(106, 0.12, 2 + s.nr * 7); (s.status === "an" ? voll : strich).push(vor.clone().setX(105.2), p.clone().setX(105.2)); vor = p; });
    if (voll.length) add(G, new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(voll), linMat("z-ok", 0.95)), "schritt.weg");
    if (strich.length) { const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(strich), Z.linienMat(Z.farbe("z-zb"), { gestrichelt: true, deckkraft: 0.9, strich: 0.45, luecke: 0.35 })); l.computeLineDistances(); add(G, l, "schritt.weg"); }
    add(G, lab(zeile("Weg der Umsetzung", "voll = gemacht · gestrichelt = offen"), 109.5, 0.3, 4.5, { k: "schritt.weg", lod: 3, cls: "t" }), null);
    BASIS.forEach((b) => { const x = 74 + (b.n - 1) * 5; const s = box(1.3, 0.5, 0.9, "zw-gold", { leucht: 0.35, metall: 0.5 }); s.position.set(x, 0.25, -6); add(G, s, `basis.${b.n}`);
      add(G, lab(umbruch(b.t, 14), x, 0.7, -7.6, { k: `basis.${b.n}`, lod: 4, cls: "klein" }), null); });
    add(G, lab(zeile("Basis, die schon steht", "Kap. 17"), 86.5, 1.6, -9.6, { k: "basis.1", lod: 3, cls: "t" }), null);
    GRENZEN.forEach((g) => { const x = 30 + (g.n - 1) * 6; const k = kanten(1.6, 1.2, 1.0, "z-nm"); k.position.set(x, 0.6, -9.2); add(G, k, `grenze.${g.n}`);
      add(G, lab(umbruch(g.t, 16), x, 1.5, -9.2, { k: `grenze.${g.n}`, lod: 4, cls: "grau" }), null); });
    add(G, lab(zeile("Grenzen", "noch zu bauen"), 42, 3.1, -9.2, { k: "grenze.1", lod: 3, cls: "grau" }), null);
  }

  // ======================================================================
  //  Netz-Zentrale (West) : Motor 15 Min., Pult, Rechenwerk, Lernen, Schirme
  // ======================================================================
  function zentraleBauen(A, G) {
    add(G, Z.boden(-28.4, 42.8, 12.2, 14.2, "#141B24"), "netz.schirme");
    add(G, lab("Netz-Zentrale", -22.3, 0.3, 58.4, { k: "netz.motor", lod: 2, cls: "gross" }), null);
    // Motor : Uhr mit Zeiger + Lichtpuls quer durch das Netz
    { const g = new (T().Group)(); const [x, z] = ZORT["netz.motor"];
      const ring = new (T().Mesh)(new (T().TorusGeometry)(1.0, 0.09, 8, 32), Z.mat(Z.farbe("zw-gold"), { leucht: Z.farbe("zw-gold"), leuchtStaerke: 1.2, metall: 0.5 })); ring.position.set(x, 1.4, z); g.add(ring);
      const zeiger = box(0.08, 0.85, 0.06, "zw-gold", { leucht: 1 }); zeiger.geometry.translate(0, 0.42, 0); zeiger.position.set(x, 1.4, z + 0.02); g.add(zeiger);
      const puls = new (T().Mesh)(new (T().BoxGeometry)(0.35, 0.06, 14), Z.mat(Z.farbe("zw-gold"), { leucht: Z.farbe("zw-gold"), leuchtStaerke: 2, deckkraft: 0.55 })); puls.position.set(-8, 0.25, 50); puls.frustumCulled = false; g.add(puls);
      Z.tick((dt, t) => { zeiger.rotation.z = -t * 0.6; const u = (t % 20) / 20; puls.visible = u < 0.4; puls.position.x = -8 + (u / 0.4) * 112; });
      add(G, g, "netz.motor"); }
    { const [x, z] = ZORT["netz.pult"]; const g = new (T().Group)(); const p = box(2.6, 0.9, 1.4, "#3A4554"); p.position.set(x, 0.45, z); g.add(p);
      [0, 1, 2, 3].forEach((n) => { const h = box(0.1, 0.55, 0.1, n === 0 ? "z-nm" : "zw-gold", { leucht: 0.5 }); h.position.set(x - 0.9 + n * 0.6, 1.15, z); h.rotation.z = 0.6 - n * 0.4; g.add(h); });
      g.add(schloss(x + 1.05, 1.15, z + 0.5, 0.6)); add(G, g, "netz.pult"); }
    { const [x, z] = ZORT["netz.rechnen"]; const r = box(2.2, 1.4, 1.4, "teamleiter", { leucht: 0.25 }); r.position.set(x, 0.7, z); add(G, r, "netz.rechnen"); }
    { const [x, z] = ZORT["netz.lernen"]; const r = box(2.4, 1.6, 0.8, "#6B5B3E", { leucht: 0.12 }); r.position.set(x, 0.8, z); add(G, r, "netz.lernen"); }
    { const [x, z] = ZORT["netz.schirme"]; const n = 17; const im = new (T().InstancedMesh)(new (T().BoxGeometry)(0.5, 0.36, 0.05), Z.mat("#BDEBFF", { leucht: "#5FA8D8", leuchtStaerke: 1.1 }), n); const m4 = new (T().Matrix4)();
      for (let i = 0; i < n; i += 1) { m4.makeTranslation(x - 1.65 + (i % 6) * 0.62, 0.45 + Math.floor(i / 6) * 0.46, z); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; add(G, im, "netz.schirme"); }
    Object.entries(ZENTRALE).forEach(([id, d]) => { const [x, z] = ZORT[id]; add(G, lab(esc(d.t), x, id === "netz.motor" ? 2.7 : 2.0, z + 0.9, { k: id, lod: 3, cls: "t" }), null); });
  }

  // ======================================================================
  //  V9 · Bezug, Info (Kapitel, Ebene, programmiert, öffnen), Warum, Verlauf, Und wenn, Innen
  // ======================================================================
  function bezug2(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (id === "ter") return uniq([...TERRAIN.map((m) => m.id), "kat.dom.terrain", "ter.punkte", "prof.mitarbeiter", "prof.sakra", "bs.A", "bs.B", "bs.C"]);
    if (id === "ter.punkte") return uniq(["ter", "bs.A", "bs.B", "bs.C", "g2", "g3", "prof.mitarbeiter"]);
    if (id === "ter.licht" || id === "ter.fg") return uniq(["ter.fg", "ter.licht", "ter.punkte", "zw.tuerme", "mod.fahrgemeinschaft", "verh.fahrgemeinschaft_plan", "prof.fahrgemeinschaft", "bed.fahrt", "abl.fahrgemeinschaft_ausfall", "prof.mitarbeiter"]);
    if (p === "ter") { const m = TERRAIN.find((x) => x.id === id); if (m) return uniq(["ter", "prof.mitarbeiter", m.id === "ter.unfall" && "ev.unfall", m.id === "ter.unfall" && "prof.chefin", m.id === "ter.einreichen" && "ev.krank", m.id === "ter.nachweise" && "ev.ablauf", m.id === "ter.nachweise" && "bed.person_regel", m.id === "ter.aushang" && "bed.einweisung", m.id === "ter.tank" && "mod.fuel", m.id === "ter.fg" && "ter.licht"]); }
    if (id === "lex.bruecke") return uniq(["mod.fuel", "verh.kraftstoff_plan", "prof.kraftstoff", "bed.kraftstoff", "schutz.1"]);
    if (id === "sim.ereignisse") return uniq(["uw.kopie", ...N.ev.map((e) => `ev.${e.id}`), "anschl.4"]);
    if (id === "schritt.weg") return uniq([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `schritt.${n}`).concat(["phase.k1213"]));
    if (p === "basis") { const b = BASIS.find((x) => x.n === +rest); if (b) return uniq([...b.bez, "phase.k1213"]); }
    if (p === "grenze") return uniq(["phase.spaeter", ...[1, 2, 3, 4, 5].map((n) => `grenze.${n}`), "faehig.optimieren"]);
    if (ZENTRALE[id]) return uniq({ "netz.motor": ["esk", "blk", "sig.licht", ...N.start.map((s) => s.id), ...ZUEGE.map((z) => `dossier.${z.abl}`)], "netz.pult": ["schutz.1", "schutz.2", "abl.monatsabschluss_lohn", "netz.abh", "sicht.regler"], "netz.rechnen": ["netz", "netz.fahrplan", "uw.6", "blk"], "netz.lernen": ["esk", "rk.lernen", "netz.pult"], "netz.schirme": ["netz", "blk", "esk", "netz.abh"] }[id]);
    if (p === "ev") { const e = N.ev.find((x) => x.id === rest); if (e) return uniq([...bezug(id, A), ...(EV_KETTEN[e.id] || []).map((k) => `kette.${k}`), ...(EV_EXTRA[e.id] || []).map((x) => `prof.${x}`), "sim.ereignisse", EV_SIM[e.id].a[0], EV_SIM[e.id].b && EV_SIM[e.id].b[0]]); }
    if (p === "ber") { const b = N.ber.find((x) => x.id === id); if (b) return uniq([...bezug(id, A), BER_DOM[b.name] && `kat.dom.${BER_DOM[b.name]}`, b.name === "Geld" && "lex.bruecke"]); }
    if (id === "mod.fuel") return uniq([...bezug(id, A), "lex.bruecke", "ter.tank"]);
    if (id === "mod.fahrgemeinschaft") return uniq([...bezug(id, A), "ter.fg"]);
    if (p === "schritt") return uniq([...bezug(id, A), "schritt.weg"]);
    if (id === "prof.mitarbeiter") return uniq([...bezug(id, A), "ter", "ter.punkte", ...TERRAIN.map((m) => m.id)]);
    if (id === "uw.kopie") return ["sim.ereignisse"];
    return bezug(id, A);
  }
  const INV_TXT = (id) => [...new Set(`${INV_ID[id] || ""} ${INV_PRE[id.split(".")[0]] || ""}`.split(" ").filter(Boolean))].join(" ");
  const META = { fn: [[10], "ablaeufe"], abl: [[4, 10, 13], "ablaeufe"], dossier: [[4, 13], "ablaeufe"], sig: [[2, 13], "signale"], start: [[13, 14], "signale"], weiche: [[10], "verteilung"], auf: [[10], "verteilung"], esk: [[4], "fristen"], blk: [[15], "ablaeufe"],
    ev: [[13, 2], "signale"], ber: [[6, 9], "module"], mod: [[6, 9], "module"], verh: [[6, 5], "module"], schalter: [[17], "umsetzung"], phase: [[17], "umsetzung"], schritt: [[17], "umsetzung"], korr: [[17], "umsetzung"], schutz: [[17], "umsetzung"], audit: [[17], "umsetzung"],
    boulevard: [[17], "umsetzung"], basis: [[17], "umsetzung"], grenze: [[17], "umsetzung"], ter: [[6, 11], "module"], lex: [[9], "module"], sim: [[13, 7], "signale"], netz: [[7, 10], "ablaeufe"] };
  function programmiert(id, A, i) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (id === "mod.konzept" || p === "grenze" || id === "sim.ereignisse") return false;
    if (p === "verh") { const v = N.verh.get(rest); return !v || v.c !== false; }
    if (p === "phase") { const q = PHASEN.find((x) => x.id === rest); return !q || q.stand !== "nein"; }
    if (p === "schritt" && rest !== "weg") { const s = ((A.stadt() && A.stadt().konzept.schritte) || []).find((x) => x.nr === +rest); return !s || s.status !== "nein"; }
    return true;
  }
  function infoV9(id, A) {
    let i = info(id, A) || infoNeu(id, A); if (!i) return null;
    const p = id.split(".")[0]; const m = ZENTRALE[id] ? [ZENTRALE[id].kap, ZENTRALE[id].ebene] : id === "sim.ereignisse" ? [[13, 7], "signale"] : META[p];
    const prog = i.programmiert ?? programmiert(id, A, i);
    const out = { ...i }; if (m) { out.kapitel = out.kapitel || m[0]; out.ebene = out.ebene || m[1]; } out.programmiert = prog;
    if (!out.oeffnen && prog && !out.lohn) { const r = A.motor && A.motor(id); if (r && r.route) out.oeffnen = { label: r.schirm || r.route, route: r.route }; }
    const inv = INV_TXT(id); let fak = out.fakten ? [...out.fakten] : [];
    if (p === "weiche") { const f = N.fn.get(id.slice(7)); if (f && f.draehte.length) fak.push(["Drähte (Inventar)", f.draehte.map((d) => `${d} ${DRAHT_I[d] || ""}`.trim()).join(" · ")]); }
    if (p === "abl") { const a = N.abl.get(id.slice(4)); if (a && a.draehteRein.length) fak.push(["Drähte hinein (Inventar)", a.draehteRein.map((d) => `${d} ${DRAHT_I[d] || ""}`.trim()).join(" · ")]); }
    if (p === "mod") { const mm = N.mod.get(id.slice(4)); if (mm && mm.schutz === "lohn") fak.push(["Lohn", "E-0663 · nur der Fortschritt, kein Betrag"]); if (mm && mm.simulator) fak.push(["Simulator", `${mm.simulator} (E-0664)`]); if (mm) fak.push(["Lampe", { "zw-gold": "gold: Satz gemacht", "z-zb": "orange: Satz geplant", "z-nm": "grau: Lohn", "z-blau": "blau: Ansicht des Zwillings" }[lampe(mm)]]); }
    if (p === "ber" || id === "ter") { const b = N.ber.find((x) => x.id === id); const dom = id === "ter" ? "terrain" : b && BER_DOM[b.name]; const k = A.katalog && A.katalog(); const d = KAT_DA[dom];
      if (dom && k && p === "ber") fak.push(["Katalog (Kap. 9)", `${DOM_NAME[dom]}: ${A.zahl(k.nachDomaene[dom])} Zeilen · ${d.entscheidung} Entscheidungen · ${d.aktion} Aktionen · ${d.meldung} Meldungen${dom === "zentral" ? " (Zuordnung zu „Leitung“: Vorschlag)" : ""}`]);
      if (!dom && p === "ber") fak.push(["Katalog (Kap. 9)", "kein eigener Bereich im Katalog (Ansichten des Zwillings)"]);
      const r = dom && A.motor && A.motor(`kat.dom.${dom}`); if (r && r.route && !out.oeffnen) out.oeffnen = { label: `${r.schirm} · ${DOM_NAME[dom]}`, route: r.route }; }
    if (p === "ev") { const e = N.ev.find((x) => x.id === id.slice(3)); if (e) { const zl = evZiele(e), nm = (z) => A.profile()[z.p] || (z.p === "sakra" ? "Sakra vor Ort" : z.p);
      fak.push(["Kette bewegt", zl.filter((z) => z.kette || z.alarm).map((z) => nm(z) + (z.alarm ? " (Alarm)" : "")).join(", ") || "keine bestehende Kette"]);
      const g = zl.filter((z) => !z.kette && !z.alarm); if (g.length) fak.push(["Gestrichelt", g.map((z) => nm(z) + (z.netz ? " (nur über Netz-Ablauf)" : "")).join(", ") + " — noch nicht programmiert"]);
      fak.push(["Vorsteuerung", EV_VOR[e.id] ? "programmiert: Vorschlag 30 Tage vorher (smart.vorschau_kette)" : "noch nicht programmiert"]);
      const sm = EV_SIM[e.id]; fak.push(["Und wenn?", `${sm.a[1]}${sm.b ? " · " + sm.b[1] : ""} → übernehmen: ${sm.ueb[0]}`]); fak.push(["Szenario", EV_INV[e.id].join(" · ")]); } }
    if (inv) fak.push(["Inventar", inv]);
    if (!prog) { fak.push(["Stand", "noch nicht programmiert"]); delete out.oeffnen; }
    out.fakten = fak; return out;
  }
  function infoNeu(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    const kat = A.katalog ? A.katalog() : null;
    if (id === "ter") { const d = KAT_DA.terrain || {}; return { name: "Viertel Terrain (Mitarbeiter-App)", art: "Viertel (Kap. 6)", gruppe: "Terrain", zustand: "ok", zustandText: "7 Module, alle hinter Schlüsseln programmiert",
      satz: "Das Viertel der Mitarbeiter-App, für sich. Jede Person ist ein Punkt: gezählt, nie genannt. Sie sieht ihre eigene Kette; was sie meldet, geht ins Büro.", fakten: [["Katalog (Domäne terrain)", `${kat ? A.zahl(kat.nachDomaene.terrain) : "nicht gelesen"} Zeilen · ${d.entscheidung} Entscheidungen · ${d.aktion} Aktionen · ${d.meldung} Meldungen`], ["Module", TERRAIN.map((m) => m.t).join(" · ")], ["Profile vor Ort", "Mitarbeiter, Sakra vor Ort (prof.mitarbeiter, prof.sakra — Schicht kette)"]], datei: "docs/ZWILLING-1213/KATALOG-1213.json", funktion: "Domäne terrain (Feld d)", schluessel: "ma:zwilling_einfach_1213", kapitel: [6, 9, 11] }; }
    if (id === "ter.punkte") return { name: "Personen mit Schicht am Montag", art: "Punkte (gezählt, nie genannt)", gruppe: "Terrain", zustand: "zb", zustandText: TER_WELT.map((b) => `${b.bs}: ${b.n}${b.offen ? ` (${b.offen} offen)` : ""}`).join(" · "),
      satz: "Ein Punkt je Person mit Schicht am Mo 14.12. in der Übungswelt (erfunden): grün = Schicht bestätigt, orange = noch nicht bestätigt. Niemand wird genannt.", fakten: [["Quelle", "Übungswelt W11 (scripts/planspiel-1215/zahlen.mjs: Kästen A, B, C)"], ["Klick auf eine Person", "ihre eigene Kette: Schicht, Fahrt, Unterkunft, Material, Unterlagen (Mitarbeiter-App › Heute)"]], datei: "src/modules/maHeute/maKette.js", funktion: "maKette — Wahrheit: nicht gelesen = „noch nicht bekannt“", kapitel: [6] };
    if (id === "ter.licht") return { name: "„Kann nicht mitfahren“ — das Licht steigt", art: "Signal aus dem Terrain", gruppe: "Terrain", zustand: "ok", zustandText: "programmiert", satz: "Ein Punkt sagt in der App „Kann nicht mitfahren“: ein Licht steigt zum Zwilling, die Fahrgemeinschaft wird neu gerechnet, die übrigen Mitfahrer bekommen Bescheid.", fakten: [["Geste", "fgAbsagen (Grund Pflicht)"], ["Weiter", "mitfahrtAbsagen → meldeTeilnehmer ; VERHALTEN.fahrgemeinschaft_plan"]], datei: "src/modules/fahrgemeinschaft/repository.js", funktion: "mitfahrtAbsagen", kapitel: [6, 13], ebene: "signale" };
    if (p === "ter") { const m = TERRAIN.find((x) => x.id === id); if (m) { const nm = kat && kat.nachModul ? m.kat.filter((k) => kat.nachModul[k] != null).map((k) => `${k} ${kat.nachModul[k]}`).join(" · ") : "";
      return { name: `Terrain · ${m.t}`, art: "Modul der Mitarbeiter-App", gruppe: "Terrain", zustand: "ok", zustandText: "Lampe gold: programmiert (hinter Schlüssel)", satz: `Was der Zwilling hier tut: ${m.satz}`, schluessel: m.schl,
        fakten: [["Schirm", m.schirm], nm && ["Katalog-Zeilen (Feld m)", nm], ["Datei", m.datei]].filter(Boolean), datei: m.datei, funktion: m.funktion, oeffnen: m.route ? { label: m.schirm, route: m.route } : undefined, kapitel: [6] }; } }
    if (id === "lex.bruecke") return { name: "Brücke nach Lexoffice", art: "bewachte Brücke (Kap. 9)", gruppe: "Geld", zustand: "zb", zustandText: "nur nach Freigabe · nie automatisch",
      satz: "Der einzige Weg der App nach außen: geprüfte Tankbelege gehen erst nach „An Lexoffice freigeben“ hinüber, zugeschnitten. Auf keiner Stufe automatisch. Was die App nicht tut (Mahnungen, externe Buchhaltung, Bestellungen), erscheint nirgends.",
      fakten: [["Wache", "lexoffice_nie_automatisch = true (migr. 20261214160200)"], ["Freigabe", "LexofficeStatus.jsx · belegZuschnitt.js"], ["Gestrichelt", "außen, nicht Teil des Zwillings"]], datei: "src/modules/kraftstoff/geldAutopilot1214.js", funktion: "geldAutopilot · lexoffice_nie_automatisch", schluessel: "kraftstoff:lexoffice_status_1201", oeffnen: { label: "Kraftstoff › Lexoffice", route: "/fuel" }, kapitel: [9, 17] };
    if (id === "sim.ereignisse") { const a4 = (((A.stadt() && A.stadt().konzept.anschluesse) || []).find((x) => x.nr === 4) || {}).status; return { name: "Ein Simulator für alle Ereignisse", art: "gemeinsamer Simulator (Anschluss 4)", gruppe: "Und wenn?", zustand: "nm", zustandText: `Anschluss 4: ${a4 === "an" ? "gemacht" : "teilweise"} — ein Simulator für alles: noch nicht programmiert`,
      satz: "Die gestrichelten Fäden führen jedes Ereignis zum einen gemeinsamen Simulator des Konzepts. Heute rechnet jeder Simulator noch für sich; „Und wenn?“ öffnet den bestehenden.", fakten: [["Heute", "7 Simulatoren (uw.1 … uw.7)"]] }; }
    if (id === "schritt.weg") { const s = (A.stadt() && A.stadt().konzept.schritte) || []; return { name: "Weg der 8 Umsetzungsschritte", art: "Weg um die Stadt (Kap. 17)", gruppe: "Umsetzungsschritte", zustand: "zb", zustandText: s.map((x) => `${x.nr}: ${x.status === "an" ? "gemacht" : x.status === "teil" ? "teilweise" : "offen"}`).join(" · "), satz: "Die 8 Schritte des Konzepts als Weg: voll, wo der Schritt gemacht ist, gestrichelt, wo er noch offen oder nur teilweise da ist.", fakten: [["Quelle", "stadt.json#konzept.schritte"]] }; }
    if (p === "basis") { const b = BASIS.find((x) => x.n === +rest); if (b) return { name: `Basis: ${b.t}`, art: "bestehende Basis (Kap. 17)", gruppe: "Umsetzung", zustand: "ok", zustandText: "steht schon", satz: b.s, fakten: [["Quelle", b.datei]], datei: b.datei }; }
    if (p === "grenze") { const g = GRENZEN.find((x) => x.n === +rest); if (g) return { name: `Grenze: ${g.t}`, art: "Grenze des Konzepts (Kap. 17)", gruppe: "Umsetzung", zustand: "nm", zustandText: "noch nicht programmiert", satz: g.s, fakten: [["Konzept", "Kap. 17 · Limites"]] }; }
    if (ZENTRALE[id]) { const d = ZENTRALE[id]; return { name: d.t, art: d.art, gruppe: "Netz-Zentrale", zustand: "ok", zustandText: "programmiert", satz: d.satz, fakten: d.fakten, datei: d.datei, funktion: d.funktion, schluessel: d.schl, register: ABL_REG }; }
    return null;
  }
  // ---------- Warum? (Effekt → Ursache → Wurzel) ----------
  function warum(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (p === "dossier") { const z = ZUEGE.find((q) => q.abl === rest); if (!z) return null; const a = N.abl.get(rest);
      return uniq([id, z.grund && `blk.grund.${z.grund}`, z.stand === "ueberfaellig" && "esk.1", `fn.${a.a.schritte[z.nr - 1].f}`, `abl.${rest}`, ...a.starter, ...a.regel.map((s) => `sig.${s}`), ...a.vor.map((x) => `abl.${x}`)]); }
    if (p === "abl" && N.abl.has(rest)) { const a = N.abl.get(rest); return uniq([id, ...a.starter, ...a.regel.map((s) => `sig.${s}`), ...a.vor.map((x) => `abl.${x}`)]); }
    if (p === "sig" && N.sig.has(rest)) { const s = N.sig.get(rest); return uniq([id, s.funktion_id && `fn.${s.funktion_id}`, ...A.bedingungen().filter((b) => b.regeln.includes(rest)).map((b) => `bed.${b.key}`)]); }
    if (p === "ev" && N.ev.some((x) => x.id === rest)) return uniq([id, "rk.stoerung"]);
    if (id === "ter.fg" || id === "ter.licht") return ["ter.fg", "ter.licht", "ter.punkte", "prof.mitarbeiter"];
    if (p === "mod") { const m = N.mod.get(rest); if (m) return uniq([id, ...m.verh.filter((v) => !verhDa(VH.V[v])).map((v) => `verh.${v}`), m.ber]); }
    if (p === "schritt" && SCHRITT_BEZUG[+rest]) return uniq([id, ...(SCHRITT_BEZUG[+rest] || []), "phase.k1213"]);
    if (p === "korr" && KORR_BEZUG[+rest]) return uniq([id, ...(KORR_BEZUG[+rest] || [])]);
    if (p === "fn" && N.fn.has(rest)) return uniq([id, N.fn.get(rest).abteilung && `prof.${N.fn.get(rest).abteilung}`]);
    return MEIN.has(p) && infoV9(id, A) ? [id] : null;
  }
  const MEIN = new Set(["fn", "abl", "sig", "start", "weiche", "auf", "dossier", "esk", "blk", "ev", "ber", "mod", "verh", "schalter", "phase", "schritt", "korr", "schutz", "audit", "boulevard", "basis", "grenze", "ter", "lex", "netz", "sim"]);
  // ---------- Verlauf (Faden des Objekts) ----------
  function verlauf(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (p === "dossier" || p === "abl") { const a = N.abl.get(rest); if (!a) return null; const z = ZUEGE.find((q) => q.abl === rest);
      return a.a.schritte.map((s, i) => ({ t: `Schritt ${i + 1}`, text: `${FN_NAME[s.f]} · Frist ${s.frist} WT${TITEL[rest] && TITEL[rest][1][i] ? ` · ${TITEL[rest][1][i]}` : ""}${z ? (i + 1 < z.nr ? " — erledigt" : i + 1 === z.nr ? ` — jetzt: ${z.text}` : " — folgt") : ""}`, ids: [`fn.${s.f}`, `abl.${rest}`] })); }
    if (p === "ev") { const e = N.ev.find((x) => x.id === rest); if (!e) return null; const zl = evZiele(e);
      return [{ t: "sofort", text: e.herkunft || `${e.t}: gemeldet.`, ids: [id, "rk.stoerung"] },
        { t: "zugleich", text: `An ${zl.map((z) => (A.profile()[z.p] || z.p) + (z.alarm ? " (Alarm)" : z.kette ? " (Kette)" : z.netz ? " (nur Netz-Ablauf)" : " (noch nicht programmiert)")).join(", ")}.`, ids: zl.map((z) => `prof.${z.p}`) },
        { t: "Kette", text: (EV_KETTEN[rest] || []).length ? `Bestehende Kette: ${(EV_KETTEN[rest] || []).join(", ")}.` : "Keine bestehende Kette: gestrichelt.", ids: (EV_KETTEN[rest] || []).map((k) => `kette.${k}`) },
        { t: "Netz", text: `Abläufe: ${(EV_ABL[rest] || []).map(kurzAbl).join(", ") || "—"}.`, ids: (EV_ABL[rest] || []).map((x) => `abl.${x}`) }]; }
    if (id === "ter.fg" || id === "ter.licht") return [
      { t: "Beispiel · Mo 05:40", text: "Eine Person tippt „Kann nicht mitfahren“ und nennt den Grund (Pflicht).", ids: ["ter.punkte", "ter.fg"] },
      { t: "sofort", text: "Die Absage geht ins Büro: die übrigen Mitfahrer werden benachrichtigt (meldeTeilnehmer).", ids: ["ter.licht", "prof.fahrgemeinschaft"] },
      { t: "nächste Lesung", text: "Der Zwilling der Fahrgemeinschaft rechnet die Gruppe neu (14 Tage, bester Kompromiss der Kilometer).", ids: ["mod.fahrgemeinschaft", "verh.fahrgemeinschaft_plan"] },
      { t: "danach", text: "Die Person sieht ihre neue Gruppe statt „Die Einsatzleitung organisiert neu“.", ids: ["ter.fg"] }];
    if (p === "sig" && N.sig.has(rest)) return [{ t: "neu", text: "Das Signal entsteht an seinem Objekt (id <typ>:<objekt>).", ids: [id] }, { t: "in Arbeit", text: "Es steigt zum Zwilling und geht an die Profile, die der Katalog benennt (geschützte Regeln nur an die Profile mit dem Ziel-Schirm). Ein Fakt klingelt einmal je Person; ohne neue Meldung wird er nach 24 Std. nicht mehr gezeigt.", ids: [id, "zw.tuerme"] }, { t: "erledigt / verworfen", text: "Mit Motiv geschlossen.", ids: [id] }];
    if (p === "schritt" && rest !== "weg") return [{ t: "13.12.", text: "Konzept: 8 Schritte.", ids: ["phase.k1213"] }, { t: "13.12.", text: "Audits A und B messen den Stand.", ids: ["audit.a", "audit.b"] }, { t: "15.12.", text: "15 Korrekturen.", ids: ["phase.k1215"] }];
    return null;
  }
  // ---------- Und wenn? ----------
  function undWenn(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (p === "ev") { const e = N.ev.find((x) => x.id === rest); const s = EV_SIM[rest]; if (!e || !s) return null;
      return { text: `Und wenn „${e.t}“ eintritt? Zwei Geister nebeneinander: ${s.a[1]}${s.b ? ` und ${s.b[1]}` : " (ein zweiter Simulator fehlt: gestrichelt)"}. „Übernehmen“ öffnet das Schirm, das ausführt: ${s.ueb[0]}. Der gemeinsame Simulator der App rechnet beides auf einer Kopie des Plans.`,
        ids: [id, ...evZiele(e).map((z) => `prof.${z.p}`), ...(EV_ABL[rest] || []).map((x) => `abl.${x}`)], simulator: s.a[0], geister: [{ titel: s.a[1], simulator: s.a[0] }, s.b ? { titel: s.b[1], simulator: s.b[0] } : { titel: "zweiter Simulator", simulator: null, gestrichelt: true }],
        uebernehmen: { label: s.ueb[0], route: s.ueb[1] }, gemeinsam: { id: "sim.ereignisse", programmiert: true } }; }
    if (p === "dossier" || p === "abl" || p === "fn") { const ab = p === "fn" ? null : N.abl.get(rest); return { text: p === "fn" ? `Und wenn die Funktion ${FN_NAME[rest]} ausfällt? Das Netz zeigt, welche Abläufe stehen bleiben und wer über die Vertretung übernimmt.` : `Und wenn eine Funktion dieses Ablaufs ausfällt? Das Netz zeigt die blockierende Etappe und alles dahinter.`, ids: p === "fn" ? ablVon(rest) : ab ? ab.a.schritte.map((s) => `fn.${s.f}`) : [], simulator: "uw.6" }; }
    if (id === "ter.fg" || id === "ter.licht") return { text: "Und wenn noch jemand absagt? Die Szenarien A–D der Fahrgemeinschaft spielen es durch; übernommen wird nur nach Ja.", ids: ["ter.fg", "mod.fahrgemeinschaft"], simulator: "uw.4", uebernehmen: { label: "Fahrgemeinschaft", route: "/fahrgemeinschaft" } };
    if (p === "mod") { const m = N.mod.get(rest); if (m && m.simulator) return { text: `${m.simulator}.`, ids: [id], simulator: /Netz/.test(m.simulator) ? "uw.6" : "uw.1" }; }
    return null;
  }
  // ---------- Innen (erster Klick : das Innenleben, in `gruppe` gebaut) ----------
  function innen(id, gruppe, A) {
    if (!gruppe) return false;
    const [p, ...r] = id.split("."); const rest = r.join(".");
    const L = (html, x, y, z, o) => { gruppe.add(lab(html, x, y, z, o)); };
    if (p === "dossier") { const z = ZUEGE.find((q) => q.abl === rest); if (!z) return false; const a = N.abl.get(rest), zz = N.spurZ.get(rest);
      a.a.schritte.forEach((s, i) => { const x = N.fnX.get(s.f) + (i % 2 ? 0.25 : -0.25), nr = i + 1;
        if (nr < z.nr) { const k = box(0.32, 0.32, 0.32, "z-ok", { leucht: 0.6 }); k.position.set(x, 0.55, zz); gruppe.add(k); }
        else if (nr === z.nr) { const uhr = new (T().Mesh)(new (T().TorusGeometry)(0.55, 0.06, 8, 28), Z.mat(Z.farbe(`z-${z.zustand}`), { leucht: Z.farbe(`z-${z.zustand}`), leuchtStaerke: 1.6 })); uhr.position.set(x, 1.0, zz); gruppe.add(uhr); gruppe.add(figur(x + 0.8, 0.1, zz, "zw-gold", { kopf: true }));
          L(zeile(`Schritt ${nr} · ${esc(FN_NAME[s.f])}`, `Frist ${s.frist} WT · Träger des Tages: nicht gelesen · ${esc(z.text)}`), x, 2.2, zz, { k: id, lod: 2, cls: z.zustand === "ok" ? "t" : z.zustand === "zb" ? "warn" : "rot" }); }
        else { const k = kanten(0.32, 0.32, 0.32, "z-nm"); k.position.set(x, 0.55, zz); gruppe.add(k); }
        if (nr !== z.nr) L(`${nr}`, x, 0.95, zz, { k: `fn.${s.f}`, lod: 4, cls: nr < z.nr ? "ok" : "grau" }); });
      const st = [...a.starter, ...a.regel.map((s) => `sig.${s}`)].map((x) => Z.wo(x)).filter(Boolean); const x0 = N.fnX.get(a.a.schritte[0].f);
      st.forEach((q) => gruppe.add(bogen3(q.clone().setY(q.y + 0.2), new (T().Vector3)(x0, 0.4, zz), "z-ok", 1.2, 0.95)));
      a.folge.forEach((b) => { const B = N.abl.get(b); gruppe.add(bogen3(new (T().Vector3)(N.fnX.get(a.a.schritte[a.a.schritte.length - 1].f), 0.4, zz), new (T().Vector3)(N.fnX.get(B.a.schritte[0].f), 0.4, N.spurZ.get(b)), "zw-gold", 1.8, 0.95)); });
      return true; }
    if (p === "ber" || id === "ter") {
      const liste = id === "ter" ? TERRAIN.map((m, i) => ({ x: terX(i), z: TER.zHaus, h: 1.1, farbe: "zw-gold", t: m.t, satz: m.satz, k: m.id, n: "programmiert" })) : (() => { const b = bereichePlan().find((x) => x.id === id); if (!b) return []; return b.mods.map((q) => { const m = N.mod.get(q.view); const c = m.verh.filter((v) => verhDa(VH.V[v])).length; return { x: q.x, z: q.z, h: 0.75 + m.verh.length * 0.32, farbe: lampe(m), t: m.modul.split(" · ")[0], satz: m.satz || "Ansicht des Zwillings selbst", k: m.id, n: m.schutz === "lohn" ? "Lohn: nur der Fortschritt" : m.verh.length ? `${c} von ${m.verh.length} Verhalten programmiert` : "kein Verhalten registriert" }; }); })();
      liste.forEach((m, i) => { const ring = new (T().Mesh)(new (T().TorusGeometry)(0.34, 0.05, 6, 20), Z.mat(Z.farbe(m.farbe), { leucht: Z.farbe(m.farbe), leuchtStaerke: 2 })); ring.rotation.x = Math.PI / 2; ring.position.set(m.x, m.h + 0.35, m.z); gruppe.add(ring);
        });
      // die Sätze als Tafel über dem Viertel : eine Zeile je Modul, zwei Spalten ab 8 Modulen (nichts überlappt)
      const xs = liste.map((m) => m.x), xm = (Math.min(...xs) + Math.max(...xs)) / 2, zm = liste.reduce((a, m) => a + m.z, 0) / Math.max(1, liste.length), zwei = liste.length > 7, proSp = zwei ? Math.ceil(liste.length / 2) : liste.length;
      liste.forEach((m, i) => { const sp = zwei ? Math.floor(i / proSp) : 0, row = zwei ? i % proSp : i;
        L(`<b><span style="color:${istHex(m.farbe)}">●</span> ${esc(m.t)}</b> <span style="font-size:.74em;opacity:.8">(${esc(m.n)})</span><br><span style="font-weight:500;font-size:.8em">${umbruch(m.satz, 52)}</span>`, xm + (zwei ? (sp ? 1 : -1) * 11 : 0), 4 + (proSp - row) * 3.0, zm - 2.5, { k: m.k, lod: 4, cls: "t pill" }); });
      return true; }
    if (p === "ev") { const i = N.ev.findIndex((x) => x.id === rest); if (i < 0) return false; const e = N.ev[i], a = evOrt(i);
      evZiele(e).forEach((z) => { const q = Z.wo(`prof.${z.p}`); if (!q) return; const b = q.clone().setY((q.y || 0) + 2.2);
        if (z.kette || z.alarm) { const pts = []; arcPunkte(a, b, 3, pts); gruppe.add(new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(pts), linMat(z.alarm ? "z-eng" : "z-blau", 1))); } else { const pts = []; arcPunkte(a, b, 3, pts); const l = new (T().LineSegments)(new (T().BufferGeometry)().setFromPoints(pts), Z.linienMat(Z.farbe("z-nm"), { gestrichelt: true, deckkraft: 0.95 })); l.computeLineDistances(); gruppe.add(l); }
        L(`${esc(A.profile()[z.p] || z.p)}<br><span style="font-size:.8em">${z.alarm ? "Alarm direkt" : z.kette ? "Kette bewegt sich" : z.netz ? "nur über Netz-Ablauf" : "noch nicht programmiert"}</span>`, b.x, b.y + 1.0, b.z, { k: `prof.${z.p}`, lod: 3, cls: z.lohn ? "lohn" : z.alarm ? "rot" : z.kette ? "blau" : "grau" }); });
      // Vorsteuerung : blau gestrichelt zum Regler (nur „Nachweis läuft ab“ ist heute programmiert)
      const rk = Z.wo("rk.vorsteuerung") || Z.wo("zw.tuerme"); if (rk) { const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints([a, rk.clone().setY((rk.y || 0) + 3)]), EV_VOR[rest] ? linMat("z-blau", 1) : Z.linienMat(Z.farbe("z-blau"), { gestrichelt: true, deckkraft: 0.9 })); if (!EV_VOR[rest]) l.computeLineDistances(); gruppe.add(l);
        L(EV_VOR[rest] ? "Vorsteuerung: Vorschlag 30 Tage vorher (programmiert)" : "Vorsteuerung: noch nicht programmiert", (a.x + rk.x) / 2, (a.y + rk.y) / 2 + 2, (a.z + rk.z) / 2, { k: "rk.vorsteuerung", lod: 3, cls: EV_VOR[rest] ? "blau" : "grau" }); }
      // Und wenn? : zwei Geister nebeneinander, „übernehmen“, der gemeinsame Simulator gestrichelt
      const s = EV_SIM[rest]; [s.a, s.b].forEach((g, k) => { const pos = a.clone().add(new (T().Vector3)(-1.4 + k * 2.8, 2.6, 0));
        if (g) { const m = Z.kugel(pos.x, pos.y, pos.z, 0.6, "z-blau", { deckkraft: 0.3, leuchtStaerke: 0.6 }); gruppe.add(m); } else { const kk = kanten(1.0, 1.0, 1.0, "z-nm"); kk.position.copy(pos); gruppe.add(kk); }
        L(`Geist ${k ? "B" : "A"}<br><span style="font-size:.8em">${esc(g ? g[1] : "zweiter Simulator: noch nicht programmiert")}</span>`, pos.x, pos.y + 1.0, pos.z, { k: g ? g[0] : "sim.ereignisse", lod: 3, cls: g ? "blau" : "grau" }); });
      L(`übernehmen → ${esc(s.ueb[0])}`, a.x, a.y + 5.0, a.z, { k: id, lod: 2, cls: "pill" });
      const uw = Z.wo("uw.kopie"); if (uw) { const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints([a.clone().setY(a.y + 2.6), uw.clone().setY(3)]), Z.linienMat(Z.farbe("zw-gold"), { gestrichelt: true, deckkraft: 0.9 })); l.computeLineDistances(); gruppe.add(l); }
      return true; }
    if (p === "sig" && N.sig.has(rest)) { const q = Z.wo(id); const zw = Z.wo("zw.tuerme"); if (!q || !zw) return false; { const top = zw.clone().setY((zw.y || 0) + 14); gruppe.add(linie([q.clone(), top], "z-blau", 1)); [0.25, 0.5, 0.75].forEach((u) => { const k = q.clone().lerp(top, u); gruppe.add(Z.kugel(k.x, k.y, k.z, 0.16, "z-blau", { leuchtStaerke: 2 })); }); }
      [...N.abl.values()].filter((a) => a.regel.includes(rest)).forEach((a) => { const x1 = N.fnX.get(a.a.schritte[0].f); gruppe.add(bogen3(q.clone(), new (T().Vector3)(x1, 0.4, N.spurZ.get(a.id)), "z-ok", 1.4, 1)); L(`startet ${esc(kurzAbl(a.id))}`, x1, 1.2, N.spurZ.get(a.id), { k: `abl.${a.id}`, lod: 3, cls: "ok" }); });
      return true; }
    return false;
  }

  // ======================================================================
  //  SZENARIEN
  // ======================================================================
  let SZ = false;
  function szenarien(A) {
    if (SZ) return; SZ = true;
    const ev = N.ev; if (ev.length) {
      Z.szenario({ id: "netz.ereignisse", titel: "Die 8 Ereignisse", schritte: ev.map((e, i) => {
        const abl = (EV_ABL[e.id] || []).map((a) => `abl.${a}`), kt = EV_KETTE[e.kette] ? [`kette.${EV_KETTE[e.kette]}`] : [];
        const fns = [...new Set((EV_ABL[e.id] || []).flatMap((a) => (N.abl.get(a) ? N.abl.get(a).a.schritte.map((s) => `fn.${s.f}`) : [])))];
        const licht = [`ev.${e.id}`, ...e.an.map((p) => `prof.${p}`), ...e.bed.map((b) => `bed.${b}`), ...e.glieder.map((g) => `g${g}`), ...kt, ...abl, ...fns];
        const eff = [{ art: "blitz", nach: `ev.${e.id}` }, ...e.an.map((p) => ({ art: "karte", von: `ev.${e.id}`, nach: `prof.${p}` })), ...abl.slice(0, 2).map((a) => ({ art: "signal", von: a }))];
        if (e.alarm) eff.push({ art: "karte", von: `ev.${e.id}`, nach: "prof.chefin" });
        const an = e.an.map((p) => (A.profile()[p] || p)).join(", ");
        const zl = evZiele(e), kz = zl.filter((z) => z.kette || z.alarm).map((z) => A.profile()[z.p] || z.p), gz = zl.filter((z) => !z.kette && !z.alarm).map((z) => A.profile()[z.p] || z.p);
        (EV_KETTEN[e.id] || []).forEach((k) => licht.push(`kette.${k}`)); (EV_EXTRA[e.id] || []).forEach((x) => licht.push(`prof.${x}`));
        return { t: `${i + 1} · ${e.t}`, text: `${EV_INV[e.id] ? EV_INV[e.id][0] + " · " + EV_INV[e.id][1] + ". " : ""}${kz.length ? `Die bestehende Kette bewegt: ${kz.join(", ")}. ` : "Keine bestehende Kette. "}${gz.length ? `Gestrichelt (noch nicht programmiert): ${gz.join(", ")}. ` : ""}${e.t}${e.alarm ? " — Alarm direkt an die Geschäftsführung" : ""}: zugleich an ${an}${e.bed.length ? `; Bedingungen ${e.bed.join(", ")}` : ""}; Glied ${e.glieder.join(", ")}${abl.length ? `; startet ${(EV_ABL[e.id] || []).map(kurzAbl).join(", ")}` : ""}${e.kette ? ` (Kette ${e.kette})` : ""}.`, licht, effekte: eff };
      }) });
    }
    const K = ["arbeitsunfall", "abwesenheit_ersatz", "nichtkonformitaet", "unterkunft", "fahrgemeinschaft_ausfall", "unterweisung_schulung", "prozess_verbesserung", "eingangsrechnung", "ust_bwa"];
    const a = (id) => `abl.${id}`, f = (id) => `fn.${id}`;
    Z.szenario({ id: "netz.unfall", titel: "Kaskade Arbeitsunfall im Netz (schlimmster Fall)", schritte: [
      { t: "Di 01.12.", text: "S-010 · Kaskade Arbeitsunfall im Netz (Prod-Probe 28.11, schlimmster Fall). Ein Arbeitsunfall wird gemeldet (Glocke, Draht S07). Der Ablauf „Arbeitsunfall“ startet; die Geschäftsführung bekommt den Alarm direkt.", licht: [a("arbeitsunfall"), "start.1", f("einsatzleitung"), "prof.chefin", "ev.unfall", "g4"], effekte: [{ art: "blitz", nach: f("einsatzleitung") }, { art: "karte", von: f("einsatzleitung"), nach: "prof.chefin" }] },
      { t: "Schritt 2", text: "Sicherung prüft den Unfallort (Frist 1 Werktag). Der Motor gibt an den Träger des Tages weiter.", licht: [a("arbeitsunfall"), f("sicherung"), "dossier.arbeitsunfall"], effekte: [{ art: "signal", von: f("sicherung") }] },
      { t: "Schritt 3", text: "Verwaltung: Unfallanzeige an die BG — nicht umkehrbar (Schloss). Ohne Verwaltung stoppt hier alles; nichts dahinter startet.", licht: [a("arbeitsunfall"), f("verwaltung"), "blk.grund.wartet_mensch", "blk.ablauf", "dossier.arbeitsunfall"], effekte: [{ art: "blitz", nach: f("verwaltung") }] },
      { t: "Schritt 4–5", text: "QM bewertet als Nichtkonformität (Unter-Ablauf U05); Personal & Lohn vermerkt die Ausfallzeit — grau, ohne Link.", licht: [a("arbeitsunfall"), f("qm"), f("personal_lohn"), a("nichtkonformitaet")], effekte: [{ art: "signal", von: f("qm") }] },
      { t: "Ende → M1", text: "Ende des Ablaufs: ist die Person arbeitsunfähig, startet „Ersatz und Folgen“; ist die Ursache organisatorisch, die Nichtkonformität.", licht: [a("arbeitsunfall"), a("abwesenheit_ersatz"), a("nichtkonformitaet"), "g2", "g3"], effekte: [{ art: "signal", von: a("arbeitsunfall") }] },
      { t: "M3 · M16", text: "Ersatz zieht Unterkunft und Fahrgemeinschaft nach; die Nichtkonformität zieht Unterweisung und Prozessverbesserung nach.", licht: [a("abwesenheit_ersatz"), a("unterkunft"), a("fahrgemeinschaft_ausfall"), a("nichtkonformitaet"), a("unterweisung_schulung"), a("prozess_verbesserung"), "bed.unterkunft", "bed.fahrt", "bed.einweisung"], effekte: [{ art: "signal", von: a("abwesenheit_ersatz") }, { art: "signal", von: a("nichtkonformitaet") }] },
      { t: "M13 · M14", text: "Die Unterkunft erzeugt eine Eingangsrechnung, diese die monatliche Umsatzsteuer.", licht: [a("unterkunft"), a("eingangsrechnung"), a("ust_bwa"), f("buchhaltung"), "g7"], effekte: [{ art: "signal", von: a("eingangsrechnung") }] },
      { t: "09.02.2027", text: "Schlimmster Fall: 9 Abläufe, 40 Schritte nach den heutigen Vorlagen (Konzept: 39), Ende 09.02.2027. Last: Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4.", licht: [...K.map(a), f("einsatzleitung"), f("qm"), f("verwaltung"), f("buchhaltung")], effekte: [] },
      { t: "ohne Verwaltung", text: "Dieselbe Kaskade ohne Verwaltung: alles stoppt bei Schritt 3 des Arbeitsunfalls. Das ist die Frage „was blockiert, auf welcher Ebene“.", licht: [a("arbeitsunfall"), f("verwaltung"), "blk", "blk.funktion", "blk.grund.kein_traeger"], effekte: [{ art: "blitz", nach: f("verwaltung") }] },
    ] });
    Z.szenario({ id: "netz.waswaere", titel: "‚Was wäre, wenn‘ des Netzes", schritte: [
      { t: "Signal", text: "S-012 · Ein fiktives Signal (Unfall am Dienstag): simuliereSignal rechnet die datierte Kaskade in Werktagen — Abläufe, Etappen, Last je Funktion, Blockaden, Enddatum. Nichts wird ausgeführt.", licht: ["netz.rechnen", a("arbeitsunfall"), "ev.unfall", "uw.6"], effekte: [{ art: "blitz", nach: a("arbeitsunfall") }] },
      { t: "Funktion fehlt", text: "Fehlende Funktion (Verwaltung zwei Wochen): ausfallWirkung zeigt je Ablauf die blockierende Etappe und wie viele dahinter warten.", licht: ["netz.rechnen", f("verwaltung"), "blk.funktion", "blk.grund.kein_traeger", "uw.6"], effekte: [{ art: "blitz", nach: f("verwaltung") }] },
      { t: "Last", text: "Last (drei neue Aufträge): netzStand zeigt die Last je Funktion (offen, überfällig, wartet) und das Enddatum.", licht: ["netz.rechnen", a("neue_baustelle"), f("einsatzleitung"), f("qm"), "uw.6"], effekte: [{ art: "signal", von: a("neue_baustelle") }] },
    ] });
    Z.szenario({ id: "netz.eskalation", titel: "Eskalation einer verspäteten Etappe", schritte: [
      { t: "J+1", text: "S-014 · Eskalation einer verspäteten Etappe (tank_beleg_fehlt#1, Frist 2 T). Ein Werktag nach der Frist: Erinnerung an den Träger des Tages von Tank & LN.", licht: ["esk", "esk.1", "dossier.tank_beleg_fehlt", a("tank_beleg_fehlt"), f("tank_ln"), "netz.motor"], effekte: [{ art: "signal", von: "dossier.tank_beleg_fehlt" }] },
      { t: "J+2", text: "Vertretung: die anwesende Vertretung mit dem kleinsten Rang.", licht: ["esk", "esk.2", f("tank_ln"), "netz.motor"], effekte: [] },
      { t: "J+3", text: "Leitung: Träger der verantwortlichen Funktion, sonst Einsatzleitung.", licht: ["esk", "esk.3", f("einsatzleitung"), "prof.einsatzleiter"], effekte: [{ art: "karte", von: "esk.3", nach: "prof.einsatzleiter" }] },
      { t: "J+5", text: "Geschäftsführung.", licht: ["esk", "esk.4", "prof.chefin"], effekte: [{ art: "karte", von: "esk.4", nach: "prof.chefin" }] },
      { t: "geschützt", text: "Auf einer Lohn- oder Geld-Etappe (#3): nur Erinnerung und Leitung; das Motiv wird immer genannt.", licht: ["esk", "esk.1", "esk.3", "schutz.1", "netz.pult"], effekte: [] },
    ] });
  }

  // ======================================================================
  //  BEZUG
  // ======================================================================
  const uniq = (l) => [...new Set(l.filter(Boolean))];
  function ablVon(fn) { return [...(N.fn.get(fn) ? N.fn.get(fn).ablaeufe : [])].map((x) => `abl.${x}`); }
  function bezug(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    if (p === "netz") return id === "netz.fahrplan" ? [...N.abl.keys()].map((x) => `abl.${x}`) : uniq([...[...N.fn.keys()].map((x) => `fn.${x}`)]);
    if (p === "fn" && N.fn.has(rest)) { const f = N.fn.get(rest); return uniq([...ablVon(rest), ...f.signale.map((s) => `sig.${s}`), `weiche.${rest}`, ...N.auf.filter((a) => a.fn === rest).map((a) => a.id), f.abteilung && `prof.${f.abteilung}`, ...ZUEGE.filter((z) => N.abl.get(z.abl).a.schritte.some((s) => s.f === rest)).map((z) => `dossier.${z.abl}`)]); }
    if (p === "abl" && N.abl.has(rest)) { const a = N.abl.get(rest); const kt = Object.entries(KETTE_ABL).filter(([, l]) => l.includes(rest)).map(([k]) => `kette.${k}`);
      return uniq([...a.a.schritte.map((s) => `fn.${s.f}`), ...a.regel.map((s) => `sig.${s}`), ...a.starter, ...a.ziel, ...kt, ...a.folge.map((x) => `abl.${x}`), ...a.vor.map((x) => `abl.${x}`), ZUEGE.some((z) => z.abl === rest) && `dossier.${rest}`, ...N.ev.filter((e) => (EV_ABL[e.id] || []).includes(rest)).map((e) => `ev.${e.id}`), ...a.a.schritte.map((s) => N.fn.get(s.f) && N.fn.get(s.f).abteilung && `prof.${N.fn.get(s.f).abteilung}`)]); }
    if (p === "sig" && N.sig.has(rest)) { const s = N.sig.get(rest); const bed = A.bedingungen().filter((b) => b.regeln.includes(rest)).map((b) => `bed.${b.key}`);
      return uniq([s.funktion_id && `fn.${s.funktion_id}`, ...[...N.abl.values()].filter((a) => a.regel.includes(rest)).map((a) => `abl.${a.id}`), ...bed, "zw.tuerme", ...N.auf.filter((a) => a.t === s.aufgabe).map((a) => a.id), s.stand === "paie" && "fn.personal_lohn"]); }
    if (p === "sig" && rest === "licht") return uniq([...[...N.sig.values()].filter((s) => s.stand !== "paie").map((s) => `sig.${s.typ}`), "zw.tuerme"]);
    if (p === "start") { const s = N.start.find((x) => x.id === id); if (s) return uniq([`abl.${s.ablauf}`, `fn.${N.abl.get(s.ablauf).a.schritte[0].f}`, "zw.tuerme", ...N.start.filter((x) => x.schalter === s.schalter && x.id !== id).map((x) => x.id)]); }
    if (p === "weiche" && N.fn.has(rest)) { const f = N.fn.get(rest); return uniq([`fn.${rest}`, ...[...N.abl.values()].filter((a) => a.draehteRein.some((d) => f.draehte.includes(d))).map((a) => `abl.${a.id}`), ...N.start.filter((s) => N.abl.get(s.ablauf).a.schritte[0].f === rest).map((s) => s.id)]); }
    if (p === "auf") { const a = N.auf.find((x) => x.id === id); if (a) return uniq([`fn.${a.fn}`, ...[...N.sig.values()].filter((s) => s.aufgabe === a.t).map((s) => `sig.${s.typ}`)]); }
    if (p === "dossier") { const z = ZUEGE.find((q) => q.abl === rest); if (z) { const a = N.abl.get(rest); return uniq([`abl.${rest}`, `fn.${a.a.schritte[z.nr - 1].f}`, z.grund && `blk.grund.${z.grund}`, z.grund && "blk.ablauf", z.stand === "ueberfaellig" && "esk.1", ...a.ziel]); } }
    if (p === "esk") return uniq(["esk", ...ESK.map((e) => `esk.${e.n}`), "fn.einsatzleitung", "prof.chefin", "dossier.tank_beleg_fehlt", "abl.tank_beleg_fehlt", "fn.tank_ln"]);
    if (p === "blk") { if (r[0] === "grund") return uniq(["blk", ...EBENEN.map((e) => `blk.${e[0]}`), ...ZUEGE.filter((z) => z.grund === r[1]).map((z) => `dossier.${z.abl}`)]); return uniq(["blk", ...EBENEN.map((e) => `blk.${e[0]}`), ...GRUENDE.map((g) => `blk.grund.${g[0]}`), ...ZUEGE.filter((z) => z.grund).map((z) => `dossier.${z.abl}`), "sicht.leitstand"]); }
    if (p === "ev") { const e = N.ev.find((x) => x.id === rest); if (e) return uniq([...e.an.map((x) => `prof.${x}`), ...e.bed.map((b) => `bed.${b}`), ...e.glieder.map((g) => `g${g}`), EV_KETTE[e.kette] && `kette.${EV_KETTE[e.kette]}`, ...(EV_ABL[rest] || []).map((x) => `abl.${x}`)]); }
    if (p === "mod") { const m = N.mod.get(rest); if (m) { const ks = Object.entries(KORR_BEZUG).filter(([, l]) => l.includes(id)).map(([n]) => `korr.${n}`); return uniq([m.ber, ...m.verh.map((v) => `verh.${v}`), ...ks, "schritt.5"]); } if (rest === "konzept") return ["ber.1", "phase.k1213"]; }
    if (p === "verh") { const v = N.verh.get(rest); if (v) return uniq([...v.views.map((x) => `mod.${x}`), "schritt.5", ...Object.entries(KORR_BEZUG).filter(([, l]) => l.includes(id)).map(([n]) => `korr.${n}`)]); }
    if (p === "ber") { const b = N.ber.find((x) => x.id === id); if (b) return uniq(b.mods.map((v) => `mod.${v}`)); }
    if (p === "schalter") return uniq(["schalter.fiche", "schalter.ohneFiche", "schalter.ohneRueckweg", "schutz.4", "prof.master"]);
    if (p === "phase") return phaseBezug(rest);
    if (p === "schritt") { const n = +rest; return uniq(["phase.k1213", ...(SCHRITT_BEZUG[n] || []), n === 5 && "ber.1", ...(n === 5 ? [...N.mod.values()].map((m) => m.id) : []), n === 3 && "korr.13"]); }
    if (p === "korr") { const n = +rest; return uniq(["phase.k1215", ...(KORR_BEZUG[n] || [])]); }
    if (p === "schutz") { const n = +rest; return uniq(n === 1 ? ["g6", "prof.lohn", "fn.personal_lohn", "abl.monatsabschluss_lohn", "abl.vorschuss", ...[...N.mod.values()].filter((m) => m.schutz === "lohn").map((m) => m.id)] : n === 2 ? ["esk", "phase.n1202", "start.1"] : n === 3 ? ["blk", "schalter.fiche", "phase.audit"] : ["schalter.fiche", "schalter.ohneFiche", "schalter.ohneRueckweg"]); }
    if (p === "audit") return uniq(["phase.audit", ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `schritt.${n}`)]);
    if (id === "boulevard") return uniq([...PHASEN.map((q) => `phase.${q.id}`)]);
    // Ansichten und Pläne der Seite
    if (id === "sicht.leitstand") return uniq(["blk", ...EBENEN.map((e) => `blk.${e[0]}`), ...GRUENDE.map((g) => `blk.grund.${g[0]}`), "esk", ...ZUEGE.map((z) => `dossier.${z.abl}`), "ev.unfall", "mod.cockpit", "mod.gfcockpit", "mod.lage"]);
    if (id === "sicht.mein") return uniq([...[...N.fn.keys()].map((x) => `fn.${x}`), "mod.mein_zwilling", "mod.tagesbericht", "mod.todos", ...N.auf.map((a) => a.id)]);
    if (id === "sicht.regler") return uniq(["esk", "weiche.einsatzleitung", ...N.start.map((s) => s.id), "schalter.fiche", "schalter.ohneFiche", "schalter.ohneRueckweg", "schritt.7", ...[...N.abl.keys()].map((x) => `abl.${x}`)]);
    if (id === "plan.stunde") return uniq([...N.ev.map((e) => `ev.${e.id}`), ...["wochenplan_bestaetigung", "schicht_tausch", "abwesenheit_ersatz", "ln_anforderung", "arbeitsunfall"].map((x) => `abl.${x}`)]);
    if (id === "plan.organisation") return uniq([...[...N.fn.keys()].flatMap((x) => [`fn.${x}`, `weiche.${x}`]), ...[...N.abl.keys()].map((x) => `abl.${x}`), ...[...N.sig.keys()].map((x) => `sig.${x}`), ...N.start.map((s) => s.id), ...N.auf.map((a) => a.id), "esk", "blk"]);
    if (id === "plan.dinge") return uniq([...N.mod.values()].filter((m) => ["Ressourcen", "Geld", "Verwaltung & Konformität"].includes(m.bereich) && m.schutz !== "lohn").map((m) => m.id).concat(["abl.fahrzeug", "abl.unterkunft", "abl.materialbestellung", "abl.tankbeleg"]));
    // Ids der Nachbar-Schichten
    if (/^g[1-7]$/.test(id)) { const g = [...N.gruppe.keys()].filter((k) => (GRUPPE_ZIEL[k] || { ids: [] }).ids.includes(id)); return uniq([...g.flatMap((k) => N.gruppe.get(k).map((x) => `abl.${x}`)), ...N.ev.filter((e) => e.glieder.includes(+id.slice(1))).map((e) => `ev.${e.id}`), id === "g3" && "korr.13", "schritt.3"]); }
    if (p === "bed") { const g = [...N.gruppe.keys()].filter((k) => (GRUPPE_ZIEL[k] || { ids: [] }).ids.includes(id)); const b = A.bedingungen().find((x) => x.key === rest); return uniq([...g.flatMap((k) => N.gruppe.get(k).map((x) => `abl.${x}`)), ...(b ? b.regeln.map((s) => `sig.${s}`) : []), ...N.ev.filter((e) => e.bed.includes(rest)).map((e) => `ev.${e.id}`)]); }
    if (p === "prof") { const fns = [...N.fn.values()].filter((f) => f.abteilung === rest).map((f) => `fn.${f.id}`); return uniq([...fns, ...N.ev.filter((e) => e.an.includes(rest)).map((e) => `ev.${e.id}`), rest === "chefin" && "esk.4", rest === "lohn" && "schutz.1"]); }
    if (p === "kette") return uniq((KETTE_ABL[rest] || []).map((x) => `abl.${x}`).concat(N.ev.filter((e) => EV_KETTE[e.kette] === rest).map((e) => `ev.${e.id}`)));
    if (id === "zw.tuerme") return uniq(["sig.licht", ...N.start.map((s) => s.id)]);
    return [];
  }
  function phaseBezug(pid) {
    const alleFn = [...N.fn.keys()].map((x) => `fn.${x}`), alleAbl = [...N.abl.keys()].map((x) => `abl.${x}`);
    switch (pid) {
      case "n1128": return uniq([...alleFn, ...alleAbl, ...[...N.sig.keys()].map((x) => `sig.${x}`)]);
      case "q3011": return uniq(["kette.abwesenheit", "kette.neuer_auftrag", "kette.baustellenende", "kette.aufnahme", "blk"]);
      case "n1201": return uniq(["esk", "blk", ...ZUEGE.map((z) => `dossier.${z.abl}`), "sig.licht"]);
      case "n1202": return uniq(["abl.monatsabschluss_lohn", "abl.vorschuss", "schutz.2", ...[...N.fn.keys()].map((x) => `weiche.${x}`)]);
      case "n1203": return uniq(["esk", ...alleAbl.slice(0, 0)]);
      case "n1204": return uniq([...N.start.map((s) => s.id), ...ESK.map((e) => `esk.${e.n}`), "kette.erneuerung_nachweis", "kette.aufnahme"]);
      case "n0508": return uniq(["sicht.mein", ...N.auf.map((a) => a.id)]);
      case "k1213": return uniq([...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `schritt.${n}`), "phase.audit"]);
      case "audit": return uniq(["audit.a", "audit.b", "phase.k1213"]);
      case "q1": return uniq(["rk.ziel", "rk.vergleich", "rk.hebel"]);
      case "q2": return uniq(["abl.neue_baustelle", "korr.5"]);
      case "q3": return uniq(["org.sinne", "org.haende", "sig.licht"]);
      case "q4": return uniq(["kat", "prof.chefin", "prof.einsatzleiter"]);
      case "q5": return uniq(["phase.k1213"]);
      case "q6": return uniq(["korr.4", "sicht.regler"]);
      case "p1214": return uniq(["mod.plan", "verh.plan_wirkung_vor_speichern", "verh.speicher_rueckgaengig", "mod.projekte", "mod.fuel"]);
      case "k1215": return uniq(Array.from({ length: 15 }, (_, i) => `korr.${i + 1}`));
      case "planspiel": return uniq(["boulevard", "netz", "ber.1"]);
      case "spaeter": return uniq(["schritt.2", "schritt.8", "mod.konzept", "verh.dokumentation_leitfaeden"]);
      default: return [];
    }
  }

  // ======================================================================
  //  INFO
  // ======================================================================
  const ROUTE_TB = "/tagesberichte_team";
  function info(id, A) {
    const [p, ...r] = id.split("."); const rest = r.join(".");
    const fakt = (...l) => l.filter(Boolean);
    if (id === "netz") return { name: "Josan-Netz", art: "Viertel", gruppe: "Netz", satz: "Das Netz der Abläufe: Funktionen tragen Schritte, Signale starten Abläufe, der Motor gibt alle 15 Minuten weiter, erinnert und eskaliert.", fakten: [["Funktionen", "17 (2 ohne Abteilung)"], ["Abläufe / Schritte", `${N.abl.size} / ${[...N.abl.values()].reduce((s, a) => s + a.a.schritte.length, 0)}`], ["Aufgaben offen", "178 (Prod 28.11., Konzept Netz)"]], register: ABL_REG };
    if (id === "netz.fahrplan") return { name: "Linien nach Glied und Bedingung", art: "Fahrplan", gruppe: "Netz", zustand: "zb", zustandText: "Vorschlag", satz: "Jede Linie ist einem Glied der Kette oder einer Bedingung zugeordnet und trägt dessen Farbe. Vorschlag, von der Inhaberin zu bestätigen.", fakten: [["Gruppen", String(N.gruppe.size)], ["Quelle", "listen.json#rattachement (Konzept §5)"]] };
    if (id === "netz.abh") return { name: "Abhängigkeiten des Netzes", art: "Ansicht", gruppe: "Netz", satz: "Grün: ein Signal startet einen Ablauf. Gold: das Ende eines Ablaufs startet den nächsten. Gestrichelt: Linie → Glied/Bedingung (Vorschlag).", fakten: [["Signal → Ablauf", String([...N.abl.values()].reduce((s, a) => s + a.regel.length, 0))], ["Ende → Ablauf", String([...N.abl.values()].reduce((s, a) => s + a.folge.length, 0))]] };
    if (p === "fn" && N.fn.has(rest)) {
      const f = N.fn.get(rest), lohn = rest === LOHN_FN, ohne = !f.abteilung, name = FN_NAME[rest];
      const meist = [...N.fn.values()].sort((a, b) => b.schritte - a.schritte)[0].id === rest;
      return { name: `Funktion ${name}`, art: "Funktion (Bahnhof)", gruppe: "Funktionen", lohn, zustand: lohn || ohne ? "nm" : meist ? "eng" : "ok", zustandText: lohn ? "Lohn: grau, ohne Link" : ohne ? "ohne Abteilung" : meist ? "hier staut sich das Netz am meisten" : "trägt Schritte",
        satz: `Funktion ${name}: trägt ${f.schritte} Schritte in ${f.ablaeufe.size} von ${N.abl.size} Abläufen${meist ? "; hier staut sich das Netz am meisten" : ""}.${ohne ? " Keiner Abteilung zugeordnet: niemand trägt sie über ein Profil." : ""}${lohn ? " Lohn bleibt außen: sichtbar, nie verändert." : ""} Der Träger des Tages (gold) bekommt die Schritte; die Vertretung (grau) steht in der Reihe.`,
        fakten: fakt(["Abteilung", f.abteilung ? (A.profile()[f.abteilung] || f.abteilung) : "keine"], ["Weichen (Drähte)", `${f.w.s} startet · ${f.w.m} meldet · ${f.w.b} beendet`], ["Signale", String(f.signale.length)], ["Träger · Vertretung", "nicht gelesen (Übungswelt ohne Stammdaten; zwilling_vertretung in Prod leer)"]),
        datei: "src/modules/tagesbericht/traegerAm.js", funktion: "traegerAm (Titular → Vertretung → kein Träger)" };
    }
    if (p === "abl" && N.abl.has(rest)) {
      const a = N.abl.get(rest), lohn = LOHN_ABL.has(rest), titel = TITEL[rest] ? TITEL[rest][1] : [];
      const weg = a.a.schritte.map((s, i) => `${i + 1}. ${FN_NAME[s.f]} (${s.frist} WT)${titel[i] ? ": " + titel[i] : ""}`).join(" · ");
      const ohneStart = !a.starter.length && !a.draehteRein.some((d) => DR.find((q) => q[0] === d && q[3] === "s"));
      return { name: kurzAbl(rest), art: "Ablauf (Linie)", gruppe: "Abläufe", lohn, zustand: lohn ? "nm" : ohneStart ? "zb" : "ok", zustandText: lohn ? "Lohn: sichtbar, nie simuliert" : ohneStart ? "nur von Hand gestartet" : "programmiert",
        satz: `Ablauf „${kurzAbl(rest)}“: ${a.a.schritte.length} Schritte über ${new Set(a.a.schritte.map((s) => s.f)).size} Funktionen; gehört zu „${a.gruppe}“ (Vorschlag, von der Inhaberin zu bestätigen).${a.a.ergaenzung ? " Ergänzung zu einer Kette des Codes." : ""}${ohneStart ? " Kein Draht startet ihn: nur von Hand." : ""}`,
        fakten: fakt(["Schritte", weg], ["Drähte hinein", String(a.draehteRein.length)], a.folge.length && ["Danach", a.folge.map(kurzAbl).join(", ")], ["Rattachement", `${a.gruppe} → ${a.ziel.join(", ")} (Vorschlag)`]),
        register: lohn ? undefined : ABL_REG, datei: "src/lib/zwilling/katalogModelle-1204.gen.json", funktion: "Vorlage · simuliereSignal (ablaufNetz.js)" };
    }
    if (p === "sig" && rest === "licht") return { name: "46 Signaltürme und ihr Licht", art: "Signal-Licht", gruppe: "Signale", satz: "46 Signaltürme stehen hinter den Bahnhöfen ihrer Funktion. Jedes Licht ist ein Signal: es steigt vom Turm zur Spitze des Zwillings, wo der Kompass es einordnet. Lohn-Signale steigen nicht (nur Name).", fakten: [["Signale mit Licht", String([...N.sig.values()].filter((s) => s.stand !== "paie").length)]] };
    if (p === "sig" && N.sig.has(rest)) {
      const s = N.sig.get(rest), lohn = s.stand === "paie"; const startet = [...N.abl.values()].filter((a) => a.regel.includes(rest)).map((a) => kurzAbl(a.id));
      const stand = { zugeordnet: "einer Funktion und Aufgabe zugeordnet", ohne_aufgabe: "Funktion ohne Aufgabe", ohne_funktion: "ohne Funktion", paie: "Lohn: nur ein Name, nie geroutet" }[s.stand];
        // Empfänger wie in der App: Regel → Katalogzeile → Profile; geschützte Regeln und Regeln ohne Zeile an die Profile, die das Ziel-Schirm öffnen (stadt/signale-app.json)
        const SA = window.PL_GEN && window.PL_GEN.signale && window.PL_GEN.signale.signale && window.PL_GEN.signale.signale[rest];
        const an = SA ? SA.an.map((x) => A.profile()[x] || x) : [];
        return { name: `Signal ${rest}`, art: "Signalturm", gruppe: "Signale", lohn, zustand: lohn ? "nm" : an.length ? "ok" : "zb", zustandText: lohn ? "Lohn: geschützt, nur an die Profile mit dem Ziel-Schirm" : an.length ? `an ${an.length === 1 ? "1 Profil" : `${an.length} Profile`}` : stand,
        satz: `Signal „${rest}“: ${an.length ? `geht an ${an.join(", ")}` : "kein Profil benannt"}${SA ? (/^GESCHUETZT/.test(SA.regel) ? " (geschützt: der Katalog öffnet es nie; es geht nur an die Profile, die das Ziel-Schirm öffnen)" : " (so benennt es der Katalog)") : ""}${s.funktion_id ? `. Im Tagesbericht erscheint es bei der Funktion ${FN_NAME[s.funktion_id]}${s.aufgabe ? `, Aufgabe „${s.aufgabe}“` : ""}, wenn es schon in der Liste dieser Person liegt` : ""}${startet.length ? `; startet ${startet.join(", ")}` : ""}.`,
        fakten: fakt(["Empfänger", an.join(", ") || "—"], ["Stand im Register", stand], s.aufgabe && ["Aufgabe", s.aufgabe]), datei: "src/modules/zwillingRegler/anker.js", funktion: "REGEL_ANKER → Katalogzeile → Profile (entscheidungen.js)" };
    }
    if (p === "start") { const s = N.start.find((x) => x.id === id); if (s) return { name: `Starter ${s.draht} · ${s.quelle}${s.art ? ` (${s.art})` : ""}`, art: "Starter am Server", gruppe: "Starter", zustand: "ok", zustandText: `Schalter ${s.schalter}`, schluessel: s.schalter,
      satz: `Der Server sieht „${s.quelle}${s.art ? " · " + s.art : ""}“ selbst, ohne Browser, und ${s.wirkung === "beendet" ? "beendet" : "startet"} den Ablauf „${kurzAbl(s.ablauf)}“ (Draht ${s.draht}).${s.schutz ? (/paie|lohn/i.test(s.schutz) ? " Die Tabelle der Starter nennt noch den Schutz „Lohn“; der Draht selbst trägt ihn seit dem 30.11. nicht mehr und schlägt nur vor." : ` Schutz: ${s.schutz}.`) : ""}`,
      fakten: fakt(["Wirkung", s.wirkung], ["Migration", s.migration || "—"]), datei: "src/lib/zwilling/drahtVorschlaege.js", funktion: "T2_STARTER" }; }
    if (p === "weiche" && N.fn.has(rest)) { const f = N.fn.get(rest); return { name: `Weichen bei ${FN_NAME[rest]}`, art: "Drähte (Weichen)", gruppe: "Weichen", lohn: rest === LOHN_FN, zustand: "ok", zustandText: "Vorschlag → Ja/Nein der Leitung",
      satz: `${f.w.s + f.w.m + f.w.b} der 183 Drähte enden bei ${FN_NAME[rest]}: ${f.w.s} starten einen Ablauf (grün), ${f.w.m} melden einen Schritt (blau), ${f.w.b} beenden ihn (rot).`, fakten: [["Zählweise", "Funktion des getroffenen Schritts; „startet“ = Schritt 1"], ["Netz gesamt", "134 startet · 41 meldet · 8 beendet"]], datei: "src/lib/zwilling/drahtVorschlaege.js", funktion: "DRAHT_VORSCHLAEGE + Ergänzungen (183)" }; }
    if (p === "auf") { const a = N.auf.find((x) => x.id === id); if (a) return { name: `Aufgabe „${a.t}“`, art: "Aufgabe (Kiste)", gruppe: "Aufgaben", zustand: "ok", zustandText: "dauernde Aufgabe der Funktion",
      satz: `Dauernde Aufgabe der Funktion ${FN_NAME[a.fn]}: im Tagesbericht des Trägers des Tages erscheinen hier die Signale, die schon in seiner Liste liegen. Eine Zeile der Geschäftsführung geht der Standard-Tabelle vor. Nie eine Lohn-Regel.`, fakten: [["Funktion", FN_NAME[a.fn]], ["Offene Aufgaben im Netz", "178 (Prod 28.11.)"]], datei: "src/lib/zwilling/netzBasis.js", funktion: "normAufgabe" }; }
    if (p === "dossier") { const z = ZUEGE.find((q) => q.abl === rest); if (z) { const a = N.abl.get(rest), s = a.a.schritte[z.nr - 1]; return { name: `Vorgang · ${kurzAbl(rest)}`, art: "Zug = ein Vorgang (erfunden)", gruppe: "Vorgänge", zustand: z.zustand, zustandText: z.text,
      satz: `Ein Vorgang des Ablaufs „${kurzAbl(rest)}“ steht bei Schritt ${z.nr} (${FN_NAME[s.f]}): ${z.text}. Beispiel der Übungswelt, erfunden.`, fakten: fakt(["Stand (Code)", z.stand], z.grund && ["Grund", GRUENDE.find((g) => g[0] === z.grund)[1]]), register: ABL_REG, datei: "src/lib/zwilling/ablaufNetz.js", funktion: "netzStand (folgeLage)" }; } }
    if (id === "esk") return { name: "Eskalationstreppe", art: "Eskalation", gruppe: "Eskalation", zustand: "ok", zustandText: "Schalter zwilling:eskalation_1204", schluessel: "zwilling:eskalation_1204",
      satz: "Ist ein Schritt über der Frist, klingelt der Motor stufenweise: J+1 Erinnerung, J+2 Vertretung, J+3 Leitung, J+5 Geschäftsführung. Auf geschützten Schritten (Lohn, Geld, Kunde) nur Erinnerung und Leitung.", fakten: [["Stufen", "1 / 2 / 3 / 5 Werktage"], ["Je Schritt einstellbar", "1–60 Werktage"]], register: ["Z-ABL-01"], datei: "src/modules/tagesbericht/eskalationKette.js", funktion: "Eskalationskette + Rejeu 4 Wochen" };
    if (p === "esk") { const e = ESK.find((q) => `esk.${q.n}` === id); if (e) return { name: `${e.tag} · ${e.t}`, art: "Eskalationsstufe", gruppe: "Eskalation", zustand: e.schloss ? "zb" : "ok", zustandText: e.schloss ? "auf geschützten Schritten gesperrt" : "läuft", satz: e.s, fakten: [["Geste des Motors", "erinnern (klingeln), nie ausführen"]], datei: "src/modules/tagesbericht/eskalationKette.js", funktion: "PALIER_NAMEN" }; }
    if (id === "blk") return { name: "Blockaden: 5 Ebenen, 4 Gründe", art: "Leitstand des Netzes", gruppe: "Blockaden", zustand: "nm", zustandText: "Zahlen: nicht gelesen (Übungswelt)", satz: "Was blockiert, auf welcher Ebene: Schritt → Ablauf → Funktion → Abteilung → Unternehmen, und immer mit Grund: verspätet, heute ohne Träger, wartet auf einen Menschen, wartet auf ein Ereignis.", fakten: [["Farben", "grün läuft · orange verspätet · rot blockiert"], ["Wer sieht was", "GF alles · Einsatzleitung Planung · Abteilung ihre Funktionen"]], datei: "src/modules/tagesbericht/netzLeitstand.js", funktion: "netz_leitstand → MOTIVE" };
    if (p === "blk" && r[0] === "grund") { const g = GRUENDE.find((q) => q[0] === r[1]); if (g) return { name: `Grund: ${g[1]}`, art: "Blockadegrund", gruppe: "Blockaden", zustand: g[2], zustandText: g[2] === "zb" ? "orange" : "rot", satz: `Einer der vier Gründe, die der Leitstand immer nennt: „${g[1]}“. Er wird auf allen fünf Ebenen gezählt.`, fakten: [["Zahl heute", "nicht gelesen (Übungswelt)"]], datei: "src/modules/tagesbericht/netzLeitstand.js", funktion: "MOTIV_TEXT" }; }
    if (p === "blk") { const e = EBENEN.find((q) => q[0] === rest); if (e) return { name: `Ebene ${e[1]}`, art: "Blockade-Ebene", gruppe: "Blockaden", zustand: "nm", zustandText: "nicht gelesen", satz: `Ebene „${e[1]}“: hier zählt der Leitstand laufend, verspätet und blockiert, mit den vier Gründen.`, fakten: [["Ebene", `${EBENEN.indexOf(e) + 1} von 5`]], datei: "src/modules/tagesbericht/netzLeitstand.js", funktion: "zaehlText" }; }
    if (p === "ev") { const e = N.ev.find((x) => x.id === rest); if (e) return { name: e.t, art: "Ereignis (Konzept Kap. 13)", gruppe: "Ereignisse", zustand: e.alarm ? "eng" : "blau", zustandText: e.alarm ? "Alarm direkt an die GF" : "eine Welle zugleich",
      satz: `${e.t}: der Zwilling benachrichtigt ${e.an.length === 1 ? "1 Profil" : `${e.an.length} Profile zugleich`} (${e.an.map((x) => A.profile()[x] || x).join(", ")})${(EV_ABL[rest] || []).length ? ` und startet ${(EV_ABL[rest] || []).map(kurzAbl).join(", ")}` : "; es startet keinen Ablauf"}.${e.herkunft ? " " + e.herkunft : ""}`, fakten: fakt(["Glieder", e.glieder.join(", ")], e.bed.length && ["Bedingungen", e.bed.join(", ")], ["Kette", e.kette || "keine"]), datei: (e.quelle || "supabase/migrations/20261213661000_n3_ereignis_start.sql").split(" · ")[0], funktion: "Ereignis-Tür → zwilling_fakten" }; }
    if (p === "mod") {
      if (rest === "konzept") return { name: "Das 73. Modul des Konzepts", art: "Platz im Konzept", gruppe: "Module", zustand: "nm", zustandText: "im Konzept, noch nicht im Code", satz: "Im Konzept, noch nicht im Code. Es gilt der Code: 72 Module (MODUL_KARTE); das Konzept zählt 73; der Katalog nennt 77 Module, das Konzept 13.12 „82“.", fakten: [["Code", "72"], ["Konzept", "73"]] };
      const m = N.mod.get(rest); if (!m) return null; const lohn = m.schutz === "lohn"; const st = satzStand(m);
      const codiert = m.verh.filter((v) => VH.V[v].c === true).length;
      const reg = rest === "plan" ? ["Z-ABD-01", "Z-ABD-02", "Z-ABD-03", "Z-ABD-04", "Z-VO2-01", "Z-VO2-02", "Z-VO2-03"] : rest === "fuel" ? ["Z-KRA-01", "Z-KRA-02"] : rest === "tagesberichte_team" ? ["Z-TEAM-01", "Z-TEAM-02", "Z-TEAM-03", "Z-TEAM-04"] : rest === "lage" || rest === "cockpit" ? ["Z-ROB-14"] : undefined;
      return { name: `${m.modul} (${m.view})`, art: `Modul · ${m.bereich}`, gruppe: "Module", lohn, zustand: lohn ? "nm" : m.ohneBand ? "nm" : st === "fait" ? "ok" : "zb", zustandText: lohn ? "Lohn: nur der Fortschritt, ohne Link" : m.ohneBand ? "Zwilling-Ansicht, ohne Band" : st === "fait" ? "Band: gemacht" : "Band: geplant",
        satz: m.satz ? `Was der Zwilling hier tut: ${m.satz}` : `${m.modul}: eine Ansicht des Zwillings selbst, ohne eigenes Band.`,
        fakten: fakt(["Verhalten (Fenster)", m.verh.length ? `${codiert} von ${m.verh.length} programmiert` : "keins registriert"], m.simulator && ["Was wäre wenn", m.simulator]), register: reg, datei: "src/modules/zwillingRegler/etape5/modulKarte.js", funktion: `MODUL_KARTE.${m.view} · satzStand (verhalten/register.js)` };
    }
    if (p === "verh") { const v = N.verh.get(rest); if (!v) return null; const lohn = v.views.every((x) => N.mod.get(x) && N.mod.get(x).schutz === "lohn");
      const reg = rest === "plan_abdeckung" ? ["Z-ABD-01", "Z-ABD-02", "Z-ABD-03", "Z-ABD-04", "Z-VO2-01", "Z-VO2-02", "Z-VO2-03"] : rest === "kraftstoff_plan" ? ["Z-KRA-01", "Z-KRA-02"] : undefined;
      return { name: `Verhalten ${rest}`, art: "Verhalten (Fenster)", gruppe: "Verhalten", lohn, zustand: v.c === true ? "ok" : v.c === false ? "nm" : "zb", zustandText: v.c === true ? "programmiert (Fenster hell)" : v.c === false ? "nicht programmiert (gestrichelt)" : "hinter einem Schlüssel", schluessel: v.s || (v.c === true && rest !== "band" ? "zwilling:modul_verhalten_1213" : undefined),
        satz: `${v.t || rest}${v.c === false ? " — die App kann das nicht; das Fenster bleibt gestrichelt." : ""}`, fakten: fakt(["Auf den Ansichten", v.views.join(", ") || "—"], v.m && v.m.length && ["Montiert in", v.m.map((x) => x.split("/").pop()).join(", ")]), register: reg, datei: v.d || "src/modules/zwillingRegler/verhalten/register.js", funktion: `VERHALTEN.${rest}` }; }
    if (p === "ber") { const b = N.ber.find((x) => x.id === id); if (b) { const n = b.mods.length, f = b.mods.filter((v) => satzStand(N.mod.get(v)) === "fait").length; return { name: `Bereich ${b.name}`, art: "Bereich", gruppe: "Bereiche", zustand: "ok", zustandText: `${n} ${n === 1 ? "Modul" : "Module"}`, satz: `Bereich ${b.name}: ${n} ${n === 1 ? "Modulhaus" : "Modulhäuser"}; bei ${f} ist das Zwilling-Band „gemacht“ (gold), sonst „geplant“ (gestrichelt).`, fakten: [["Module", b.mods.join(", ")]], datei: "docs/planspiel-1215/stadt.json", funktion: "bereiche (aus MODUL_KARTE)" }; } }
    if (p === "schalter") { const sc = A.schalter(); const t = { fiche: ["mit Fiche und Rückweg", sc.mitFiche - sc.ohneRueckweg, "ok"], ohneFiche: ["ohne Fiche", sc.ohneFiche, "zb"], ohneRueckweg: ["ohne Rückweg", sc.ohneRueckweg, "eng"] }[rest]; if (t) return { name: `Schalter ${t[0]}`, art: "Schalter (Licht)", gruppe: "Schalter", zustand: t[2], zustandText: `${t[1]} Lichter`,
      satz: `${A.zahl(sc.gesamt)} Schalter liest der Code (Konzept: 1017); jedes Licht ist einer. Diese ${t[1]} sind ${t[0]}. Ziel des Administrators: jeder Schalter mit Fiche und Rückweg.`, fakten: [["Mit Fiche", A.zahl(sc.mitFiche)], ["Ohne Fiche · ohne Rückweg", `${sc.ohneFiche} · ${sc.ohneRueckweg}`]], schluessel: "app_config (read_from)", datei: "src/modules/zwillingRegler/messung/schalterManifest.json", funktion: "Schalter-Manifest (Ziel master:schalter_fiche)" }; }
    if (p === "phase") { const q = PHASEN.find((x) => x.id === rest); if (q) return { name: `${q.d} · ${q.t}`, art: "Phase (Borne)", gruppe: "Phasen", zustand: q.stand === "an" ? "ok" : q.stand === "teil" ? "zb" : "nm", zustandText: q.stand === "an" ? "gebaut" : q.stand === "teil" ? "teilweise" : "nicht programmiert (gestrichelt)", satz: q.s, fakten: fakt(q.k && ["Schlüssel", q.k], ["Quelle", "inventar/7-ebenen-phasen.md C1"]), schluessel: q.k && q.k.includes(":") ? q.k.split(" · ")[0] : undefined }; }
    if (p === "schritt") { const s = ((A.stadt() && A.stadt().konzept.schritte) || []).find((x) => x.nr === +rest); if (s) return { name: `Umsetzungsschritt ${s.nr}: ${s.t}`, art: "Schritt des Konzepts 13.12", gruppe: "Umsetzungsschritte", zustand: s.status === "an" ? "ok" : s.status === "teil" ? "zb" : "nm", zustandText: s.status === "an" ? "gemacht" : s.status === "teil" ? "teilweise" : "nicht gebaut (gestrichelt)", satz: `Schritt ${s.nr} der Umsetzung (Konzept Kap. 17): ${s.t}. Stand: ${s.status === "an" ? "gemacht" : s.status === "teil" ? "teilweise" : "noch nicht gebaut"}.`, fakten: [["Quelle", "stadt.json#konzept.schritte, Audits A/B"]] }; }
    if (p === "korr") { const n = +rest, k = A.korrektur(n); if (!k.stand) return null; return { name: `Korrektur ${n}`, art: "Korrektur 15.12.", gruppe: "Korrekturen", zustand: k.fertig ? "ok" : k.stand === "offen" ? "eng" : "zb", zustandText: k.stand, satz: `Korrektur ${n}: ${KORR_TEXT[n]} Stand: ${k.stand}${k.fertig ? "" : " — die betroffenen Zahlen heißen „wird korrigiert“"}.`, fakten: [["Stand", k.stand], ["Quelle", "REPRISE-COORDINATION-1215 §5"]], register: KORR_REG[n] }; }
    if (p === "schutz") { const s = (A.stadt() && A.stadt().konzept.schutz) || []; const t = s[+rest - 1]; if (t) return { name: `Schutz ${rest}: ${t}`, art: "Schutz am Tor (Schloss)", gruppe: "Schutz", zustand: "ok", zustandText: "gilt immer", lohn: false, satz: `Leitplanke der ganzen Stadt: ${t}.`, fakten: [["Quelle", "Konzept Kap. 17, stadt.json#konzept.schutz"]] }; }
    if (p === "audit") { const a = rest === "a"; return { name: a ? "Audit A (Kap. 1–8 + Auftrag)" : "Audit B (Kap. 9–17)", art: "Audit-Punkte", gruppe: "Audit", zustand: "zb", zustandText: a ? "25 gemacht · 130 teilweise · 48 fehlen" : "57 gemacht · 87 teilweise · 31 fehlen", satz: a ? "217 Punkte des Audits A: voll = gemacht, halb = teilweise, grau = fehlt. Urteil: der Zwilling misst und zeigt mehr, als er regelt." : "180 Punkte des Audits B: voll = gemacht, halb = teilweise, grau = fehlt.", fakten: [["Quelle", a ? "docs/z1-audits/konzept-A-1213.md" : "docs/z1-audits/konzept-B-1213.md"]] }; }
    if (id === "boulevard") return { name: "Boulevard der Phasen", art: "Boulevard", gruppe: "Phasen", satz: "Die Baugeschichte des Zwillings rund um die Stadt: vom Netz am 28.11. über das Konzept am 13.12. bis zu den Korrekturen am 15.12.; an den Toren die Schutzregeln.", fakten: [["Phasen", String(PHASEN.length)], ["Korrekturen", "15"]] };
    return null;
  }
})();
