# BUSINESS-AUDIT 2026-10-30 · GESAMT-K3 (Bereiche 01–20)

K3-AUDIT-GESAMT · Auftrag #20 6517617715 (Korrektur 6517627775) · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur Docs, nur lesend.
Quellen: die 20 Einzeldateien in diesem Ordner. Verweis-Form: `NN-Befund`, z. B. `13-H1` = Datei `13-ln-signatur-mappe-postfach.md`, Befund H1.

| Nr | Datei | Zweig @ SHA | Urteil | bl · ho · mi · kl |
|---|---|---|---|---|
| 01 | `01-ma-start-plan.md` | `audit/business-01` @ `5e7069d38` | mit Einschränkungen | 0 · 3 · 5 · 4 |
| 02 | `02-ma-antraege.md` | `audit/business-02` @ `bb00ca404` | mit Einschränkungen | 0 · 3 · 6 · 4 |
| 03 | `03-ma-stunden-bestaetigung.md` | `audit/business-03` @ `4fb722e18` | mit Einschränkungen | 0 · 3 · 4 · 5 |
| 04 | `04-ma-profil-dokumente.md` | `audit/business-04` @ `567170c12` | mit Einschränkungen | 0 · 2 · 7 · 7 |
| 05 | `05-dispo-wochenplan.md` | `audit/business-05` @ `ba2b28851` | mit Einschränkungen | 0 · 2 · 4 · 3 |
| 06 | `06-dispo-kasten-baustellen.md` | `audit/business-06` @ `61e3e5ffc` | mit Einschränkungen | 0 · 2 · 4 · 3 |
| 07 | `07-fahrgemeinschaft.md` | `audit/business-07` @ `29173d3c3` | mit Einschränkungen | 0 · 2 · 5 · 5 |
| 08 | `08-unterkunft.md` | `audit/business-08` @ `00dd95cc8` | mit Einschränkungen | 0 · 3 · 3 · 3 |
| 09 | `09-fuhrpark-tuev.md` | `audit/business-09` @ `6216463fb` | ja, mit Einschränkungen | 0 · 2 · 6 · 7 |
| 10 | `10-kraftstoff.md` | `audit/business-10` @ `e77de853e` | mit Einschränkungen | 0 · 1 · 5 · 4 |
| 11 | `11-material.md` | `audit/business-11` @ `dddf4d4db` | mit Einschränkungen | 0 · 2 · 5 · 3 |
| 12 | `12-ln-erstellung.md` | `audit/business-12` @ `a2cb4aeb7` | mit Einschränkungen | 0 · 3 · 5 · 3 |
| 13 | `13-ln-signatur-mappe-postfach.md` | `audit/business-13` @ `4004bd1d8` | mit Einschränkungen | 0 · 2 · 4 · 3 |
| 14 | `14-checkliste-baustellenkontrolle.md` | `audit/business-14` @ `29612d844` | mit Einschränkungen | 0 · 3 · 5 · 4 |
| 15 | `15-lohn-baustelle.md` | `audit/business-15` @ `760674d84` | mit Einschränkungen | 0 · 2 · 6 · 4 |
| 16 | `16-lohn-buero.md` | `audit/business-16` @ `d0fb7181a` | ja, mit Einschränkungen | 0 · 3 · 6 · 5 |
| 17 | `17-lohnsaetze-monatsabschluss.md` | `audit/business-17` @ `389cb8f81` | mit Einschränkungen | 0 · 2 · 6 · 5 |
| 18 | `18-abwesenheit-urlaubskonten.md` | `audit/business-18` @ `4689ed9d4` | mit Einschränkungen | 0 · 4 · 5 · 5 |
| 19 | `19-verwaltung-stammdaten.md` | `audit/business-19` @ `094a0ea35` | mit Einschränkungen | 0 · 2 · 4 · 4 |
| 20 | `20-rechte-rollen.md` | `audit/business-20` @ `107f6976d` | mit Einschränkungen | 0 · 1 · 7 · 6 |
| | **Summe K3** | | **20 × mit Einschränkungen** | **0 · 47 · 102 · 87 = 236** |

## Kurzurteil

Jede Rolle kann ihre tägliche Arbeit in Prod **vollständig** erledigen. Kein Bereich ist blockierend, und im Kernablauf gibt es keine Sackgasse ohne Ausweg.
**Schnell** ist sie nicht überall: Der Mitarbeiter liegt auf dem Telefon über 5 s, bei Slow 4G bei 13,7 s. Monatsende im Lohn, Monatsabschluss und Unterschriften auf der Baustelle dauern zu lange.
**Richtig** ist sie nicht überall: Bei Geld und Urlaub gibt es sieben hohe Befunde (16-H1/H2/H3, 17-H1, 02-H2, 18-H1/H4, 19-H2). Beim Datenschutz gibt es vier hohe Befunde (19-H1, 01-B3/03-H3, 08-B3, 13-H2).

## Querschnitt: dieselbe Ursache in vielen Bereichen

