# BUSINESS-AUDIT 2026-10-30 · GESAMT (Bereiche 01–40)

K3-AUDIT-GESAMT · Auftrag #20 6517617715 (Korrektur 6517627775) · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur Docs, nur lesend.
Quellen:
- `GESAMT-K3.md` (Bereiche 01–20, Konto 3);
- `GESAMT-K4.md` (Bereiche 21–40, Konto 4, `audit/business-gesamt-k4` @ `87ab9d3f6`);
- die 39 Einzeldateien in diesem Ordner.

Verweise: `NN-Befund` zeigt auf eine Einzeldatei (z. B. `13-H1`). `G<n>` zeigt auf die deduplizierte Liste in `GESAMT-K4.md` §3. `W1-x` zeigt auf ein Paket in `GESAMT-K3.md`.

**Nachtrag 30.10.:** Bereich 32 (Boot-Messung aller 16 Rollen, `audit/business-32` @ `2655e3ab5`) liegt jetzt als `32-boot-messung.md` in diesem Ordner. Er hat 0 blockierende, 3 hohe, 2 mittlere und 3 kleine Befunde und bestätigt § 7:
- MA auf 390 px kalt 5,26 s, warm 3,94 s.
- Dispo-Rollen auf 390 px warm 3,1–3,6 s, also über 3 s; nur `qm` liegt mit 2,95 s darunter.
- Desktop: alle Rollen kalt ≈ 4 s, warm ≤ 2,5 s.

Alle Lücken samt Paketen führt `LUECKEN-STAND.md`.

## 1. Gesamturteil

**Mit Einschränkungen.** Jede der 16 Rollen kann ihre tägliche Arbeit in Prod erledigen. Keine Rolle verliert ein Arbeitsmittel, das es nur in der Demo gibt (40).

- **Einziger blockierender Befund:** In Prod gibt es keinen Erlös, also auch keine Marge und keine Rentabilität (G1, 23).
- **Vollständig ist die Arbeit nicht überall:**
  - Es gibt keine Quartalsbilanz (G16).
  - Sackgassen (je eine Aufzählung in § 4):
    - AU nachreichen;
    - abgelehntes Dokument;
    - zweite NK-Meldung;
    - Nachtrag ohne Storno;
    - Reparatur-Freigabe;
    - LnwTab bei ungeregeltem Kunden;
    - Glocke „Krank im Urlaub“ für Lohn.
  - Offline sieht der MA nach einem Kaltstart keinen Plan (G35).
- **Schnell ist sie nicht:**
  - Jede Rolle lädt vor dem ersten Klick ≈ 2 MB gz.
  - Der MA wartet auf 390 px 4,7–6,7 s, auf Slow 4G 13,7 s (01-B1, G33, G34).
  - `state:dokumente` (3,7–11,9 MB) wird bei Unterschrift, Postfach, Checkliste und jeder fremden Schreibung ganz gelesen. Das ist die Hauptursache des Egress (G2, G3, 13-H1, 14-H1).
- **Richtig ist sie nicht überall:**
  - Geld: Büro-Lohn ohne Plausibilität (16-H1/H2/H3); Sätze kippen rückwirkend (17-H1); unbekannter Lohn zählt als 0 € (G15).
  - Urlaub: Jahreswechsel ungelöst, **Frist 01.01.2027** (18-H1/H4); „Urlaub/J.“ still wirkungslos (19-H2).
- **Datenschutz:**
  - Prod-Sicherungen mit Personendaten im Repository (19-H1).
  - Die MA-Sitzung liest fremde Daten (01-B3, 03-H3, 08-B3, G39).
  - Spiegel und Sitzung bleiben beim Kontowechsel liegen (G31, G32).
- **Fehler:** Lesefehler erscheinen als leere Liste, Fehlertexte roh oder englisch (G6, G7, Muster G in K3).

## 2. Zahlen

| | blockierend | hoch | mittel | klein | Summe |
|---|---:|---:|---:|---:|---:|
| K3 (01–20, 20 Berichte) | 0 | 47 | 102 | 87 | 236 |
| K4 (21–40, 19 Berichte, ohne 32) | 1 | 48 | 87 | 87 | 223 |
| **Gesamt (39 Berichte)** | **1** | **95** | **189** | **174** | **459** |

Die Zahlen gelten **vor der Deduplizierung**. Nach Deduplizierung nennt K4 1 blockierenden und 43 hohe Befunde (G1–G44). In K3 decken sich etwa 8 hohe Befunde (z. B. 01-B3 = 03-H3, 13-H1 ≈ 14-H1). Zwischen K3 und K4 überschneiden sich etwa 10 Themen (§ 3). Grob bleiben **≈ 80 eigenständige hohe Befunde**.

