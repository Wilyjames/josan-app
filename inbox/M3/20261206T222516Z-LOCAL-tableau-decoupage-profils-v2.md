# Découpage des Abläufe par profil Cockpit — version 2 (à valider)

06.12.2026 — préparé par LOCAL-Z. Sources lues à l'écran : « Digitaler Zwilling » (catalogue des 251 étapes, Ablaufvorlagen, Stammdaten Tagesbericht → Aufgaben et Zuordnungen), liste des profils Cockpit (« Mein Konto »), et les corrections de la propriétaire. Aucun changement fait dans l'app. Aucun nom de personne.

## 1. Décisions déjà prises (propriétaire)

- **Q1** : la partie d'un profil va à **tous les membres du profil Cockpit**.
- **Q2** : les parties d'une même étape se font **en parallèle** ; l'étape est close quand toutes les parties sont faites.
- **Corrections du 06.12** :
  - Einsätze et heures réelles (Ist-Stunden) → **Lohnbuchhaltung**.
  - Unterkunft → profil **Unterkunft**.
  - Nachtrag → **LN-Management + Einsatzleitung + Projektmanager**.
  - Material → **Materialwirtschaft**.
  - Commande PSA → **Verwaltung**.
  - Krankmeldung → **Teamleiter + Verwaltung**.
  - Fahrzeug-Anmeldung, TÜV, Wartung → **Fuhrpark**.
  - Urlaub → **Einsatzleitung + Teamleiter + Lohnbuchhaltung**.
  - Ausschreibung → **Projektmanager**.
  - **Sicherungsplan : pas encore un passage obligé avant la planification** → les étapes Sicherungsplan ne bloquent pas la planification ; elles courent en parallèle.
- Lohn et Geld : niveaux inchangés (≤ 1). Seul le découpage change.

## 2. Profils Cockpit (comptes de l'app)