| Muster | Befunde | Ein Fix für alle |
|---|---|---|
| **A · `VERSIONS_GEPRUEFT` unvollständig** (`src/lib/storage.js:424`): große Schlüssel werden bei jedem `sGet` ganz gelesen | 13-H1, 14-H1 (`state:dokumente`, 4,4–11,9 MB), 11-H1a (`state:material`), 19-M3 (`app:stammdaten`), 19-M4 (`state:personalakte`) | Die vier Schlüssel aufnehmen. Aufwand ½ T mit Bank |
| **B · Erfolg vor dem Ergebnis**: Toast und Glocke kommen, bevor der Server zusagt | 03-H2, 03-K5, 04-2, 04-3, 05-K2, 01-B2 (Toast), 14-M5 | Muster `const ok = await …; if (ok) toast(…)`. Offline sagt der Text „wird gesendet“ |
| **C · MA-Projektion lückenhaft** (r35): Die MA-Sitzung liest fremde Daten | 01-B3, 03-H3 (`state:conf2`, `state:conf`, `state:ist`), 08-B3 (`state:unterkunft`), 03-M3 (`state:buero` fehlt) | Projektoren nach dem Muster `antraege`, mit Bereich 38 gegenprüfen |
| **D · Ganze KV-Blobs ohne Archiv**: Jede Geste liest und schreibt alles | 01-B5, 05-M4 (`state:msgs`), 07-B-06, 10-M3 (`state:fuelreq`), 11-H1, 15-M3 (`state:lohnfreigabe`), 16-M5, 18-M4, 19-M4 | Monats- oder Jahresschnitt, dann `tables` (Runbooks existieren teils) |
| **E · Wächter in jeder Dispo-Sitzung** ohne Rollenbedingung | 08-B2/B9 (Unterkunft), 10-M5/K1 (Kraftstoff), 07-B-04, 05-K1 (Präsenz) | `aktiv` an das Schreibrecht binden, später ein Server-Cron |
| **F · Leserollen sehen Schreibknöpfe**, die Ablehnung kommt erst nach dem Klick | 07-B-03, 08-B7, 11-M3, 09-M4, 06-K3, 05-M2 | Knöpfe hinter `darfSchreiben`, Sperrgrund als Zeile |
| **G · Lesefehler sieht aus wie leer** oder öffnet die Sperre | 08-B1, 09-M3, 14-H3, 17-M4 (fail-open), 17-M5, 20-K4 | Zustand `unbekannt` mit Text und „erneut versuchen“; schreibende Gesten sperren |
| **H · Tastendruck schreibt den ganzen Blob** | 06-H1, 06-M2, 17-M6, 19-K1, 04-15 | `GeduldigesFeld` / Blur |
| **I · Boot 390 px über 5 s** | 01-B1, 02, 03-M2, 05-H2, 07-B-12, 08-B6, 11-M4, 19-K3 | `ma_schlank` (Schalter), Bundle `geteilt` (K4-34) |

## Top 20 nach Wirkung

Die Reihenfolge richtet sich nach Wirkung auf Geld, Datenschutz und tägliche Arbeit × Zahl der Betroffenen. Der Aufwand steht daneben, die Welle steht in der letzten Spalte.