| Urteile | Bereiche |
|---|---|
| nein | 23 Statistik (Rentabilität), 27 Quartal und Bilanz |
| mit Einschränkungen | alle übrigen 37 |
| ausstehend | 32 Boot-Messung |

## 3. Querschnitt: Konto 3 und Konto 4 sehen dieselben Ursachen

| Thema | K3 | K4 | Ein Fix |
|---|---|---|---|
| Voll-Lesung `state:dokumente` und Köpfe | 13-H1, 14-H1, 12-8, 13-K3 | G2, G3 (33, 28) | `VERSIONS_GEPRUEFT` sofort (W1-c), D2 umlegen, Köpfe-Delta über `zuErgaenzen` |
| Server liefert der MA-Sitzung mehr als nötig | 01-B3, 03-H3, 08-B3, 03-M3 | G39 (38), G32 | MA-Projektion Phase 2: zuerst `conf2/conf/ist`, `unterkunft`, `dispomsgs`, `notifv2`, `file:dokp-*` |
| Masken nur im Client, Lohn für Leserollen | 10-M1 (0,00 € bei TL/QM), 15-M5 | G10, G40, G5 | Serverseitig maskieren oder projizieren, ohne Recht zu entziehen |
| Lesefehler = leer, Sperre fail-open | 08-B1, 09-M3, 14-H3, 17-M4, 17-M5, 20-K4 | G6 (37), G35 | `quelleFehltMelden`, `<Empty>`-Variante „nicht geladen“, Sperrstand `unbekannt` |
| Rohe Fehlertexte, Englisch, Französisch | 01-B8, 04-6, 15-M1, 16-K1, 14-K1/K2 | G7 (489 Stellen) | Zentrale `fehlerKlartext(e)` |
| Erfolg vor dem Ergebnis | 03-H2, 04-2/3, 05-K2, 01-B2, 03-K5 | 35 #6 (Banner „nichts geht verloren“) | `await` vor Toast und Glocke, ehrlicher Offline-Text |
| Glocke: fehlt, doppelt, falsch | 01-B2, 18-H3, 09-M1, 12-4 | G8, G9, G27, G30 | Eine Quelle je Glocke; `glocke_senden` prüfen; Erinnerungen per Cron |
| Wächter im Browser statt am Server | 08-B2/B9, 10-M5, 07-B-04 | G27, G42 | Gate jetzt, Server-Cron später |
| Boot und Bundle | 01-B1, 03-M2, 05-H2, 01-B6 | G33, G34 (34) | `ma_schlank`, `rechte.js` in den Start-Chunk, `geteilt` zerlegen |
| Zukunft zählt als geleistet | 03-H1 (MA-Stunden) | G23 (Projekt-Ist) | Ist nur bis heute, Plan getrennt |
| Plan-Schreiben | 05-H1 (alle Wochen), 05-M3 | G41 (`plan:week:*` ohne Matrix), G36 (Rejeu) | Nur neue Woche schreiben, Matrix-Zeile, Rejeu mit Signal |
| Personen am Namen | 01-B3 (`<Woche>_<Name>`), 06-H1 (Adresse am Namen) | G43, G44 (39) | Bindung an `mitarbeiter_id`, Namensgleiche warnen |

## 4. Top 20 nach Wirkung (gesamt)

