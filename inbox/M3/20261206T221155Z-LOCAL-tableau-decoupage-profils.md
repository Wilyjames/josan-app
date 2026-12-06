# Découpage des Abläufe par profil Cockpit — projet à valider

Version du 06.12.2026, préparé par LOCAL-Z à partir de l'écran « Digitaler Zwilling → Abläufe » (catalogue Steuerung + Ablaufvorlagen). Aucun changement n'a été fait dans l'app. Aucun nom de personne.

## 1. Ce que montre l'app aujourd'hui

- 53 Abläufe, 251 étapes. Chaque étape est attribuée à **une seule fonction** ; chaque fonction appartient à **un profil Cockpit** (département).
- L'étape va au **titulaire de la fonction** du jour (Vertretungsplan), pas à tous les membres du profil. Ex. profil LN : 4 personnes, mais chaque fonction LN n'a qu'un titulaire → les autres ne reçoivent rien.
- Certaines étapes demandent le travail de **plusieurs profils** dans la même étape (ex. « Einsatztabelle des Monats abschließen »).

### Profils et fonctions

| Code | Profil Cockpit | Fonctions du jumeau |
|---|---|---|
| EL | Einsatzleitung | Einsatzleitung · Sicherung & Baustellenkoordination |
| LN | LN-Management | LN & Ausgangsrechnung · Rechnung & Unterkunft · Tank & Leistungsnachweise |
| FP | Fuhrpark | Fuhrpark: Fahrzeugübergabe & Schäden |
| VW | Verwaltung | Verwaltung & Versicherungen · Bilanz & Eingangsrechnungen · Steuer & Rechnungsprüfung |
| LB | Lohnbuchhaltung | Personal & Lohn |
| MW | Materialwirtschaft | Lager & Fuhrpark · Materialvorbereitung & Baustellenlogistik |
| QM | Qualitätsmanagement | QM & Nachhaltigkeit · Ausschreibungen & Qualitätsmanagement |
| PM | Projektmanager | Rechnungswesen · Projektmanagement, Altlasten & Steuern |
| AD | Administrator | Buchhaltung & Digitalisierung |

## 2. Règle proposée