| # | Befund | Wirkung | Verweis | Aufwand | Welle |
|---|---|---|---|---|---|
| 1 | Zehn Prod-Sicherungen mit Personen-Stammdaten liegen im Repository (`docs/AUTOPILOT/*-prod-*.json`). | Datenschutz | 19-H1 | 1 h (Baum, `.gitignore`), Historie = Inhaber | 1 |
| 2 | Büro-Lohn ohne Plausibilität: keine Obergrenze (75 statt 7,5 h), derselbe Tag doppelt; „Alle validieren“ macht beides zahlbar. MA ohne Grundlohn fehlen **still** im DATEV-Büro-Export. | Geld | 16-H1, 16-H2, 16-H3 | 2 h + ½ T + 2 h | 1 |
| 3 | Die alte Stundenlohn-Tabelle schreibt Sätze ohne Gültig-ab und ohne Monatssperre. Bereits gezahlte Monate kippen rückwirkend. | Geld | 17-H1 (dazu 17-M6) | M (1–2 T) | 2 |
| 4 | Jahreswechsel Urlaub: Der Übertrag wird nie berechnet, ein verfallener Übertrag lebt wieder auf, es gibt keinen Jahreslauf. **Frist 01.01.2027.** | Geld/Urlaub, alle MA | 18-H1, 18-H4, 18-K4 | M (2–3 T) | 2 (vor Jahresende) |
| 5 | „Urlaub/J.“ wirkt nach dem ersten Speichern des Kontos nicht mehr. Ein leerer Anspruch wird zu 0. | Urlaub still falsch | 19-H2 (mit 18) | ½ T | 1 |
| 6 | Urlaubsart „Sonstiges“ und „Fortbildung“ (frei wählbar für den MA): bezahlt, aber nicht vom Konto abgezogen. Der Entscheider sieht keine Warnung. | Geld | 02-H2, 02-K3 | S + Inhaber-Entscheid | 1 |
| 7 | Der MA liest alle Bestätigungen samt Ablehnungsgründen und alle Ist-Zeiten der Kollegen. Jeder Klick bewegt das ganze `state:conf2` (110 KB), und jeder Client liest neu. | Datenschutz + Egress | 01-B3, 03-H3, 01-B5 | Projektion 1 PT; Zeilen-RPC 2–3 PT | 1 / 2 |
| 8 | Der MA liest `state:unterkunft` ganz: Miete, Eigentümer, Belegungen mit Namen. Auf Staging zu belegen. | Datenschutz | 08-B3 | 3–5 h | 1 |
| 9 | Postfach-Rechte zu breit: Kraftstoff, Fuhrpark, Lohn und Verwaltung können LN annehmen, archivieren und eine KW abschließen. | Rechte/Fachlich | 13-H2 | S–M + Inhaber | 1 |
| 10 | Jede Unterschrift, jedes Öffnen von Postfach, Checkliste oder Kontrolle und jede Postfach-Geste liest die ganze Ablage `state:dokumente` (4,4–11,9 MB). Auf der Baustelle sind das ≈ 8 s je Unterschrift. | Tempo + Egress | 13-H1, 14-H1, 13-K3, 12-8, Muster A | ½ T (Versionsprüfung) + D2 (läuft) | 1 + D2 |
| 11 | MA-Start auf dem Telefon: 5,2–6,7 s (390 px), 13,7 s (Slow 4G). Der Schalter `ma_schlank` (3,9 s) ist in Prod AUS. | Tempo, alle MA | 01-B1, 03-M2, 02 (Tempo), 11-M4 | Schalter 0,5 PT; Schale mit „Heute“ 2–3 PT | 1 (Schalter) / 2 |
| 12 | Notfall-Standort, „Problem melden“ und Absage gehen nur in den Chat-Blob, ohne Glocke und ohne Push. Der Toast sagt „Einsatzleitung informiert“. | Sicherheit | 01-B2, 01-B4 | 1–1,5 PT | 1 |
| 13 | „Woche anlegen/kopieren“ schreibt **alle** geladenen Wochen neu und erhöht jede Version. Jeder Browser liest alles nach, und es gibt Kollisionen auf fremden Wochen. | Egress + Fehler | 05-H1, 05-M3 | S (½ T) | 1 |
| 14 | Baustellen-Daten still falsch: Umbenennen verschiebt die Adresse je Tastendruck. „Besondere Anforderungen“ hängen an der Wochenposition `wi` und springen in andere Wochen, auch beim MA. | Daten still falsch | 06-H1, 06-H2, 06-M2 | S + M (Migration) | 1 / 2 |
| 15 | Lohn-Monatsende: keine Sammel-Freigabe (n Dialoge × 7 Netz-Schritte). Ein offener Klärungsfall sperrt den ganzen Monat und damit den DATEV-Export. | Tempo Lohn | 15-H1, 15-H2, 15-M1 | M + S | 1 (H2) / 2 (H1) |
| 16 | LN: Eine Planänderung erzeugt eine neue, **unsignierte** Version eines bereits signierten LN. Ein ungeregelter Kunde ist im LnwTab eine Sackgasse (Text falsch, Knopf zu den Stammdaten fehlt). | Fachlich + Sackgasse | 12-3, 12-1, 12-2, 12-11 | Inhaber + 1–2 T; 2–4 h; 0,5–1 T | 2 / 1 |
| 17 | MA-Anträge: Die AU kann nicht nachgereicht werden (obwohl versprochen). Eine Krankmeldung mit Foto geht im Funkloch gar nicht raus. Kein Zurückziehen, kein Grund sichtbar. | MA-Alltag | 02-H1, 02-H3, 02-M1, 02-M2 | M + S–M | 2 |
| 18 | Stunden-Reiter zählt künftige Schichten als geleistet. Die Ist-Meldung meldet Erfolg vor dem Ergebnis und alarmiert auch bei Absage. | MA vertraut falschen Zahlen | 03-H1, 03-H2, 03-M1, Muster B | S + S | 1 |
| 19 | Kontrolle und Checkliste: Die Erfassung geht ohne Warnung verloren (Tipp neben das Panel). Offline zeigt der Schirm „keine Version“ als Tatsache, mit dem Risiko einer zweiten Kette. | Datenverlust | 14-H2, 14-H3, 14-K3 | ½ T + ½–1 T | 1 |
| 20 | Genehmigen ohne Resturlaub (keine Anzeige, keine Warnung). Die Glocke „Krank im Urlaub“ führt die Lohn-Rolle ins Leere. | Urlaub + Sackgasse | 18-H2, 18-H3, 02-M3 | S–M + S | 1 |

**Weitere hohe Befunde (nicht in den Top 20, alle mit Welle):**
- 04-1 „Meine Dokumente“ fehlt (W2);
- 04-2 Toast vor Ergebnis (W1);
- 07-B-01 FG-Handweg erreicht den MA nie (W2);
- 07-B-02 Fahrt ohne Plätze = 0 Plätze (W1);
- 08-B1 Skelett ohne Ende bei Lesefehler (W1);
- 08-B2 Unterkunft-Wächter in jeder Sitzung (W1);
- 09-H1 `fieldset disabled` sperrt Lese-Gesten (W1);
- 09-H2 Reparatur-Freigabe ohne Knopf (W2);
- 10-H1 Absenden hängt am öffentlichen Geocoder (W1);
- 11-H1 Material-Blob ohne Grenze (W1 a, W3 b/c);
- 11-H2 Neuladekaskade (W2);
- 17-H2 Schließen archiviert 17 Abteilungen seriell und verschweigt Fehler (W1);
- 20-H1 Dispo-App folgt Rechte-Änderungen nicht (W1);
- 05-H2 Boot Dispo 390 px über 6 s (an K4-34).