| # | Befund | Wirkung | Verweis | Aufwand | Welle |
|---|---|---|---|---|---|
| 1 | In Prod gibt es keinen Erlös (0 Zeilen Rechnungen): keine Marge, das Wirtschafts-Cockpit bleibt unvollständig. | **blockierend** · GF, Statistik | G1 (23 #1) | S (Prozess) + 1 h | 0 (Inhaber) |
| 2 | Zehn Prod-Sicherungen mit Personen-Stammdaten liegen im Repository. | Datenschutz | 19-H1 | 1 h; Historie = Inhaber | 1 |
| 3 | Die MA-Sitzung liest fremde Daten: Bestätigungen und Gründe, Ist-Zeiten, Unterkunft mit Miete und Namen, Dispo-Chat, Glocken, Personalakte (nicht-medizinisch). Der Spiegel bleibt nach einem Kontowechsel liegen. | Datenschutz | 01-B3, 03-H3, 08-B3, G39, G32, G38 | 1–1,5 PT (erste Projektionen) + 2 h + L | 1 / 3 |
| 4 | `state:dokumente` und Köpfe werden ganz gelesen: je Unterschrift ≈ 8 s auf der Baustelle, je fremder Schreibung in jedem Büro-Tab. Das sind 70–80 % des Egress. | Tempo + Egress | G2, G3, 13-H1, 14-H1 | ½ T + Schalter + M | 1 / 2 |
| 5 | Büro-Lohn: keine Obergrenze, Doppel-Tag, MA ohne Satz fehlt still im DATEV. | Geld | 16-H1, 16-H2, 16-H3 | 1 PT | 1 |
| 6 | Unbekannter Lohn zählt als 0 €: zu hohe Marge in CSV, PDF und Excel, grüner Chip im GF-Cockpit. Die Lohnkosten-Ablage hat für `lohn` keinen Schirm. | Geld/Entscheidung | G15, G14 | 3–5 h + 4–6 h | 1 / 2 |
| 7 | Stundensätze ohne Gültig-ab ändern gezahlte Monate rückwirkend. | Geld | 17-H1 | 1–2 PT | 2 |
| 8 | Urlaub-Jahreswechsel: kein Übertrag, verfallener Übertrag lebt auf, kein Jahreslauf. **Frist 01.01.2027.** | Urlaub aller MA | 18-H1, 18-H4 | 2–3 PT | 2 (vor Jahresende) |
| 9 | Urlaub still falsch: „Urlaub/J.“ wirkungslos, „Sonstiges“ bezahlt ohne Abzug, Genehmigen ohne Resturlaub. | Urlaub/Geld | 19-H2, 02-H2, 18-H2, 18-H3 | 1,5 PT | 1 |
| 10 | Lesefehler sehen aus wie „keine Einträge“ (nur 8 von 242 Abfragen zeigen einen Fehler). 489 Stellen zeigen rohe, oft englische Fehlertexte. | alle Rollen | G6, G7, K3 Muster G | 2 × 4–6 h | 1 |
| 11 | Boot: `rechte.js` zieht `geteilt` (1,14 MB) vor die Maske, die App-Hülle ist statisch 1,4 MB. `ma_schlank` ist in Prod aus. MA auf 390 px bis 6,7 s, Slow 4G 13,7 s. | Tempo, alle MA | G33, G34, 01-B1, 03-M2 | Schalter + 2–4 h + 8–12 h | 0 / 1 / 2 |
| 12 | Offline: MA-Kaltstart ohne Netz zeigt keinen Plan. Der Plan-Rejeu verliert still. Eine Krankmeldung mit Foto geht im Funkloch nicht raus. | MA, Disposition | G35, G36, 02-H3 | 3–4 h + 4–6 h + S–M | 1 / 2 |
| 13 | Glocken: Notfall, Problem und Absage ohne Glocke; Push nach der Auto-Abmeldung weg; Fristerinnerungen nie verschickt; jedes Konto kann jede Adresse beschellen; Server-Dubletten ohne Ziel. | Sicherheit + Vertrauen | 01-B2, G30, G27, G8, G9 | 1 PT + 2 h + 2–3 h + 3–4 h + 2–3 h | 1 |
| 14 | Rechte breiter als gezeigt: Postfach-Gesten für Kraftstoff, Fuhrpark, Lohn und Verwaltung; die EL liest Lohn ganz; `plan:week:*` schreibbar ohne `plan.write`; die Euro-Maske im Verlauf nur im Client; der PM löscht genehmigte Nachträge. | Rechte | 13-H2, G40, G41, G10, G25 | je S–M, alle mit Inhaber | 1 (nach Entscheid) |
| 15 | Sitzung auf geteilten Geräten: Die 25-min-Regel greift nach einem Neuladen nicht; zweites Konto auf derselben Fiche möglich. | Sicherheit | G31, G38 | 2–3 h + 2–3 h | 1 |
| 16 | Plan und Baustelle: „Woche anlegen“ schreibt alle Wochen; Umbenennen verschiebt die Adresse je Taste; Hinweise springen über `wi` in andere Wochen. | Egress + Daten still falsch | 05-H1, 06-H1, 06-H2 | ½ T + S + 1–2 PT | 1 / 2 |
| 17 | Zahlen für die GF: keine Quartalsperiode, „Marge gesichert“ immer rot, Projekt-Ist zählt künftige Schichten. | GF, PM | G16, G22, G23, 03-H1 | 6–10 h + 4 h + 6 h + S | 2 |
| 18 | Monatsende Lohn: keine Sammel-Freigabe, eine Klärung sperrt alle, Schließen 10–30 s seriell und still. | Tempo Lohn | 15-H1, 15-H2, 17-H2 | M + S + S–M | 1 / 2 |
| 19 | Dokument- und LN-Lebenszyklus: Planänderung → unsignierte Neufassung eines signierten LN; Archivieren holt die Vorgängerfassung zurück; „abgelehnt“ ist eine Sackgasse; LnwTab-Sackgasse; Audit-Mappe ohne digitale LN. | LN-Management, QM | 12-3, G17, G18, 12-1, 12-2, G19 | 1–2 PT + 4–6 h + 1,5 h + ½–1 T + 3–5 h | 1 / 2 |
| 20 | Datenqualität: Personen hängen am Namen (25 Paare aktiv/ausgetreten); `funktionen` bei 117 von 136 Fichen leer, die Dokumentsperre greift nicht; kein regelmäßiger DQ-Lauf. Die Globale Demo schreibt echte Tabellen. | Compliance + Daten | G43, G44, G42, G13 | 6–8 h + 4 h + 6–8 h + 4–8 h | 2 |

**Weitere hohe Befunde außerhalb der Top 20:**

K3, aufgezählt in `GESAMT-K3.md`:
- 02-H1 AU nachreichen;
- 04-1 Meine Dokumente;
- 04-2 Toast vor dem Ergebnis;
- 07-B-01 Handweg Fahrgemeinschaft;
- 07-B-02 Fahrt mit 0 Plätzen;
- 08-B2 Unterkunft-Wächter in jeder Sitzung;
- 09-H1 Lese-Gesten gesperrt;
- 09-H2 Reparatur-Freigabe;
- 10-H1 Geocoder;
- 11-H1 Material-Blob;
- 11-H2 Neuladekaskade;
- 14-H2 Erfassung geht verloren;
- 14-H3 offline „keine Version“;
- 20-H1 Rechte nicht live;
- 05-H2 Boot Dispo 390 px.

K4, in `GESAMT-K4.md` §3:
- G5 Datencenter mit 16 Quellen;
- G11/G12 Verlauf;
- G20 NK-Ergänzung;
- G21 Audit-Mappe ohne Export;
- G24 Nachtrag;
- G26 Projektliste ohne Memo;
- G28 tote `todos`;
- G29 Diagnose-Umschalter;
- G37 Telefonschrift 9 px;
- G4 Prod-Stand unbekannt.

## 5. Urteil je Rolle

| Rolle | Urteil | In einer Zeile |
|---|---|---|
| Mitarbeiter | mit Einschränkungen | Alles erreichbar, aber auf dem Telefon 4,7–6,7 s (Slow 4G 13,7 s). Schrift 9 px, offline kein Plan, AU nachreichen und Zurückziehen fehlen, Stunden zählen die Zukunft, Meldungen ohne Glocke, liest fremde Daten. |
| Einsatzleitung | mit Einschränkungen | Plan vollständig; „Woche anlegen“ schreibt alles, Doppelbuchung über „abgerechnet als“, Notfälle nur im Chat, liest Lohn ganz, Fuhrpark-Lese-Gesten gesperrt. |
| Teamleiter | mit Einschränkungen | Meist nur lesend (Plan, Material, FG, UK) mit Schreibknöpfen ohne Wirkung und ohne Grund; Rentabilität „Lohn ?“; hebt jede Endabnahme fest im Code auf. |
| Geschäftsführung | mit Einschränkungen | Keine Marge (kein Erlös), keine Quartalsbilanz, Lohn 0 € als grüner Chip, Reparatur-Freigabe fehlt, Genehmigen ohne Resturlaub, Abschluss 10–30 s. |
| Administrator | mit Einschränkungen | Rechte wirken nicht live, ~100 Server-Rechte nur technisch benannt, drei Rechte-Orte; Werksreset und Saat ohne Umgebungssperre; Sicherungen im Repo. |
| Lohnbuchhaltung | mit Einschränkungen | Vollständig, aber Monatsende langsam (keine Sammel-Freigabe, Klärung sperrt alle); Büro ohne Plausibilität, DATEV still unvollständig; Sätze rückwirkend; Glocke „Krank im Urlaub“ ins Leere. |
| Verwaltung | mit Einschränkungen | Vollständig; Jahreswechsel Urlaub ungelöst, „Urlaub/J.“ wirkungslos, darf Urlaub nicht genehmigen; Stammdaten eine lange Seite. |
| LN-Management | mit Einschränkungen | Tägliche Arbeit geht; jede Postfach-Geste liest die ganze Ablage, signierte LN werden still neu, Archiv und „abgelehnt“ sind Sackgassen, ungeregelter Kunde ohne Rückweg. |
| QM | mit Einschränkungen | Fachschirm nur lesbar; zweite NK-Meldung scheitert am Server; Audit-Mappe ohne Export und ohne digitale LN; Kontrolle nicht vorbereitbar; Kraftstoff 0,00 €. |
| Projektmanager | mit Einschränkungen | Nachtrag weder änderbar noch stornierbar, „Marge gesichert“ immer rot, Ist zählt die Zukunft, Liste bis 8 s je Rendern, Checkliste nur abzeichnen. |
| Statistiker | **nein** (Rentabilität) | Ohne Erlös keine Marge; Lohn für Monat, Quartal und Woche unbekannt; Exporte rechnen Lohn = 0. |
| Fuhrpark | ja, mit Einschränkungen | Vollständig; TÜV-Glocken stapeln sich, TÜV & Wartung ist eine Sackgasse, ein Lesefehler sieht aus wie ein leerer Fuhrpark. |
| Kraftstoff | mit Einschränkungen | Vollständig und schnell; MA-Absenden hängt am öffentlichen Geocoder, Lesetür 400 je Boot, Blob ohne Archiv. |
| Materialwirtschaft | mit Einschränkungen | Vollständig; ein Blob ohne Grenze mit Neuladekaskade, zwei Rechenfehler im Radar, kein Scan auf dem iPhone. |
| Unterkunft | mit Einschränkungen | Vollständig, solange das Netz hält; Skelett ohne Ende bei Fehler; Wächter läuft in jeder Sitzung. |
| Fahrgemeinschaft | mit Einschränkungen | Vorschlagsweg vollständig; der Handweg erreicht den MA nie, eine Fahrt ohne Plätze nimmt niemanden mit. |

## 6. Fehlende Schirme (vollständig)

Die K3-Liste mit allen Einträgen und Verweisen steht in `GESAMT-K3.md` (Abschnitt „Fehlende Schirme …“), die K4-Liste in `GESAMT-K4.md` §5. Zusammengeführt und nach Rolle geordnet:

| Rolle | Fehlender Schirm / Geste / Rückweg | Verweis |
|---|---|---|
| alle | Fehlerzustand mit „Erneut laden“ statt leerer Liste | G6, 37, 22, 26, 25, 21, 08-B1, 09-M3, 17-M5 |
| alle Leitungsrollen | Fristerinnerung für Aufgaben | G27 (26) |
| Mitarbeiter | AU nachreichen · Antrag zurückziehen · Grund und Rückfrage sehen und beantworten | 02-H1, 02-M1, 02-M2 |
| Mitarbeiter | Meine Dokumente · „Änderung melden“ · Profil ohne Fiche mit Hinweis | 04-1, 04-9, 04-7 |
| Mitarbeiter | Wochenplan offline aus der Gerätekopie | G35 (35) |
| Mitarbeiter | Hinweis nach Auto-Abmeldung, Push wieder einschalten | G30 (31) |
| Mitarbeiter | Korrektur aus dem Stunden-Reiter · „Noch unsicher“ als Knopf | 03-K3, 03-K2 |
| Mitarbeiter | Eigene Fahrten aus „Fahrten“ · TÜV-Chip und Glocke · ADAC bei Panne · „Beleg jetzt hochladen“ | 07-B-01, 09-M2, 09-M6, 10-M4 |
| Mitarbeiter | Foto → PDF beim LN · Verdienst in € (Recht ohne Oberfläche) | 01-B7, 20-M3 |
| Eingeladene | Meldung bei abgelaufenem Einladungslink | 31 |
| Geschäftsführung | Quartalsbilanz und Periodenwahl · Reparatur-Freigabe | G16 (27), 09-H2 |
| GF, Statistik, Lohn | Lohnkosten einer Periode anfordern bzw. ablegen | G14 (23, 27) |
| GF, Admin | Erlös-Import (Leerzustand mit Weg) | G1 (23) |
| Lohnbuchhaltung | Sammel-Freigabe · Sammel-PDF Nachweise · Leseansicht Urlaubskonto | 15-H1, 15-M4, 18-H3 |
| Verwaltung, Lohn | Jahreswechsel für alle · Abwesenheiten mit Filter, Raster und Export | 18-H4, 18-M3 |
| Genehmigende | Resturlaub vorher → nachher | 18-H2, 02-M3 |
| Projektmanager, GF | Nachtrag bearbeiten/stornieren · Papierkorb Projekte · Erlös-Feld · Ist-Kosten je Projekt | G24, G25, G22 (25) |
| QM | „Bereit zum Schließen“, Nachfassen, „neue Abweichung zu bewerten“ · Nachweis-Paket bzw. Mappe als PDF | 24, G21 |
| QM, PM, Statistik, Lager | Checkliste ablegen, Kontrolle vorbereiten | 14-M1 |
| QM, EL | Baustellen-Lohn-Blocker ohne Beträge | 15-M5 |
| Disposition, LNB, TL | „Neue Version“ für abgelehnte Dokumente · Archivliste der Ausgangsdokumente · „Archivierung vorschlagen“ | G18, 21, 22 |
| LN-Management | Kurzbilanz „Baustellen ohne Nachweis“ · Textfeld Korrektur · Unterschrift anfordern in der App · Rückweg LnwTab → Kunde | 12-4, 12-7, 13-M1, 13-K1, 12-2 |
| Disposition | Plan-Rejeu-Status „Woche wartet auf Netz“ · Ausweg bei „Löschen abgebrochen“ | 35, 06-M3 |
| Fuhrpark | „Neues TÜV-Datum“ · Beantworten und Zuordnen · Führerschein-Glocke | 09-M5, 09-K5, 09-K6 |
| Fahrgemeinschaft | „Plätze“ bearbeiten · „Plan nicht geladen“ statt leer | 07-B-02, 07-B-11 |
| Teamleiter | TL-Tagesschirme in der Fußleiste · Leseansicht Plan am Telefon | 36 |
| Inhaber, Admin | Egress- und Verbrauchsanzeige, wirksamer `read_from` · DQ-Übersicht mit Klärliste · Rechte-Editor „nur Bildschirm / Server prüft“ · ein Ort für Rechte, deutsche Server-Rechte · Divergenzmarke aufheben, Backfill-Trockenlauf | 33, 30, G42, 38, 20-M4, 20-M6, 30 |
| Admin, Verwaltung | Sprungnavigation Stammdaten | 19-M2 |
| Datencenter-Nutzer | CSV-Export, ZIP, Filter, Sammelaktionen · Verlauf „Weiter laden“, Geschichte einer Zeile | 22, G11, 28 |
| Glocke | Liste „kritisch, nicht quittiert“, Archiv, Ablauf | 29 |
| geteiltes Gerät | „Gerät für den nächsten Nutzer freigeben“ | 31 |

**Knöpfe ohne Wirkung oder mit falscher Wirkung:**
- 19-M1 App-Datei mit Daten;
- 02-K4 Formular drucken;
- 15-K3 Drucken in der App-Hülle;
- 08-B7 „Noch aktuell“ für den TL;
- 07-B-03 und 11-M3 Schreibknöpfe für Leserollen;
- 09-H1 Lese-Gesten im `fieldset disabled`;
- 09-M4 Führerschein-Maske für die GF;
- 05-M2 „Plan senden“ fehlt still;
- 20-M2 ~140 MA-Haken;
- G18 „Als gesendet markieren“ bei „abgelehnt“;
- G29 „Zurück auf KV = sofortiger Rollback“;
- 13-M2 „Annehmen“ trotz offener Zonen.

**Demo gegen Prod:**
- Kein Arbeitsmittel nur in der Demo (40).
- Die Globale Demo schreibt echte Tabellen (G13).
- Das Saat-Panel `?saat=1` schreibt Testdaten in Prod (40 #3).
- „Demo-Modus“ steht oben im Prod-Stammdatenschirm (19-K2).

## 7. Geschwindigkeit je Rolle

Gemessen lokal mit der Boot-Bank: erfundene Daten, RTT 150 ms, 1,5 MB/s, 390 px = CPU ×4, Schwelle 5 s. Prod wurde nicht gemessen. Warm ist geschätzt, weil die Bank nur kalt misst.
- **Bereich 32 fehlt.** Die Tabelle fasst die Läufe aus 01–20 zusammen. Die Einzelwerte mit Quellen stehen in `GESAMT-K3.md`.
- **Starke Streuung auf 390 px:** Die Läufe in 05, 07 und 08 ergeben 5,2–6,7 s, die Läufe in 06, 09, 12, 13 und 20 ergeben 3,8–4,5 s, bei gleichem Build. Die Ursache ist wahrscheinlich die Container-Last. Den maßgeblichen Wert liefert erst Bereich 32 mit Gegenblock.
- **Bundle:** Bereich 34 (K4, Stand `a87aea4a3`) bestätigt: MA auf 390 px ≈ 5,1 s, 37 Anfragen in 8 Wellen; Dispo-Rollen 20–23 Anfragen in 5–6 Wellen; ≈ 2,0–2,1 MB gz vor dem ersten Klick.

| Rolle | Desktop kalt | 390 px kalt | Warm (Schätzung) | Langsamste Geste (Schätzung) |
|---|---|---|---|---|
| Mitarbeiter | 3,7–4,1 s | **4,7–6,7 s** 🔴 · Slow 4G **13,7 s** · `ma_schlank` 3,9 s (Schale) | 2,5–4,2 s | Unterschrift auf der Baustelle ≈ 8 s Lesung; Kraftstoff absenden ≥ 2,2 s + Geocoder |
| Einsatzleitung | 3,5–4,3 s | 3,8–6,4 s | 3–3,9 s | Wochenplan öffnen 1–1,5 s; „Baustelle überall löschen“ mehrere s |
| Teamleiter | 3,8–4,2 s | 4,1–6,4 s | 3–3,5 s | Stammdaten 1,5–2 s |
| Geschäftsführung | 3,8–4,2 s | 3,8–6,4 s | 3–3,5 s | Monat schließen 10–30 s |
| Administrator | 3,5–4,2 s | 4,3–6,1 s | 2–3,5 s | Datencenter 16 Quellen (G5); Verlauf-Archiv 14,6–35 MB (G11) |
| Lohnbuchhaltung | 3,5–4,1 s | 3,8–4,1 s (Ausreißer 5,4 s) | 2–3 s | Büro „Monat übernehmen“ 10–25 s je MA; Freigabe 1–2 s je MA |
| Verwaltung | 3,9–4,0 s | 4,05–4,1 s | 2–2,5 s | Urlaub-Schirm ≈ 6,2 s ab Login (Staging) |
| LN-Management | 3,7–4,1 s | 3,8–4,3 s | 2,5–3,2 s | Postfach und jede Geste: Voll-Lesung 3,7–11,9 MB |
| QM | 3,7–3,8 s | 3,9–5,0 s (kalt 5,6 s) | – | Checkliste/Kontrolle öffnen 1–4 s |
| Projektmanager | 3,8–4,1 s | 3,9–4,6 s | – | Projektliste 0,7–8 s je Rendern (G26) |
| Statistiker | 3,6 s | 3,9 s | – | – |
| Fuhrpark | 3,6–4,4 s | 3,95–5,8 s | – | Schreiben 0,4–1,2 s |
| Kraftstoff | 3,6–4,1 s | 3,8–4,0 s | Leitstand 0,3 / 0,7 s | – |
| Materialwirtschaft | 3,85–4,1 s | 3,9–4,3 s | – | Material öffnen +0,5–1,5 s (wächst) |
| Unterkunft | 4,1 s | 3,9–6,4 s | – | Öffnen 13 Abfragen |
| Fahrgemeinschaft | 4,0–4,1 s | 4,1–6,4 s | – | Bereich kalt 0,5–1 s |

**Egress (33):**
- Hochrechnung nach r363: ≈ 85 GB/Monat, im hohen Fall ≈ 190 GB/Monat. Mit D2, Köpfe-Delta und eigenem Speichern ≈ 20 GB/Monat. Das Ziel unter 250 GB ist damit erreichbar.
- Eine Prod-Tageszahl fehlt (G4).

## 8. Plan in Wellen

**Welle 0: Entscheidungen des Inhabers und Schalter, ohne Code.**

| | Entscheidung | Verweis |
|---|---|---|
| 0-1 | Erlös in Prod: Wer importiert den Rechnungsausgang, ab wann? | G1 |
| 0-2 | `ma_schlank` in Prod einschalten | 01-B1, 03-M2 |
| 0-3 | D2 umlegen (`kvs:dokumente` → `tables`), dual-Phase kurz | G2 |
| 0-4 | Prod einmal nur lesend abfragen: `read_from`, Usage je Tag, DQ-Zähler | G4, G42 |
| 0-5 | Prod-Sicherungen: auch die Historie bereinigen? Repo-Sichtbarkeit prüfen | 19-H1 |
| 0-6 | Fachfragen K3: „Sonstiges“, Postfach-Annahme, signierter LN, Kaskaden-Recht, Arbeitstage/Teilzeit, Fixgehalt bei Abwesenheit, Vier-Augen-Prinzip, QM-Fachschirm | `GESAMT-K3.md` „Entscheidungen“ |
| 0-7 | Fachfragen K4: 26 Fragen (Glocke, Demo, Werksreset, Archivieren, EL und Lohn, Schreibmatrix, MA-Lesematrix Phase 2 …) | `GESAMT-K4.md` §6 |

**Welle 1: blockierend oder hoch, klein im Aufwand (≤ 1 PT je Paket).** Ziel: r365/r366.
- **K3-Pakete W1-a bis W1-n** (`GESAMT-K3.md`):
  - Datenschutz und App-Datei;
  - MA-Projektionen (`conf2/conf/ist`, `unterkunft`);
  - `VERSIONS_GEPRUEFT` (dokumente, material, stammdaten, personalakte);
  - Büro-Plausibilität und DATEV-Prüfliste;
  - Urlaub-Riegel;
  - ehrliche Rückmeldung;
  - Notfall-Glocke;
  - Plan und Kasten;
  - MA-Stunden;
  - Fehlerzustände;
  - Wächter-Gate;
  - kleine Riegel (Klärung je Person, FG-Plätze, Fuhrpark-Lese-Gesten, Geocoder, LnwTab, Kontroll-Entwurf, Abschluss im Hintergrund);
  - Rechte live.
- **K4, klein:**
  - G6 `quelleFehltMelden` + `<Empty>`;
  - G7 `fehlerKlartext`;
  - G10 Euro-Maske im Verlauf;
  - G15 Lohn unbekannt ≠ 0;
  - G18 Version für „abgelehnt“;
  - G20 NK-Ergänzung;
  - G26 Memo Projektliste;
  - G27 Fristerinnerung;
  - G29 Diagnose-Umschalter;
  - G30 Push nach Auto-Abmeldung;
  - G31 25-min-Regel persistent;
  - G32 Spiegel beim Abgang löschen;
  - G33 `rechte.js` in den Start-Chunk;
  - G35 Plan offline aus der KV-Kopie;
  - G37 Telefonschrift.
- **Nach Entscheid in Welle 0:** G8 `glocke_senden`, G9 Server-Glocke abschalten, G25 Projekt löschen, G38 ein Konto je Fiche, 13-H2 Postfach-Recht.

**Welle 2: hoch mit Aufwand M (1–3 PT) oder nach Fachentscheid.**
- **Vor dem 01.01.2027:** 18-H1/H4 Jahreswechsel Urlaub.
- **Geld:** 17-H1 Sätze mit Gültig-ab; G14 Lohnkosten-Ablage; G16 Quartal; G22/G23 Projekt-Marge und Ist.
- **Egress und Tempo:**
  - G3 Köpfe-Delta;
  - G5 Datencenter;
  - G11/G12 Verlauf;
  - G34 Bundle `geteilt` zerlegen;
  - 01-B1 b MA-Schale mit „Heute“;
  - 01-B5 Bestätigung je Zeile;
  - 11-H2 Material-Kaskade.
- **Fachliche Abläufe:**
  - 15-H1 Sammel-Freigabe;
  - 02-H1/H3 AU und Krank offline;
  - 04-1 Meine Dokumente;
  - 09-H2 Reparatur-Freigabe;
  - 07-B-01 FG-Handweg;
  - 12-3 und G17 signierte bzw. archivierte LN;
  - G19/G21 Audit-Mappe;
  - G24 Nachtrag;
  - 06-H2 Hinweis-Schlüssel;
  - 14-H3 Offline-Sperre.
- **Offline und Daten:** G36 Plan-Rejeu; G13 Globale Demo dicht; G40/G41 EL-Lohn und Schreibmatrix; G42 DQ-Lauf; G43/G44 Personen-Identität und `funktionen`; G28 tote `todos`.

**Welle 3: mittel, Struktur und Egress.**
- G39 MA-Lesematrix Phase 2 (L, 16 h).
- Blobs mit Schnitt oder Tabellen: `fuelreq`, `material`, `fahrgemeinschaft(en)`, `msgs`, `antraege`, `verwaltung`, `lohnfreigabe`, `plan:index` als Differenz (K3 Welle 3).
- Rechte-Seite aufräumen: 20-M2/M4/M5/M6 und 38 #9.
- Sperre fail-closed als eine Regel: 17-M4.
- Fachentscheide Urlaub und Lohn umsetzen.
- Alle übrigen mittleren Befunde der 39 Einzeldateien.

**Welle 4: klein.** Texte, `tt()`, `inputMode`, `min`, Zeitumstellung, interne Vermerke, Status-Chips, alle Befunde unter „Klein“ in den Einzeldateien.

**Was schon läuft (Übergabe 5 B/C, laut 6517627775):**
- `perf/d2-dokumente-tables` deckt G2, 13-H1 und 14-H1 ab.
- `perf/boot-ladewelle` deckt G33 ab.
- `perf/bundle-geteilt` deckt G34 ab.
- `fix/qcm-luecken` deckt G10 ab.
- `fix/glocke-senden-ausnahme` ist nur die Bank-Ausnahme und behebt G8 nicht.

Der Inhalt dieser Zweige ist hier nicht geprüft.

## 9. Grenzen

- Bereich 32 fehlt. Wenn er nachkommt, gehört er als `32-*.md` in diesen Ordner. Die Tabelle in § 7 ist dann mit seinen Werten zu ersetzen.
- Alle Zeitmessungen sind lokal mit erfundenen Daten. Staging wurde nur lesend genutzt (18, 26, 28, 29, 33, 39), Prod nur punktuell (23, 26, 30).
- Mehrere Datenschutz- und Rechte-Befunde (01-B3, 03-H3, 08-B3, G38, G39) sind aus Code, Migrationen und PGlite hergeleitet und nicht live gespielt.
- Prod-Schalter (`read_from`, `ma_schlank`, `app:demoglobal` …) sind nicht gelesen. G13, G29 und G41 gelten deshalb nur bedingt.
- In diesem Dokument stehen keine Namen und keine Inhalte echter Daten. Zahlen aus Staging oder Prod sind nur Zähler.