1. Chaque étape (ou partie d'étape) va à **tous les membres du profil**, pas à une seule personne. Le premier qui la fait la clôt pour son profil.
2. Une étape où plusieurs profils interviennent (★) est **découpée en parties**, une par profil ; l'étape est close quand toutes les parties sont faites.
3. Les relances (1 / 2 / 3 / 5 jours ouvrés) visent le profil, puis la Leitung, puis la GF.
4. Lohn et Geld : niveau inchangé (≤ 1). Seul le découpage change. Les parties Lohn restent chez LB.

## 3. Questions pour la propriétaire

- **Q1 — destinataires** : la partie d'un profil va à *tous* ses membres (proposé) — ou seulement aux titulaires des fonctions + leurs Vertretungen ?
- **Q2 — ordre** : les parties d'une étape ★ se font **en parallèle** (proposé) ou dans un ordre fixe ?
- **Q3 — étapes ★** : la liste ci-dessous (16 étapes) est-elle juste ? Lesquelles manquent ?
- **Q4 — anomalies ⚠** (7 étapes) : corriger la fonction comme proposé ?

## 4. Étapes à plusieurs profils (★) — proposition

| Ablauf · étape | Aujourd'hui | Parties proposées |
|---|---|---|
| Monatsabschluss Stunden und Lohn · 1. Einsatztabelle des Monats abschließen | EL | **EL** : Einsätze et heures réelles · **LN** : Schichtverfolgung, LN-Eingang, Tank dans le tableau |
| Leistungsnachweis · 4. Abweichungen zwischen LN und Einsatztabelle klären | EL | **EL** : Einsatz bestätigen · **LN** : LN-Seite korrigieren |
| Vom Einsatz zur Rechnung · 1. Einsatz abgeschlossen: Einsatztabelle aktualisieren | EL | **EL** · **LN** (Schichtverfolgung) |
| Storno einer Ausgangsrechnung · 3. LN und Einsatztabelle anpassen | LN | **LN** : LN · **EL** : Einsatztabelle |
| Projekt-Controlling · 2. Ist-Stunden und Einsätze je Projekt bestätigen | EL | **EL** · **LN** (LN je Projekt) |
| Monatliche Tankkontrolle · 3. Tankgeld oder Unterkunft: Fahrtkosten mit der EL abwägen | LN | **LN** · **EL** |
| Unterkunft für eine Baustelle · 2. Tankgeld oder Unterkunft: Fahrtkosten abwägen | LN | **LN** (Tank + Unterkunft) · **EL** |
| Nachtrag · 3. Brücke EL–Rechnungswesen: LN und Nachweise der Mehrleistung beifügen | LN | **LN** · **EL** (Mengen, Fotos) |
| Offene Ausgangsrechnung · 3. Brücke EL–Rechnungswesen: fehlende LN oder Unterschrift nachreichen | LN | **LN** · **EL** (Unterschrift Baustelle) |
| Neuer Auftrag · 1. Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen | PM | **PM** : Angebot · **EL** : Machbarkeit Personal |
| Ausschreibung · 2. Machbarkeit (Personal, Fahrzeuge, Zeitraum) | PM | **PM** · **EL** (Personal) · **FP** (Fahrzeuge) |
| Großprojekt · 1. Wochenstand erheben (Termine, Mengen, offene Punkte) | PM | **PM** · **EL** (Mengen, Termine Baustelle) |
| Qualitätsprüfung und Ecota · 2. Baustellencheck mit der Checkliste durchführen | EL | **EL** · **QM** |
| Schicht-Tausch · 1. Tausch prüfen (Qualifikation, Fahrzeug, Unterkunft) | EL | **EL** (Qualifikation, Plan) — FP et LN ont déjà leurs étapes 2–3 → à garder tel quel ? |
| Austritt · 1. Kündigung und Austrittsdatum erfassen | LB | **LB** · **VW** (Personalakte) |
| Krankmeldung · 1. Krankmeldung erfassen und AU anfordern | VW | **VW** · **EL** (Ersatz sofort) — ou garder, EL a l'étape 3 ? |

## 5. Anomalies repérées (⚠)

| Ablauf · étape | Aujourd'hui | Remarque / proposition |
|---|---|---|
| Material nicht erhalten · 5. Materialbestellung für den Ersatz auslösen | QM & Nachhaltigkeit · Schutz **Lohn** | Commande de matériel → **MW** (Lager & Fuhrpark), Schutz **Geld** |
| Neueinstellung · 3. PSA & Materialbestellung: PSA bestellen | Personal & Lohn · Schutz Lohn | Commande PSA → **MW** ; Schutz Geld |
| Panne/Schaden · 3. Autoversicherung: Schaden melden, Werkstatt | Lager & Fuhrpark (MW) | Véhicule → **FP** ? (MW garde-t-il l'assurance auto ?) |
| Fahrzeug: Anmeldung, TÜV · 1–3 | Lager & Fuhrpark (MW) | idem : **FP** ou **MW** ? |
| Urlaubsantrag · 2. Urlaub mit dem Wochenplan abgleichen | EL · Schutz Lohn | Planung pure → Schutz Wochenplan ? (n'élève pas le niveau sans accord) |
| Problem in der Unterkunft · 3. | VW | Titre absent du catalogue Steuerung |
| Problem auf der Baustelle / Prozess verbessern | — | Absents du catalogue Steuerung (non comptés dans les 251 ?) |

## 6. Catalogue complet — étape → profil d'aujourd'hui

Règle proposée par défaut : chaque étape non ★ reste à son profil, mais va à **tous** ses membres.
Schutz = protection affichée par l'app (Lohn = Stufe 0/1, Geld = Stufe 1).

### Ablauf eines Nachweises: Erneuerung
1 VW · Dokument beim Mitarbeiter anfordern · 2 EL · Schichten bis zur Erneuerung absichern · 3 VW · Dokument prüfen und freigeben · 4 QM · Nachweis für Audit und Ecota ablegen

### Altfall: Klärung eines offenen Altfalls
1 PM · Altfall aufnehmen · 2 PM · Lösung der GF vorlegen · 3 PM · Maßnahme umsetzen, abschließen

### Arbeitsunfall eines Mitarbeiters
1 EL · Unfallmeldung, Baustelle und Ersatz sichern · 2 EL (Sicherung) · Unfallort prüfen, Sicherung anpassen · 3 VW · Verbandbuch, Unfallanzeige BG · 4 QM · als Nichtkonformität bewerten · 5 LB · Ausfallzeit für Lohn (Lohn)

### Audit-Probe und Nachweis-Paket
1 LN · Fehlende LN zur Audit-Probe nachreichen

### Auslagenerstattung eines Mitarbeiters
1 VW · Antrag und Beleg aufnehmen (Geld) · 2 EL · Auslage dem Einsatz zuordnen (Geld) · 3 LB · mit der Lohnabrechnung erstatten (Lohn) · 4 VW (Bilanz) · Beleg in Lexoffice (Geld) · 5 AD · Zahlung erfassen (Geld)

### Ausschreibung: Bekanntmachung bis Angebotsabgabe
1 QM (Ausschreibungen) · Vergabeportale sichten, Fristen erfassen · 2 PM ★ · Machbarkeit · 3 EL (Sicherung) · Sicherungskonzept skizzieren · 4 PM · Angebot kalkulieren · 5 QM · Vorgaben prüfen, zur Freigabe vorlegen · 6 QM · Angebot fristgerecht abgeben

### Austritt eines Mitarbeiters
1 LB ★ · Kündigung, Austrittsdatum (Lohn) · 2 EL · aus der Einsatzplanung nehmen · 3 FP · Fahrzeugrückgabe · 4 MW · Material und PSA zurücknehmen · 5 LN · Auszug aus der Unterkunft · 6 LN · Tankbelege, Rückzahlungen · 7 VW · SV abmelden, Akte archivieren (Lohn) · 8 LB · Endabrechnung (Lohn)

### Auszug aus einer Unterkunft und Kündigung
1 LN · Belegung beenden, Auszug terminieren · 2 LN · Auszug, Schlüssel, Schäden · 3 LN · Mietvertrag kündigen, Kaution · 4 VW · Schlussrechnung in Lexoffice · 5 AD · Kaution und Zahlungen abgleichen

### Baustellenende: Abschluss einer Baustelle
1 EL · Baustellenende in der Einsatztabelle · 2 FP · Fahrzeugrückgabe der Baustelle · 3 LN · Schlussrechnung vorbereiten · 4 QM · Baustellendokumentation archivieren

### Eingangsrechnung bis Zahlung
1 VW (Bilanz) · Eingangsrechnung in Lexoffice · 2 VW (Steuer) · Rechnungsprüfung · 3 AD · Zahlung erfassen

### Einzug eines Mitarbeiters in eine Unterkunft
1 LN · Bett suchen, zuweisen · 2 LN · Adresse, Schlüssel, Hausregeln senden · 3 FP · Fahrgemeinschaft ab der Unterkunft

### Fahrer einer Fahrgemeinschaft fällt aus
1 FP · neuen Fahrer bestimmen · 2 FP · Fahrzeug übergeben · 3 LN · Tankfreigabe umstellen

### Fahrzeug nehmen: Übernahme durch einen Mitarbeiter
1 FP · Fahrzeuganfrage bearbeiten · 2 FP · Übernahme prüfen (Geld) · 3 FP · Fahrzeug in der Einsatzplanung vermerken · 4 LN · Tankkarte und Tankfreigabe

### Fahrzeug zurückgeben
1 FP · Rückgabe prüfen · 2 LN · Tankstand abgleichen · 3 FP · Fahrzeug wieder freigeben

### Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung
1–3 MW ⚠ · TÜV/Wartung terminieren, Versicherung, Fahrten absichern · 4 FP · Kfz-Kosten erfassen (Geld) · 5 VW · Rechnung in Lexoffice · 6 AD · Zahlung erfassen (Geld)

### Führerschein: Kontrolle und Erneuerung
1 FP · Führerscheine kontrollieren · 2 VW · Nachweis in der Personalakte · 3 FP · Ersatzfahrer bestimmen

### Großprojekt: Wochenstand und Steuerung
1 PM ★ · Wochenstand erheben · 2 PM · Budget, Soll/Ist · 3 PM · Statusbericht an die GF

### Jahresabschluss und Bilanz
1 MW · Inventur Lager · 2 MW · Inventur Fahrzeuge/Anlagen · 3 VW · Inventarliste · 4 AD · Konten abstimmen · 5 VW · Bilanz mit dem Steuerberater · 6 PM · Jahressteuererklärungen

### Krankmeldung oder Absage: Ersatz und Folgen
1 VW ★ · Krankmeldung, AU (Lohn) · 2 VW · Nachweise des Ersatzes prüfen · 3 EL · Kunden informieren · 4 LB · Abwesenheit vermerken (Lohn)

### Leistungsnachweis: Anforderung bis Eingang
1 LN · LN-Anforderungen senden · 2 LN · LN anmahnen, Unterschrift · 3 LN · LN verarbeiten, Einsatztabelle aktualisieren · 4 EL ★ · Abweichungen LN / Einsatztabelle · 5 LN · alte LN nachsuchen

### Material nicht erhalten, verloren oder defekt
1 MW · Meldung prüfen (Geld) · 2 EL · Ersatzmaterial sicherstellen (Geld) · 3 MW · Verlust buchen / Defekt (Geld) · 4 LB · Lohnabzug prüfen (Lohn) · 5 QM ⚠ · Materialbestellung auslösen (Lohn)

### Material per QR-Code nehmen und zurückgeben
1 MW · QR-Ausgabe prüfen (Geld) · 2 MW · QR-Rückgabe prüfen (Geld) · 3 MW · Lagerbestand, Nachbestellung (Geld)

### Material- und PSA-Bestellung
1 MW · Bestand prüfen (Geld) · 2 MW · bestellen (Geld) · 3 MW · Wareneingang (Geld) · 4 VW · Lieferantenrechnung in Lexoffice · 5 VW · Rechnungsprüfung · 6 AD · Zahlung (Geld)

### Mietmaterial: Anmietung bis Rückgabe
1 EL (Sicherung) · Bedarf melden (Geld) · 2 MW · anmieten (Geld) · 3 MW · zurückgeben (Geld) · 4 MW · Rückgabe bestätigen, Kosten (Geld) · 5 VW · Mietrechnung in Lexoffice · 6 AD · Kosten zuordnen, Zahlung (Geld)

### Mitarbeitergespräch oder sonstiger Antrag
1 VW · Antrag aufnehmen, Termin GF · 2 EL · Termin mit dem Einsatz abstimmen · 3 VW · Ergebnis dokumentieren, antworten

### Monatliche Tankkontrolle
1 LN · Verbrauch je Fahrzeug · 2 LN · Kilometerstände abgleichen · 3 LN ★ · Fahrtkosten mit EL abwägen · 4 EL · Einsatzplanung anpassen · 5 AD · Tankkosten je Baustelle (Geld)

### Monatliche Umsatzsteuer und BWA
1 LN · Tankbelege für Lexoffice · 2 VW · Eingangsrechnungen, USt-VA vorprüfen · 3 AD · Ausgangsrechnungen in Lexoffice · 4 VW · USt-VA prüfen, BWA anfordern

### Monatsabschluss Stunden und Lohn (Lohn — le jumeau n'exécute rien ici)
1 EL ★ · Einsatztabelle des Monats abschließen · 2 LN · Schichtverfolgung und LN abgleichen · 3 LN · Rückzahlungen/Lohnabzüge aus Tank melden · 4 LB · Stundenprüfung mit den Mitarbeitern · 5 LB · Lohnabrechnung, Monatsabschluss · 6 AD · Lohnzahlungen anweisen · 7 VW · Lohnjournal an den Steuerberater

### Nachtrag bei einem Projekt
1 EL · Mehrleistung melden · 2 PM · Nachträge erfassen · 3 LN ★ · LN und Nachweise beifügen · 4 PM · beim Kunden einreichen, GF · 5 PM · nachhalten, abrechnen · 6 LN · Ausgangsrechnungs-Tabelle · 7 AD · Nachtragsrechnung in Lexoffice

### Neueinstellung eines Mitarbeiters
1 LB · Vertrag (Lohn) · 2 VW · Stammdaten, SV-Anmeldung (Lohn) · 3 LB ⚠ · PSA bestellen (Lohn) · 4 MW · PSA und Material ausgeben · 5 LN · Unterkunft organisieren

### Neuer Auftrag: Angebot bis Baustellenstart
1 PM ★ · Angebot, Machbarkeit, Auftrag bestätigen · 2 EL (Sicherung) · Sicherungspläne · 3 FP · Fahrzeugbedarf · 4 LN · Unterkünfte buchen · 5 QM · Checkliste, Qualitätsvorgaben · 6 EL · Baustellenstart bestätigen · 7 QM · Erstkontrolle

### Nichtkonformität: Bewertung bis Abschluss
1 QM · bewerten, Maßnahmen · 2 EL · Maßnahme umsetzen · 3 EL (Sicherung) · Wirksamkeit prüfen · 4 QM · dokumentieren · 5 QM · Kundenbezug prüfen

### Offene Ausgangsrechnung: Verfolgung und Mahnung
1 AD · offene Posten · 2 PM · Kunden kontaktieren · 3 LN ★ · fehlende LN/Unterschrift · 4 AD · Zahlung oder Mahnung

### Panne, Schaden oder Unfall mit einem Fahrzeug
1 FP · aufnehmen, Ersatzfahrzeug · 2 EL · Ausfall in der Einsatzplanung · 3 MW ⚠ · Versicherung, Werkstatt (Geld) · 4 FP · Schuldfrage, Kfz-Kosten (Geld) · 5 LB · Lohnabzug (Lohn) · 6 VW · Rechnung in Lexoffice · 7 AD · Zahlung (Geld)

### Problem auf der Baustelle
1 EL · Meldung aufnehmen, klären · 2 EL (Sicherung) · vor Ort klären, Sicherung anpassen · 3 EL · Lösung umsetzen, antworten

### Problem in der Unterkunft
1 LN · Meldung, Vermieter · 2 EL · Einsatz der Betroffenen prüfen · 3 VW ⚠ · (titre absent) · 4 LN · erledigen, antworten · 5 LB · Lohnabzug bei Schaden (Lohn)

### Projekt-Controlling: Budget, Soll/Ist, Rentabilität
1 PM · Budget, Soll/Ist · 2 EL ★ · Ist-Stunden, Einsätze je Projekt (Lohn) · 3 AD · Kosten/Erlöse je Baustelle (Geld) · 4 PM · Abweichungen, Nachträge · 5 AD · Rentabilität an die GF (Geld)

### Prozess verbessern (App, Tabellen, Vorlagen)
1 QM · Verbesserung beschreiben · 2 AD · App und Excel umsetzen · 3 QM · (titre absent)

### QM-Jahresbewertung
1 QM · Kennzahlen sammeln · 2 QM · Jahresauswertung · 3 QM · Ziele der GF vorschlagen · 4 QM · Vorlagen freigeben

### Qualitätsprüfung und Ecota-Nachweis
1 QM · Baustellencheck planen · 2 EL (Sicherung) ★ · Baustellencheck durchführen · 3 EL · Mängel beheben · 4 VW · Schulungsnachweise prüfen · 5 QM · Ecota-Zertifikat pflegen

### Schicht-Tausch zwischen zwei Mitarbeitern
1 EL ★? · Tausch prüfen, im Plan umsetzen · 2 FP · Fahrzeugzuordnung · 3 LN · Belegung Unterkunft · 4 LN · Schichtverfolgung und LN-Zuordnung

### Schreiben oder Bescheid des Finanzamts
1 PM · Schreiben aufnehmen, Frist · 2 AD · Unterlagen bereitstellen · 3 PM · prüfen, Vorschlag an die GF · 4 PM · Einspruch oder Zahlung · 5 AD · Steuerzahlung abgleichen

### Sicherungsplan: Planung, Vier-Augen-Prüfung und Betra
1 EL (Sicherung) · Pläne erstellen · 2 EL · Planprüfung (Vier-Augen) · 3 EL (Sicherung) · Betra-Antrag · 4 EL (Sicherung) · Einweisung · 5 QM · im Nachweis-Paket ablegen

### Storno einer Ausgangsrechnung
1 PM · Storno prüfen · 2 LN · Ausgangsrechnungs-Tabelle · 3 LN ★ · LN und Einsatztabelle anpassen · 4 LN · korrigierte Rechnung · 5 AD · Storno in Lexoffice · 6 VW · Steuerberater informieren

### Strafzettel bearbeiten
1 VW · Brief erfassen (Geld) · 2 FP · Fahrer ermitteln (Geld) · 3 EL · Fahrer am Tattag bestätigen · 4 VW · Anhörungsbogen (Geld) · 5 LB · Bußgeld erstatten/abziehen (Lohn) · 6 AD · Zahlung (Geld)

### Tankanfrage eines Mitarbeiters bis zur Buchung
1 LN · Tankanfragen prüfen · 2 LN · Tankbeleg prüfen · 3 VW · Tankrechnung in Lexoffice · 4 AD · Zahlung abgleichen (Geld)

### Tankbeleg fehlt
1 LN · Beleg anmahnen · 2 EL · Fahrten am Tanktag bestätigen (Geld) · 3 LN · Belegverlust, Abzug vorschlagen (Lohn) · 4 LB · Tank-Abzug entscheiden (Lohn) · 5 AD · in der Kontoführung abgleichen (Geld)

### Unterkunft für eine Baustelle
1 EL · Bedarf melden · 2 LN ★ · Tankgeld oder Unterkunft · 3 LN · suchen und buchen · 4 LN · Mietverträge, Kaution · 5 LN · Belegung · 6 LN · Unterkunft mitteilen · 7 VW · Rechnung in Lexoffice · 8 AD · Zahlung (Geld)

### Unterweisung und Schulung
1 QM · Schulungsbedarf · 2 VW · planen, ankündigen · 3 EL · Teilnehmer freistellen · 4 VW · Zertifikat in der Akte · 5 QM · Wirksamkeit, Ecota

### Urlaubsantrag eines Mitarbeiters (Lohn — le jumeau n'exécute rien ici)
1 VW · Antrag prüfen, vorlegen · 2 EL ⚠ · mit dem Wochenplan abgleichen, Ersatz · 3 VW · Entscheidung eintragen, informieren · 4 LB · für die Lohnabrechnung vermerken

### Vom Einsatz zur Rechnung
1 EL ★ · Einsatztabelle aktualisieren · 2 LN · Schichtverfolgung, LN pflegen · 3 LN · LN verarbeiten, Eingang eintragen · 4 PM · Rechnung schreiben · 5 LN · Ausgangsrechnungs-Tabelle · 6 LN · RE-Haken im Plan · 7 AD · in Lexoffice, Zahlung verfolgen · 8 VW · Rechnungen an den Steuerberater

### Vorschussantrag eines Mitarbeiters (Lohn)
1 LB · prüfen, entscheiden · 2 AD · auszahlen, erfassen · 3 LB · in der Lohnabrechnung verrechnen

### Wochenplan senden und Bestätigungen
1 EL · senden, Bestätigungen nachhalten · 2 FP · Fahrzeugbedarf · 3 LN · Unterkunftsbedarf · 4 MW · Materialvorbereitung · 5 LN · Schichtverfolgung (Anruf, Ankunft)

## 7. Après validation

- La propriétaire répond à Q1–Q4 et corrige la liste ★ / ⚠.
- M3 fait développer : étape multi-profils (parties), distribution à tous les membres du profil, clôture quand toutes les parties sont faites, relances par profil. Rien en prod avant tests.
- Lohn et Geld : niveaux inchangés.