## Fehlende Schirme, Sackgassen, Knöpfe ohne Wirkung, Rechte ohne Oberfläche (vollständig)

**Fehlender Schirm oder fehlende Geste**
| Rolle | Was fehlt | Verweis |
|---|---|---|
| Mitarbeiter | AU nachreichen (das Formular verspricht es, die AU-Mahnung mahnt es an) | 02-H1 |
| Mitarbeiter | Eigenen offenen Antrag zurückziehen | 02-M1 |
| Mitarbeiter | Ablehnungsgrund und Rückfrage sehen und beantworten (der Hinweis verspricht es) | 02-M2 |
| Mitarbeiter | „Meine Dokumente“ (Vertrag, Bescheinigungen, Belehrungen); übernommene Nachweise ohne „ansehen“ | 04-1 |
| Mitarbeiter | „Änderung melden“ für Felder der Verwaltung (Bank, Steuerklasse, Name …) | 04-9 |
| Mitarbeiter | Korrektur aus dem Stunden-Reiter (Zeile nicht klickbar) | 03-K3 |
| Mitarbeiter | „Noch unsicher“ als eigener Knopf (versteckt hinter „Ablehnen“) | 03-K2 |
| Mitarbeiter | Eigene Fahrten aus dem Handweg „Fahrten“ | 07-B-01 |
| Mitarbeiter | TÜV-Chip und TÜV-Glocke für das eigene Fahrzeug; ADAC-Nummer bei der Panne | 09-M2, 09-M6 |
| Mitarbeiter | Foto → PDF beim LN-Upload (nur PDF erlaubt) | 01-B7 (Inhaber) |
| Mitarbeiter | Kraftstoff-Weg steht in keiner Leiste (nur Anträge → ⛽) | 10 (Tempo-Hinweis) |
| Mitarbeiter | Anzeige „eigener Verdienst in €“ (Recht `sonder.verdienst_eigen` ohne Oberfläche) | 20-M3 |
| Geschäftsführung | Freigabe „Reparatur-Rechnung“ (die Glocke verlangt sie, ein Knopf fehlt) | 09-H2 |
| Lohnbuchhaltung | Sammel-Freigabe des Monats | 15-H1 |
| Lohnbuchhaltung | Sammel-PDF der Stundenzettel | 15-M4 |
| Lohnbuchhaltung | Leseansicht Urlaubskonto (Ziel der Glocke „Krank im Urlaub“) | 18-H3 |
| Verwaltung / Lohn | „Jahreswechsel für alle buchen“ | 18-H4 |
| Verwaltung / Lohn | Abwesenheiten mit Filter, Monatsraster und Export | 18-M3 |
| Genehmigende (GF, TL, Lohn) | Resturlaub vorher → nachher auf der Antragskarte | 18-H2, 02-M3 |
| QM, Einsatzleitung | Baustellen-Lohn-Blocker ohne Beträge (sehen nur den Büro-Suivi) | 15-M5 (Inhaber) |
| QM, Projektmanager, Statistiker, Lager | Checkliste ablegen, Kontrolle vorbereiten, Zeitraum setzen (abzeichnen dürfen sie) | 14-M1 (Inhaber) |
| LN-Management | Kurzbilanz „Baustellen ohne Nachweis“ (planFolger meldet nur in die Konsole), auch „wartet auf Ist-Zeiten“ | 12-4, 12-7 |
| LN-Management | Textfeld „Korrektur anfordern“; „Fehlende Unterschrift anfordern“ geht nicht an den Sakra | 13-M1, 13-K1 |
| Fuhrpark | „Neues TÜV-Datum eintragen“ in TÜV & Wartung | 09-M5 |
| Fuhrpark | Anfrage beantworten **und** zuordnen in einem Schritt | 09-K5 |
| Fuhrpark, MA | Glocke Führerschein-Ablauf | 09-K6 |
| Fahrgemeinschaft | Feld „Plätze“ in „Fahrt bearbeiten“ | 07-B-02 |
| Administrator | Ein Ort für Rechte (heute drei Stellen in den Stammdaten); deutsche Texte für ~100 Server-Rechte | 20-M6, 20-M4 |
| Administrator / Verwaltung | Sprungnavigation in den Stammdaten (15 Abschnitte, Mitarbeiter weit unten) | 19-M2 |
| Teamleiter, Einsatzleitung | Direkter Einstieg in „Plan“ der laufenden Woche auf dem Telefon | 05-H2 (Inhaber) |