| Code | Profil Cockpit |
|---|---|
| EL | Einsatzleitung |
| TL | Teamleiter |
| LN | LN-Management |
| KS | Kraftstoff |
| UK | Unterkunft |
| FG | Fahrgemeinschaft |
| FP | Fuhrpark |
| MW | Materialwirtschaft |
| VW | Verwaltung |
| LB | Lohnbuchhaltung |
| PM | Projektmanager |
| QM | Qualitätsmanagement |
| ST | Statistiker |
| AD | Administrator |
| GF | Geschäftsführung (décide, n'exécute pas de partie) |

(Sakra et Mitarbeiter : exécutants terrain, pas de partie dans les Abläufe.)

## 3. Lien Tagesbericht → profil Cockpit

Les fonctions du jumeau mélangent parfois deux profils. Chaque **Aufgabe du Tagesbericht** est rattachée ici à **un** profil :

| Fonction du jumeau | Aufgaben du Tagesbericht | → Profil |
|---|---|---|
| Einsatzleitung | Einsatztabelle – Baustellen-Einträge · Baustelle disponieren · Baustelle verfolgen · Wochenplan senden, Bestätigungen · Abwesenheiten und Ersatz einplanen · Planprüfung Sicherungspläne (Vier-Augen) | EL |
| Sicherung & Baustellenkoordination | Sicherungspläne · Baustelle koordinieren · Baustellencheck · Baustellencheckliste · Betra-Antrag | EL |
| LN & Ausgangsrechnung | LN pflegen · Brücke EL–Rechnungswesen · Einsatz-T. – Pflege (LN–RN) · Schichtverfolgung · LN-Anforderungen · RE-Haken | LN |
| Tank & Leistungsnachweise — partie LN | Aktuelle LN verarbeiten · Alte LN nachsuchen · Einsatztabelle mit LN-Eingang · Rechnung · Storno | LN |
| Tank & Leistungsnachweise — partie Tank | Tankbelege Lexoffice · Tankverlauf · Tankanfragen · Tankbelege prüfen · Fehlende Belege · Rückzahlung/Lohnabzug vorschlagen · Tankkarte/Tankfreigabe · Tankgeld oder Unterkunft | KS |
| Rechnung & Unterkunft — partie Rechnung | Rechnung vorbereiten/schreiben · Ausgangsrechnungs-Tabelle · Storno | LN |
| Rechnung & Unterkunft — partie Unterkunft | Unterkunft · Unterkunftsbedarf · suchen und buchen · Belegung · Mietverträge, Kaution · Probleme · Auszug · Leerstand | UK |
| Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeuganfragen · Übernahme · Rückgabe · Pannen, Schäden, Bußgelder · Fahrzeugbedarf Wochenplan · Führerscheine · Kfz-Kosten | FP |
| — idem | Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen | FG (+FP) |
| Lager & Fuhrpark — partie Fuhrpark | Fuhrpark – Anmeldung, TÜV, Wartung · Autoversicherung · Inventur Fahrzeuge | FP |
| Lager & Fuhrpark — partie Lager | Lagerbestand · Materialbestellung | MW |
| Materialvorbereitung & Baustellenlogistik | Materialvorbereitung · Ausgabe & Rücknahme · PSA ausgeben · Inventur · QR · Verlust/Defekt · Mietmaterial | MW |
| Personal & Lohn | Verträge · Lohnabrechnungen · Stundenprüfung · Niquelle · Auslagenerstattung · Vorschuss · Lohnabzüge · Endabrechnung | LB |
| — idem | **PSA & Materialbestellung** | **VW** (correction) |
| Verwaltung & Versicherungen | Führerschein & Schulung · Strafzettel · Sozialversicherung · Lageraushilfe · Anträge (Urlaub, Krankmeldung, Gespräch) · Unfallanzeige BG · Nachweise · Unterweisungen · Austritt Abmeldung | VW |
| — idem, Anträge Urlaub / Krankmeldung | (voir corrections) | + TL |
| Steuer & Rechnungsprüfung · Bilanz & Eingangsrechnungen | Steuerberater · Rechnungsprüfung · Bilanz · USt-VA · Lexoffice Eingangsrechnungen · Partner | VW |
| Buchhaltung & Digitalisierung | Lexoffice · E-Mail · Kontoführung · Steuerberater · App/Excel · Cockpit-Programmierung · Zahlungen · Zuordnung Ausgangsrechnungen · Verfolgung Ausgangsrechnungen · Konten in der App | AD |
| — idem | Statistik · Kosten- und Erlös-Zuordnung je Baustelle | ST |
| Rechnungswesen | Rechnung · Angebot · Ansprechpartner · Nachträge · Storno · Budget Soll/Ist · Machbarkeit | PM |
| Projektmanagement, Altlasten & Steuern | Projekt · Altlasten · Steuern · Statusbericht | PM |
| Ausschreibungen & QM — partie Ausschreibung | Ausschreibungen · Projektleiter · Vergabeportale · Eignungsnachweise · Angebotsunterlagen | PM |
| Ausschreibungen & QM — partie QM | QM-Standards · Vorgaben/Kundenanforderungen · Verbesserungen · QM-Bewertung | QM |
| QM & Nachhaltigkeit | Prozessautomatisierung · Ecota · Nachhaltigkeit · Nichtkonformitäten · Audit-Probe · QM-Freigabe | QM |

## 4. Découpage précis — chaque étape, chaque profil

Notation : `n. étape → PROFIL` ; ★ = plusieurs profils en parallèle, avec la partie de chacun. *(corr.)* = changement par rapport à l'app d'aujourd'hui.

### Ablauf eines Nachweises: Erneuerung
1. Dokument beim Mitarbeiter anfordern → VW
2. Schichten bis zur Erneuerung absichern → EL
3. Dokument prüfen und freigeben → VW
4. Nachweis für Audit und Ecota ablegen → QM

### Altfall: Klärung eines offenen Altfalls
1–3. aufnehmen · der GF vorlegen · umsetzen und abschließen → PM

### Arbeitsunfall eines Mitarbeiters
1. ★ **TL** : Unfall vor Ort melden · **EL** : Baustelle und Ersatz sichern
2. Unfallort prüfen, Sicherung anpassen → EL
3. Verbandbuch, Unfallanzeige BG → VW
4. als Nichtkonformität bewerten → QM
5. Ausfallzeit für den Lohn → LB

### Audit-Probe und Nachweis-Paket
1. ★ **LN** : fehlende LN nachreichen · **QM** : Nachweis-Paket zusammenstellen

### Auslagenerstattung eines Mitarbeiters
1. Antrag und Beleg aufnehmen → VW
2. Auslage dem Einsatz zuordnen → EL
3. mit der Lohnabrechnung erstatten → LB
4. Beleg in Lexoffice → VW
5. Zahlung erfassen → AD

### Ausschreibung: Bekanntmachung bis Angebotsabgabe *(corr. : PM)*
1. Vergabeportale sichten, Fristen erfassen → PM *(corr.)*
2. ★ Machbarkeit : **PM** Zeitraum, Kalkulation · **EL** Personal · **FP** Fahrzeuge
3. Sicherungskonzept skizzieren → EL
4. Angebot kalkulieren → PM
5. interne Vorgaben und Kundenanforderungen prüfen → QM
6. Angebotsunterlagen, fristgerechte Abgabe → PM *(corr.)*

### Austritt eines Mitarbeiters
1. ★ **LB** : Kündigung, Austrittsdatum · **VW** : Personalakte
2. aus der Einsatzplanung nehmen, Ersatz → EL
3. Fahrzeugrückgabe → FP
4. Material und PSA zurücknehmen → MW
5. Auszug aus der Unterkunft → UK *(corr.)*
6. offene Tankbelege, Rückzahlungen → KS *(corr.)*
7. SV abmelden, Akte archivieren → VW
8. Endabrechnung, Arbeitspapiere → LB

### Auszug aus einer Unterkunft und Kündigung
1–3. Belegung beenden · Auszug, Schlüssel, Schäden · Kündigung, Kaution → UK *(corr.)*
4. Schlussrechnung der Unterkunft in Lexoffice → VW
5. Kaution und Zahlungen abgleichen → AD

### Baustellenende
1. Baustellenende in der Einsatztabelle → EL
2. Fahrzeugrückgabe der Baustelle → FP
3. Schlussrechnung vorbereiten und schreiben → LN
4. Baustellendokumentation archivieren → QM

### Eingangsrechnung bis Zahlung
1. Eingangsrechnung in Lexoffice, Partner → VW
2. Rechnungsprüfung → VW
3. Zahlung erfassen → AD

### Einzug eines Mitarbeiters in eine Unterkunft
1. Bett suchen, zuweisen → UK *(corr.)*
2. Adresse, Schlüssel, Hausregeln senden → UK *(corr.)*
3. ★ **FG** : Fahrgemeinschaft ab der Unterkunft · **FP** : Fahrzeug

### Fahrer einer Fahrgemeinschaft fällt aus
1. ★ **FG** : neuen Fahrer bestimmen, Mitfahrer informieren · **FP** : Fahrzeug
2. Fahrzeug an den neuen Fahrer übergeben → FP
3. Tankfreigabe umstellen → KS *(corr.)*

### Fahrzeug nehmen
1–3. Anfrage, Übernahme, Fahrzeug im Plan → FP
4. Tankkarte und Tankfreigabe → KS *(corr.)*

### Fahrzeug zurückgeben
1. Rückgabe prüfen → FP
2. Tankstand abgleichen → KS *(corr.)*
3. Fahrzeug im Plan freigeben → FP

### Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung *(corr. : FP)*
1–3. TÜV/Wartung terminieren · Versicherung · Fahrten bis zum TÜV absichern → FP *(corr.)*
4. Kfz-Kosten erfassen → FP
5. Rechnung in Lexoffice → VW
6. Zahlung erfassen → AD

### Führerschein: Kontrolle und Erneuerung
1. Führerscheine kontrollieren → FP
2. Nachweis in der Personalakte → VW
3. ★ **FP** : Ersatzfahrer bestimmen · **EL** : betroffene Schichten umplanen

### Großprojekt: Wochenstand und Steuerung
1. ★ **PM** : Wochenstand · **EL** : Termine und Mengen der Baustelle
2. Budget, Soll/Ist → PM
3. Statusbericht an die GF → PM

### Jahresabschluss und Bilanz
1. Inventur Lager → MW
2. Inventur Fahrzeuge und Anlagen → FP *(corr.)*
3. Inventarliste, Unterlagen → VW
4. Konten abstimmen → AD
5. Bilanz mit dem Steuerberater → VW
6. Jahressteuererklärungen → PM

### Krankmeldung oder Absage *(corr. : TL + VW)*
1. ★ **TL** : Krankmeldung aufnehmen · **VW** : erfassen, AU anfordern · **EL** : Ersatz einplanen
2. Nachweise des Ersatzes prüfen → VW
3. Kunden informieren → EL
4. Abwesenheit für die Stundenprüfung → LB

### Leistungsnachweis: Anforderung bis Eingang
1–3. Anforderungen · anmahnen, Unterschrift · verarbeiten, Einsatztabelle → LN
4. ★ Abweichungen LN / Einsatztabelle : **LN** LN-Seite · **EL** Einsatz bestätigen
5. alte LN nachsuchen → LN

### Material nicht erhalten, verloren oder defekt
1. Meldung prüfen → MW
2. ★ **EL** : Ersatzmaterial für die Baustelle anfordern · **MW** : bereitstellen
3. Verlust buchen, Defekt erledigen → MW
4. Lohnabzug prüfen → LB
5. Materialbestellung für den Ersatz → MW *(corr. : heute QM, Schutz Lohn → Schutz Geld)*

### Material per QR-Code
1–3. → MW

### Material- und PSA-Bestellung
1. Bestand prüfen, Bedarf melden → MW
2. ★ bestellen : **MW** Material · **VW** PSA *(corr.)*
3. Wareneingang → MW
4. Lieferantenrechnung in Lexoffice → VW
5. Rechnungsprüfung → VW
6. Zahlung → AD

### Mietmaterial: Anmietung bis Rückgabe
1. Bedarf melden → EL
2–4. anmieten · zurückgeben · Rückgabe bestätigen, Kosten → MW
5. Mietrechnung in Lexoffice → VW
6. ★ **ST** : Kosten der Baustelle zuordnen · **AD** : Zahlung erfassen

### Mitarbeitergespräch oder sonstiger Antrag
1. Antrag aufnehmen, Termin GF → VW
2. Termin mit dem Einsatz abstimmen → EL
3. Ergebnis dokumentieren, antworten → VW

### Monatliche Tankkontrolle
1. Verbrauch je Fahrzeug → KS *(corr.)*
2. ★ **KS** : Tankverlauf · **FP** : Kilometerstände der Übergabeprotokolle
3. ★ Tankgeld oder Unterkunft : **KS** Tankkosten · **UK** Unterkunftskosten · **EL** Entscheidung Einsatz
4. Einsatzplanung anpassen → EL
5. Tankkosten je Baustelle → ST *(corr.)*

### Monatliche Umsatzsteuer und BWA
1. Tankbelege für Lexoffice → KS *(corr.)*
2. Eingangsrechnungen, USt-VA vorprüfen → VW
3. Ausgangsrechnungen in Lexoffice → AD
4. USt-VA prüfen, BWA → VW

### Monatsabschluss Stunden und Lohn (Lohn — niveau inchangé)
1. ★ Einsatztabelle des Monats abschließen :
   **LB** : Einsätze et Ist-Stunden prüfen und abschließen *(corr.)* ·
   **EL** : Baustellen-Einträge des Monats vollständig ·
   **LN** : LN-Eingang im Monat eingetragen
2. Schichtverfolgung und LN abgleichen → LN
3. Rückzahlungen und Lohnabzüge aus Tank melden → KS *(corr.)*
4. Stundenprüfung mit den Mitarbeitern → LB
5. Lohnabrechnung, Monatsabschluss → LB
6. Lohnzahlungen anweisen und abgleichen → AD
7. Lohnjournal an den Steuerberater → VW

### Nachtrag bei einem Projekt *(corr. : LN + EL + PM)*
1. ★ **EL** : Mehrleistung melden (Menge, Fotos) · **LN** : LN der Mehrleistung
2. Nachträge erfassen und prüfen → PM
3. ★ **LN** : LN und Nachweise beifügen · **EL** : bestätigen
4. beim Kunden einreichen, der GF vorlegen → PM
5. Entscheidung nachhalten und abrechnen → PM
6. Ausgangsrechnungs-Tabelle → LN
7. Nachtragsrechnung in Lexoffice → AD

### Neueinstellung eines Mitarbeiters
1. Vertrag → LB
2. Stammdaten, SV anmelden → VW
3. PSA bestellen → VW *(corr.)*
4. PSA und Material ausgeben → MW
5. Unterkunft organisieren → UK *(corr.)*
6. *(nouveau ?)* Konto in der App einrichten → AD

### Neuer Auftrag: Angebot bis Baustellenstart
1. ★ **PM** : Angebot, Auftrag bestätigen · **EL** : Machbarkeit Personal
2. Sicherungspläne, Baustelle koordinieren → EL — *ne bloque pas la planification (corr.)*
3. Fahrzeugbedarf → FP
4. Unterkünfte buchen → UK *(corr.)*
5. Checkliste, Qualitätsvorgaben → QM
6. Baustellenstart bestätigen → EL
7. Erstkontrolle → QM

### Nichtkonformität
1. bewerten → QM · 2. umsetzen → EL · 3. Wirksamkeit prüfen → EL · 4. abschließen → QM · 5. Kundenbezug → QM

### Offene Ausgangsrechnung
1. offene Posten → AD
2. Kunden kontaktieren → PM
3. ★ **LN** : fehlende LN · **EL** : fehlende Unterschrift der Baustelle
4. Zahlung oder Mahnung → AD

### Panne, Schaden oder Unfall mit einem Fahrzeug
1. aufnehmen, Ersatzfahrzeug → FP
2. Ausfall in der Einsatzplanung → EL
3. Versicherung, Werkstatt → FP *(corr.)*
4. Schuldfrage, Kfz-Kosten → FP
5. Lohnabzug → LB
6. Rechnung in Lexoffice → VW
7. Zahlung → AD

### Problem auf der Baustelle
1. ★ **TL** : Meldung aufnehmen · **EL** : klären
2. vor Ort klären, Sicherung anpassen → EL
3. Lösung umsetzen, antworten → EL

### Problem in der Unterkunft
1. Meldung, Vermieter → UK *(corr.)*
2. Einsatz der Betroffenen prüfen → EL
3. (titre absent du catalogue) → VW
4. erledigen, antworten → UK *(corr.)*
5. Lohnabzug bei Schaden → LB

### Projekt-Controlling
1. Budget, Soll/Ist → PM
2. ★ Ist-Stunden und Einsätze je Projekt : **LB** Ist-Stunden *(corr.)* · **EL** Einsätze
3. Kosten- und Erlös-Zuordnung je Baustelle → ST *(corr.)*
4. Abweichungen, Nachträge → PM
5. Rentabilität an die GF → ST *(corr.)*

### Prozess verbessern
1. beschreiben → QM · 2. App und Excel umsetzen → AD · 3. freigeben → QM

### QM-Jahresbewertung
1–4. → QM

### Qualitätsprüfung und Ecota-Nachweis
1. planen → QM
2. ★ Baustellencheck : **EL** durchführen · **QM** begleiten, auswerten
3. Mängel beheben → EL
4. Schulungsnachweise → VW
5. Ecota-Zertifikat → QM

### Schicht-Tausch
1. Tausch prüfen, im Plan umsetzen → EL
2. ★ **FP** : Fahrzeug · **FG** : Fahrgemeinschaft
3. Belegung der Unterkunft → UK *(corr.)*
4. Schichtverfolgung, LN-Zuordnung → LN

### Schreiben des Finanzamts
1. aufnehmen, Frist → PM · 2. Unterlagen → AD · 3. prüfen, Vorschlag GF → PM · 4. umsetzen → PM · 5. Steuerzahlung abgleichen → AD

### Sicherungsplan — *pas un préalable à la planification (corr.)*
1. erstellen → EL · 2. Vier-Augen-Prüfung → EL (autre personne du profil) · 3. Betra → EL · 4. Einweisung → EL · 5. im Nachweis-Paket ablegen → QM

### Storno einer Ausgangsrechnung
1. prüfen, erstellen → PM
2. Ausgangsrechnungs-Tabelle → LN
3. ★ **LN** : LN anpassen · **EL** : Einsatztabelle anpassen
4. korrigierte Rechnung → LN
5. in Lexoffice → AD
6. Steuerberater → VW

### Strafzettel
1. erfassen → VW · 2. Fahrer ermitteln → FP · 3. Fahrer am Tattag bestätigen → EL · 4. Anhörungsbogen → VW · 5. erstatten oder abziehen → LB · 6. Zahlung → AD

### Tankanfrage bis zur Buchung
1–2. prüfen, freigeben, Beleg prüfen → KS *(corr.)* · 3. Lexoffice → VW · 4. Zahlung abgleichen → AD

### Tankbeleg fehlt
1. anmahnen → KS *(corr.)* · 2. Fahrten am Tanktag bestätigen → EL · 3. Belegverlust, Abzug vorschlagen → KS *(corr.)* · 4. Abzug entscheiden → LB · 5. abgleichen → AD

### Unterkunft für eine Baustelle
1. Bedarf melden → EL
2. ★ Tankgeld oder Unterkunft : **KS** · **UK**
3–6. suchen und buchen · Verträge, Kaution · Belegung · mitteilen → UK *(corr.)*
7. Rechnung in Lexoffice → VW
8. Zahlung → AD

### Unterweisung und Schulung
1. Bedarf → QM · 2. planen, ankündigen → VW · 3. Teilnehmer freistellen → EL · 4. Zertifikat in der Akte → VW · 5. Wirksamkeit → QM

### Urlaubsantrag (Lohn — niveau inchangé) *(corr. : EL + TL + LB)*
1. Antrag prüfen und vorlegen → TL *(corr. ; aujourd'hui VW)*
2. mit dem Wochenplan abgleichen, Ersatz → EL
3. Entscheidung eintragen, informieren → TL *(corr. ; aujourd'hui VW)*
4. für die Lohnabrechnung vermerken → LB

### Vom Einsatz zur Rechnung
1. ★ Einsatztabelle aktualisieren : **EL** Einsatz · **LN** Schichtverfolgung
2–3. LN pflegen · LN verarbeiten → LN
4. Rechnung schreiben → PM
5–6. Ausgangsrechnungs-Tabelle · RE-Haken → LN
7. Lexoffice, Zahlung verfolgen → AD
8. Rechnungen an den Steuerberater → VW

### Vorschussantrag (Lohn)
1. prüfen → LB · 2. auszahlen → AD · 3. verrechnen → LB

### Wochenplan senden und Bestätigungen
1. senden, Bestätigungen → EL
2. ★ **FP** : Fahrzeugbedarf · **FG** : Fahrgemeinschaften
3. Unterkunftsbedarf → UK *(corr.)*
4. Materialvorbereitung → MW
5. Schichtverfolgung → LN

## 5. Points encore ouverts

1. **Urlaub** : Verwaltung sort-elle complètement (étapes 1 et 3 → Teamleiter) ?
2. **Rechnung schreiben** (Baustellenende 3, Storno 4, Vom Einsatz 4) : LN ou Projektmanager ? Aujourd'hui les deux fonctions ont la tâche.
3. **Neueinstellung** : ajouter l'étape « Konto in der App einrichten » (Administrator) ?
4. **Problem in der Unterkunft · 3.** : titre absent du catalogue — à compléter.
5. Liste des membres de chaque profil : la page « Mein Konto → Team & Rollen » ne s'est pas chargée (erreurs 409). Le code devra prendre les membres depuis les comptes Cockpit, pas depuis le Vertretungsplan.

## 6. Pour M3 (code)

- Une étape = 1..n **parties**, une par profil Cockpit ; chaque partie va à **tous** les membres du profil ; parties **en parallèle** ; étape close quand toutes les parties sont faites.
- Relances par partie (1 / 2 / 3 / 5 jours ouvrés), puis Leitung, puis GF.
- Les tâches du Tagesbericht gardent leur fonction, mais chaque Aufgabe porte son profil Cockpit (tableau § 3).
- Sicherungsplan : aucune dépendance bloquante vers la planification.
- Lohn et Geld : niveaux inchangés.