**Sackgassen und fehlende Rückwege**
- 12-1/12-2: LnwTab bei ungeregeltem Kunden: falscher Text, kein „Öffnen“, kein Knopf zu den Stammdaten (`onZuStammdaten` fehlt).
- 18-H3: Glocke „Krank im Urlaub“ an Lohn → Ansicht nicht erreichbar.
- 10-M4: „TANKBELEG FEHLT“ beim MA ohne Knopf.
- 09-M5: Die Glocke TÜV & Wartung führt in eine Lesebox ohne Geste.
- 04-7: „Profil nicht gefunden.“ ohne Hinweis. Passwort, Push und Anzeige fehlen dann auch.
- 06-M3: „Löschen abgebrochen“ wegen späterer LN, ohne angebotenen Ausweg.
- 08-B1: Unterkunft-Skelett ohne Ende bei Lesefehler oder offline.
- 09-M3: Ein Fuhrpark-Lesefehler sieht aus wie ein leerer Fuhrpark („lege das erste an“).
- 07-B-11: FG-Vorschläge leer statt „Plan für diesen Tag nicht geladen“.
- 17-M5: Monatsabschluss-Panel ohne Lade- und Fehlerzustand (rendert nichts).
- 20-M1: Der Startschirm kann ohne Menü-Eintrag und ohne Rückweg öffnen.
- 20-K4: Offline gilt wieder der Code-Standard; entzogene Menüs öffnen auf einen Server-Refus.
- 14-H3: Offline erscheint „keine Version“ als Tatsache.

**Knöpfe ohne Wirkung oder mit falscher Wirkung**
- 19-M1: „📲 App-Datei mit Daten (für Mitarbeiter)“ hat in Prod keine Wirkung und ist datenschutzwidrig → entfernen.
- 02-K4: „Formular herunterladen / drucken“ auf dem Telefon (WebView/PWA) ohne Meldung.
- 15-K3: „Drucken“ im Nachweis in der App-Hülle (Capacitor).
- 08-B7: „⏰ Noch aktuell“ für den Teamleiter → nur roter Toast.
- 07-B-03, 11-M3: Schreibknöpfe für Leserollen (TL, Unterkunft) enden in „Keine Berechtigung“, bei Material erst nach dem Pflicht-Dialog.
- 09-H1: Lese-Gesten (Historie, Suche, Postfach, Rechnung ansehen, „Welches Fahrzeug“) für Einsatzleitung, Kraftstoff und Fahrgemeinschaft gesperrt.
- 09-M4: Führerschein-Maske für die GF offen, der Server lehnt ab.
- 05-M2: „Plan senden“ fehlt kommentarlos, wenn das Plan-Recht über die Stammdaten kommt.
- 06-K3: Der Teamleiter sieht den Kasten stumm `readOnly`, ohne Grund.
- 20-M2: ~140 Haken für die Rolle Mitarbeiter ohne sichtbare Wirkung. Der Menü-Haken gibt allen MA-Konten serverseitig Leserechte.
- 13-M2: „Annehmen“ ab einer Unterschrift, ohne Hinweis auf offene Zonen.

**Demo gegen Prod (K3-Teil):** Keine Funktion, die es nur in der Demo gibt (geprüft in 01, 07, 08, 10, 11, 15). Auffällig sind nur der Abschnitt „Demo-Modus“ oben im Prod-Stammdatenschirm (19-K2) und der App-Datei-Knopf (19-M1). Die Vertiefung liegt bei K4-40.

## Geschwindigkeit je Rolle

Alle Werte sind **lokal** mit der Boot-Bank gemessen (`scripts/k4/boot-messung.mjs` bzw. `scripts/r355/boot-zeit.mjs`). Bedingungen: erfundene Daten, RTT 150 ms, 1,5 MB/s, 390 px = CPU ×4, Schwelle 5 s, Wert = Median bis bedienbar. Prod wurde nicht gemessen. Die Spanne zeigt die Werte aus allen K3-Dateien, die die Rolle gemessen haben.

**Wichtig zur Spanne:** Für dieselbe Rolle auf 390 px liefern drei Dateien (05, 07, 08) und einzelne Läufe in 03, 15 und 19 durchgängig 5,2–6,7 s. Die übrigen Dateien (06, 09, 12, 13, 20) liefern 3,8–4,5 s. Bei gleichem Build liegt der Unterschied an der Container-Last oder am Block (Vorlauf/Zählung). Den maßgeblichen Wert misst K4-32 (Boot aller 16 Rollen) mit Gegenblock; der Bereich steht noch aus.

| Rolle | Desktop kalt | 390 px kalt | Warm (Schätzung) | Supabase-Anfragen | Langsamste Geste (Schätzung) | Quellen |
|---|---|---|---|---|---|---|
| Mitarbeiter | 3,7–4,1 s | **4,7–6,7 s** 🔴; Slow 4G **13,7 s**; mit `ma_schlank` 3,9 s (nur die Schale) | 390: 2,5–4,2 s | 37 / 54 KB, 7–9 Wellen | Kraftstoff absenden ≥ 2,2–3,3 s + Geocoder; Unterschrift auf der Baustelle ≈ 8 s Lesung (13-H1) | 01, 02, 03, 04, 08, 09, 10, 11, 13, 20; Staging 6,1 s (18) |
| Einsatzleitung | 3,5–4,3 s | 3,8–**6,4 s** | 390: ≈ 3–3,9 s | 21–23 / 76 KB | Wochenplan öffnen 1–1,5 s; „Baustelle überall löschen“ mehrere s | 01, 03, 05, 06, 07, 09, 12, 13, 14, 20 |
| Teamleiter | 3,8–4,2 s | 4,1–**6,4 s** | 390: ≈ 3–3,5 s | 21–23 | Unterkunft öffnen +0,8–1,5 s; Stammdaten 1,5–2 s | 05, 06, 08, 19, 20 |
| Geschäftsführung | 3,8–4,2 s | 3,8–**6,4 s** | 390: ≈ 3–3,5 s | 20 / 76 KB | Monat schließen 10–30 s (17-H2) | 05, 06, 09, 15, 16, 17, 19, 20 |
| Administrator | 3,5–4,2 s | 4,3–**6,1 s** | 390: ≈ 2–3,5 s | 20 | Stammdaten 1,5–2 s | 05, 11, 12, 15, 19, 20 |
| Unterkunft | 4,1–4,1 s | 3,9–**6,4 s** | – | 21–23 | Öffnen = 13 Abfragen (08-B4) | 08, 20 |
| Fahrgemeinschaft | 4,0–4,1 s | 4,1–**6,4 s** | – | 21–22 | Bereich öffnen kalt 0,5–1 s | 07, 20 |
| Fuhrpark | 3,6–4,4 s | 3,95–**5,8 s** | – | 21–22 | Schreiben 0,4–1,2 s | 07, 09, 20 |
| Kraftstoff | 3,6–4,1 s | 3,8–4,0 s | Leitstand warm 0,3 s / 0,7 s | 21–22; dazu ein 400 `kv_tabellen_lesen_versioniert` je Boot (10-M2) | – | 09, 10, 20 |
| Materialwirtschaft | 3,85–4,1 s | 3,9–4,3 s | – | 21–23 | Material öffnen +0,5–1,5 s, wächst mit dem Blob | 11, 14, 20 |
| LN-Management | 3,7–4,1 s | 3,8–4,3 s | ≈ 2,5–3,2 s | 21–22 | Postfach öffnen und jede Geste: Voll-Lesung 4,4–11,9 MB, mehrere s (13-H1) | 12, 13, 20 |
| Lohnbuchhaltung | 3,5–4,1 s | 3,8–4,1 s (Ausreißer 5,4 s) | ≈ 2–3 s | 21–22 | Lohn-Monat 390 2–3 s; Freigabe 1–2 s je MA; Büro „Monat übernehmen“ 10–25 s je MA (16-M6) | 15, 16, 17, 20; Staging 4,6 s (18) |
| Verwaltung | 3,9–4,0 s | 4,05–4,1 s | ≈ 2–2,5 s | 21–23 | Urlaub-Schirm Login→Schirm ≈ 6,2 s (Staging, 18) | 19, 20; Staging 4,8 s (18) |
| QM | 3,7–3,8 s | 3,9–5,0 s (kalt 5,6 s) | – | 21–22 | Checkliste/Kontrolle öffnen 1–4 s (14-H1) | 14, 20 |
| Projektmanager | 3,8–4,1 s | 3,9–4,6 s | – | 21–23 | wie QM | 14, 20 |
| Statistiker | 3,6 s | 3,9 s | – | 22 | – (Bereich 23, K4) | 20 |

**Lesart:** Die Rechte-Menge ändert den Boot kaum. Alle Dispo-Rollen laden dasselbe Kern-Bundle (1,96 MB gz, davon `geteilt` 1,14 MB). Der Mitarbeiter lädt sogar 2,04 MB und braucht 37 Anfragen in 7–9 Wellen statt 21–23, weil die Boot-Liste rollengleich ist (01-B6) und Lohn-Schlüssel, `state:personalakte` und `role_permissions` unnötig mitlaufen (04-13, 20-M7). Der Engpass nach dem Boot sind die Voll-Lesungen großer Blobs (Muster A und D), nicht die Rechenzeit.

## Plan in Wellen

**Welle 1: hoch oder Datenschutz, Aufwand bis etwa 1 PT.** Ziel: der nächste Train (r365 oder r366).

| Paket | Inhalt | Verweis | Aufwand |
|---|---|---|---|
| W1-a Datenschutz | Sicherungen aus dem Baum, `.gitignore` (Historie entscheidet der Inhaber); App-Datei-Knopf entfernen | 19-H1, 19-M1 | 1–2 h |
| W1-b MA-Projektionen | `state:conf2`, `state:conf`, `state:ist`, `state:unterkunft` in die r35-Projektion; Gegenprobe mit Bereich 38 | 01-B3, 03-H3, 08-B3 | 1–1,5 PT |
| W1-c Versionsprüfung | `state:dokumente`, `state:material`, `app:stammdaten`, `state:personalakte` in `VERSIONS_GEPRUEFT` | Muster A | ½ PT |
| W1-d Geld Büro | Obergrenze und Rückfrage für Stunden, Doppel-Tag-Warnung, DATEV-Prüfliste „ohne Stundenlohn“ | 16-H1, 16-H2, 16-H3 | 1 PT |
| W1-e Urlaub | „Urlaub/J.“ nur bei Abweichung speichern; Rest vorher/nachher bei der Genehmigung; Glocke Lohn → erreichbares Ziel; Warnschild „Sonstiges = bezahlt, nicht vom Konto“ | 19-H2, 18-H2, 18-H3, 02-H2, 02-K3 | 1,5 PT |
| W1-f Ehrliche Rückmeldung | `await` vor Toast und Glocke: Ist-Meldung, Profil, Nachweis, Plan senden; Offline-Text | 03-H2, 03-K5, 04-2, 04-3, 05-K2, 14-M5 | 1 PT |
| W1-g Sicherheit | Glocke und Push für Notfall, Problem und Absage | 01-B2 | 1–1,5 PT |
| W1-h Plan und Kasten | `addWeek`/`copyWeek` nur neue Woche; RPC ohne Versionssprung bei Gleichstand; Umbenennen auf Blur; Hinweisfeld `GeduldigesFeld` + Monatssperre | 05-H1, 06-H1, 06-M2 | 1 PT |
| W1-i Zahlen MA | Stunden nur bis heute, Zukunft „geplant“; Zeitraum nennen | 03-H1, 03-M4 | ½ PT |
| W1-j Fehlerzustände | `isError` mit Text und „erneut versuchen“: Unterkunft, Fuhrpark, Abschluss-Panel | 08-B1, 09-M3, 17-M5 | ½ PT |
| W1-k Wächter-Gate | Unterkunft- und Kraftstoff-Wächter nur mit Schreibrecht; Präsenz nur für Schreibende und nur sichtbar | 08-B2, 10-M5, 10-K1, 05-K1 | ½ PT |
| W1-l Kleine Riegel | Klärung sperrt nur die Person; FG-Plätze aus dem Fahrzeug; Fuhrpark-Lese-Gesten als `LeseKnopf`; Geocoder-Ausweichregel; LnwTab-Text + `onZuStammdaten` + `planAnlassBleibt`; Kontroll-Entwurf mit Warnung; Abschluss-Archiv im Hintergrund mit Fehlerzahl | 15-H2, 07-B-02, 09-H1, 10-H1, 12-1, 12-2, 12-5, 14-H2, 17-H2 | 3–4 PT |
| W1-m Rechte | Dispo-Wurzel abonniert `rechteAbonnieren`; Startschirm aus dem Live-Menü; `role_permissions` entprellt und nicht in der MA-App | 20-H1, 20-M1, 20-M7 | 1 PT |
| W1-n Schalter (Inhaber) | `ma_schlank` in Prod an (auf Staging getestet) | 01-B1 a, 03-M2 | 0,5 PT inkl. Abnahme |

**Welle 2: hoch mit Aufwand M, oder Fachentscheid nötig.**

| Paket | Inhalt | Verweis | Aufwand |
|---|---|---|---|
| W2-a Jahreswechsel Urlaub | Übertrag aus Rest, Verfall auf 0, Jahreslauf mit Vorschau. **Fertig vor dem 01.01.2027** | 18-H1, 18-H4, 18-K4 | 2–3 PT |
| W2-b Sätze mit Gültig-ab | Alte Tabelle nur noch als datierte Kondition, oder Feld gesperrt bei geschlossenem Monat | 17-H1, 17-M6 | 1–2 PT |
| W2-c Postfach-Rechte | Eigener Bereich `ln_postfach` nach Inhaber-Entscheid, auch serverseitig (K4-38) | 13-H2 | S–M |
| W2-d Dokumente D2 | `perf/d2-dokumente-tables` in den Train; Unterschrift liest nur eine Fiche; Rücklauf-PDF im Hintergrund | 13-H1, 14-H1, 13-M4, 13-K3 | läuft (Übergabe 5 B/C) |
| W2-e Lohn-Monatsende | Sammel-Freigabe mit einer Rückfrage; Sammel-PDF der Nachweise | 15-H1, 15-M4 | 2–3 PT |
| W2-f MA-Anträge | AU nachreichen beim MA (mit trg_15); Krank offline ohne Datei; Zurückziehen; Grund und Rückfrage sichtbar | 02-H1, 02-H3, 02-M1, 02-M2 | 2–3 PT |
| W2-g LN signiert | Inhaber-Entscheid: Folge-LN oder Rückfrage vor der Neufassung | 12-3 | 1–2 PT |
| W2-h Baustellen-Hinweise | Schlüssel `${tag}|${bi}` mit Migration | 06-H2 | 1–2 PT |
| W2-i Fehlende Schirme M | „Meine Dokumente“; Reparatur-Freigabe GF; FG-Handweg zum MA; Offline-Sperre Kontrolle | 04-1, 09-H2, 07-B-01, 14-H3 | 4–6 PT |
| W2-j Bestätigung je Zeile | RPC `schicht_bestaetigen`, Spiegel aus der Tabelle | 01-B5, 03-H3 (mittelfristig) | 2–3 PT |
| W2-k MA-Schale mit Inhalt | „Heute“ und die nächste Schicht aus dem Spiegel; rollenbezogene Boot-Liste | 01-B1 b/c, 01-B6 | 3–4 PT |
| W2-l Material | Neuladekaskade eingrenzen; Radar-Rechenfehler | 11-H2, 11-M1, 11-M2 | 1,5 PT |

**Welle 3: mittel, Struktur und Egress.**
- Blobs mit Schnitt oder Tabellen: `state:fuelreq` (10-M3), `state:material` b/c (11-H1), `state:fahrgemeinschaft(en)` (07-B-06), `state:msgs` (05-M4), `state:antraege` und `state:verwaltung` (18-M4, 19-M4), `state:lohnfreigabe` und Lohn-Historie (15-M3), Büro doppelt gelesen (16-M5), `plan:index` als Differenz (05-M3).
- Bundle `geteilt` zerlegen (K4-34), für alle 390-px-Werte über 5 s (05-H2, 07-B-12, 08-B6).
- Fachentscheide Urlaub und Lohn: Arbeitstage je Vertrag und Teilzeit (02-M4, 18-M1), anteiliger Anspruch (18-M2), Fixgehalt bei unbezahlter Abwesenheit und 6-Wochen-Grenze (16-M3), Vier-Augen-Prinzip Büro (16-M4), Teilmonat Miete (08-B5), Kontrolle je Besuch oder je Baustelle (14-M3).
- Rechte-Seite: MA-Haken ausblenden (20-M2), deutsche Server-Rechte (20-M4), ein Ort für Rechte (20-M6), fest gebundene Rollen (20-M5), Kaskaden-Recht (06-M1), Plan-Senden-Autorität (05-M2), Leserollen ohne Schreibknöpfe (Muster F).
- Sperre fail-closed als eine Regel (17-M4, 16-K5).
- Weitere mittlere Befunde der Einzeldateien in der dort genannten Reihenfolge (u. a. 04-4 bis 04-9, 09-M1/M2/M5/M6, 10-M1/M2/M4, 12-4/6/7/8, 13-M1 bis M3, 14-M2/M4, 15-M1/M2/M5/M6, 16-M1/M2/M6, 17-M1 bis M3, 18-M3/M5, 19-M2/M3).

**Welle 4: klein (Texte, Bedienung, je XS–S).**
Rohe Fehlertexte und Englisch → `schreibFehlerText`: 01-B8, 04-6, 15-M1, 15-K1. Interne Vermerke und Französisch in Texten: 14-K1, 14-K2, 15-K2, 16-K1, 09-K7. Fehlende `tt()`: 01-B10, 05-K2, 04-14. Status-Chips: 02-K1. `inputMode`/`type="time"`: 03-K1, 07-B-07. `min`: 02-K2, 07-B-08. Zeitumstellung: 01-B9, 03-K4. Alle übrigen kleinen Befunde stehen in den Einzeldateien unter „Klein“.

## Entscheidungen des Inhabers (gesammelt)

| Frage | Verweis |
|---|---|
| `ma_schlank` in Prod einschalten? | 01-B1, 03-M2 |
| Prod-Sicherungen auch aus der Git-Historie entfernen (Force-Push), und ist das Repo sichtbar? | 19-H1 |
| „Sonstiges“ und „Fortbildung“: anrechnen, streichen oder nur warnen? | 02-H2 |
| Wer nimmt LN im Postfach an? | 13-H2 |
| Signierter LN bei Planänderung: Folge-LN oder Rückfrage? | 12-3 |
| Wer darf „Baustelle überall löschen“? | 06-M1 |
| Foto statt PDF beim LN-Upload? | 01-B7 |
| Urlaubstage je Vertrag, Teilzeit, anteiliger Anspruch | 02-M4, 18-M1, 18-M2 |
| Fixgehalt bei unbezahlter Abwesenheit, Krank über 6 Wochen | 16-M3 |
| Vier-Augen-Prinzip beim Büro-Validieren | 16-M4 |
| QM/Projektmanager: Kontrolle vorbereiten? QM-Fachschirm `qmcockpit`? | 14-M1, 20-K3 |
| QM/Einsatzleitung: Baustellen-Lohn-Blocker sehen? | 15-M5 |
| Miete im Teilmonat | 08-B5 |
| Startpunkt-Änderung durch den MA sofort gültig? Wer sieht den Notfallkontakt? | 04-8, 04-5 |
| Direkter Plan-Einstieg für die Einsatzleitung auf dem Telefon | 05-H2 |
| Laufenden Monat schließen erlauben? | 17-K2 |

## Grenzen

- Alle Messungen sind lokal mit erfundenen Daten. Prod wurde nicht gemessen, Staging nur in 18 (nur Lesen).
- Die Datenschutz-Befunde 01-B3, 03-H3 und 08-B3 sind aus Code und Migrationen abgeleitet. Bestätigen muss sie Bereich 38 bzw. ein Lesetest auf Staging.
- Warm-Werte sind durchgehend geschätzt, weil die Bank nur kalt misst.
- Die Prod-Größen der Blobs stammen aus Migrationskommentaren und aus #20 (`state:conf2` 110 KB, `state:dokumente` 4,4–11,9 MB, `state:verwaltung` ≈ 188 KB). Sie wurden nicht neu gelesen.
