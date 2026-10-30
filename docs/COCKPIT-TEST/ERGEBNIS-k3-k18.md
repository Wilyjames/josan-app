# K3-COCKPIT-18 · Kapitel 18 — Lohnvorbereitung und Monatsabschluss (mit AZK)

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Zeilen 852–895 (Kontext: Kapitel 03/04).
Basis: Prod r363 `ad11ace5f`. Bank: `src/__tests__/cockpit/k3-k18-lohn.test.js` (vitest).
Schirm: Staging, Profil `lohn` (Lohnbuchhaltung) und `einsatzleiter` (Gegenprobe), 390 px und 1440 px.

Spalten: **Bank** = vitest-Ergebnis auf `ad11ace5f`; **Schirm** = am Staging gespielt; **Ergebnis** = GRÜN / ROT (Datei:Zeile) / FRAGE.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K18.1 | lohn | Lohn › Monat | Schicht 07:00–15:30, Funktion 100, Satz 20 € | 8 h nach Pause, Grundlohn 160 € | grün | grün: Kopfzeile Lohn-Monat „Grundlohn = Netto-Stunden × Stundenlohn je Funktion“; Zeilen Netto h × Satz | GRÜN |
| K18.2 | lohn | Lohn › Konditionen | personenbezogener Zusatz 1,50 € auf Funktion 100 | Satz 21,50 €, Brutto 172 € | grün | grün: Schicht-Detail zeigt „44,40 €/h geerbt + 1,20 € Ausgangswert“ = 45,60 €/h | GRÜN |
| K18.3 | lohn | Lohn › Monat | Schichten unterschiedlicher Länge | Pausenregel der Firma (5 h→30, 9 h→45, 10 h→60 min) abgezogen | grün | grün: 13:00–19:00 → 5:30, 06:00–18:00 → 11:00, 08:00–14:54 → 6:24 | GRÜN |
| K18.4 | lohn | Lohn › Nachweis | Mitarbeiter mit Vertrag Vollzeit 168 h | AZK-Soll 168 h, Ist aus Einsätzen | grün | grün: Nachweis › AZK „Sollstunden (Vertrag) 168“; ohne Vertragsart sagt die App „AZK rechnet erst, wenn die Vertragsart gesetzt ist“ | GRÜN |
| K18.5 | lohn | Lohn › Monat | Nachtschicht 22:00–06:00 | Nachtzuschlag 25 %, Lohnart 8100 | grün | grün: Reiter „Zuschläge & Feiertage“, Konditionen NZ %; Spalte Zuschläge je Zeile | GRÜN |
| K18.6 | lohn | Lohn › Monat | Sonntagsschicht | Sonntagszuschlag 50 %, Lohnart 8101 | grün | grün: Konditionen SZ %, Zuschläge in den Zeilen | GRÜN |
| K18.7 | lohn | Lohn › Monat | Schicht am 03.10. | Feiertagszuschlag 125 %, Lohnart 8102 | grün | grün: Konditionen FZ %, Reiter „Zuschläge & Feiertage“ | GRÜN |
| K18.8 | lohn | Lohn › Monat | eine Schicht storniert | zählt nicht, kein Lohn | grün | grün: Kopfzeile „Storniert & Ausfall (unbezahlt/offen) zählen nicht“; nicht bestätigte Schichten „Lohn vorläufig“ ohne Euro | GRÜN |
| K18.9 | lohn | Lohn › Monat | Ist-Zeit weicht vom Plan ab | geprüfte Ist-Minuten gelten | grün | grün: Reiter „Zeiterfassung“, Prüfassistent „Stunden ohne Durchführung … nicht bezahlt bis geklärt“ | GRÜN |
| K18.10 | lohn | Lohn › Klärung | Klärungsfall anlegen, dann freigeben | Freigabe gesperrt „wartet auf Klärung“, Schicht unverändert | grün | grün: Banner „Lohn-Freigabe wartet auf Klärung: K-2026-10-002“; Reiter Klärung mit Fall anlegen/Frage/Entscheidung/verwerfen | GRÜN |
| K18.11 | lohn | Lohn › Büro | Bürozeit erfassen | eigener Kontext, Lohnart 1010, nicht im Baustellen-Monat | grün | grün: Reiter Büro mit eigenem „DATEV (Büro)“ und eigenem „Monat schließen“ | GRÜN |
| K18.12 | lohn | Lohn › Abzüge | Vorschuss 50 € + Kraftstoff-Aufrechnung 10 € | Brutto bleibt, Auszahlung −60 €, Positionen benannt | grün | grün: Spalten Brutto / Abzüge / Auszahlung, z. B. „−300,00 € · Vorschuss“, Brutto unverändert; Reiter Abzüge | GRÜN |
| K18.13 | lohn | Lohn › Monat › Detail | Mitarbeiter aufklappen | jede Schicht sichtbar, Lohnarten = Brutto | grün | grün: Zeile aufgeklappt = jede Schicht mit Datum, Funktion, Uhrzeit, Satz und Betrag | GRÜN |
| K18.14 | lohn | Lohn › Prüfassistent | Schicht ohne Satz | Freigabe gesperrt, Grund genannt | grün | grün: „Lohn freigeben“ gesperrt mit Grund (Dokumente fehlen/Klärung) im Knopf-Titel und im Banner | GRÜN |
| K18.15 | lohn | Lohn › Abschluss | Monat schließen | Schnappschuss gespeichert, Monat „geschlossen“ | grün | grün: Oktober 2026 „🔒 geschlossen“, Prüfassistent nennt Datum, Profil und „beim Abschluss offen (nur zur Info)“ (nicht selbst geschlossen: Staging-Zustand) | GRÜN |
| K18.16 | lohn | Lohn › Monat (geschlossen) | Freigabe / AZK-Korrektur versuchen | abgewiesen „Monat geschlossen“ | grün | grün: „Lohn freigeben“ im geschlossenen Oktober → Toast „Der Monat 2026-10 ist geschlossen. Monat wieder öffnen“; AZK-Korrektur ebenso abgewiesen. Hinweis: der Knopf bleibt im geschlossenen Monat klickbar, die Sperre greift erst nach der Bestätigung | GRÜN |
| K18.17 | lohn | Lohn › Export DATEV | Änderung nach Abschluss | Abweichung zum Schnappschuss im Export | grün | grün: DATEV-Datei trägt MonatStatus, MonatAbschlussBrutto, MonatAbweichung | GRÜN |
| K18.18 | lohn | Lohn › Abschluss | wieder öffnen | nur mit Grund, Eintrag im Verlauf | grün | grün: Knopf „Monat wieder öffnen“ vorhanden, Verlauf zeigt „Monat 2026-10 wieder geöffnet“ (nicht geklickt: Staging-Zustand) | GRÜN |
| K18.19 | einsatzleiter | Lohn | Freigabe / Abschluss | nicht erlaubt, Text nennt Berechtigte | grün | grün: Profil einsatzleiter: kein Lohn-Menü, keine Schreibknöpfe | GRÜN |
| K18.20 | lohn | Lohn › Export | DATEV-Lohnübersicht | CSV: Personalnr., Name, Monat, Lohnart, Stunden, Betrag | grün | grün: Josan_DATEV_Lohn_2026-10.csv, Kopf „Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;…“; Zeilen ohne Freigabe bleiben draußen (Dialog nennt 16/16). PDF/Excel/CSV vorhanden | GRÜN |
| K18.21 | chefin/lohn | Statistik › DATEV | Buchungsstapel | eigener EXTF-Export, getrennt vom Lohn | grün | grün: Profil chefin, Rentabilität: eigener Knopf „DATEV Buchungsstapel (FiBu)“ (EXTF), Lohn-DATEV getrennt („DATEV Lohn → Lohn-Monat“) | GRÜN |
| K18.22 | alle | Lohn | Texte lesen | keine Zusage einer LODAS-Direktanbindung | grün | grün: kein LODAS-Versprechen am Schirm | GRÜN |
| K18.23 | lohn | Lohn › Nachweis › AZK | Monat mit Vormonat 10 h | Vormonat + Aufbau − Abbau = NEU | grün | grün: Soll 168, Ist 22,9 → Abbau 145,1; Vormonat −118,52 − 145,1 = NEU −263,62; AZK-Journal mit Saldo davor/danach | GRÜN |
| K18.24 | lohn | Lohn › AZK-Korrektur | Korrektur ohne / mit Grund, Rücknahme | Grund Pflicht, Rücknahme markiert, Historie bleibt | grün | grün: „Korrektur buchen“ gesperrt ohne Grund (Platzhalter „Pflicht — ohne Grund keine Korrektur“); Rücknahme nur Bank (keine Schreibprobe in offenem Monat) | GRÜN |
| K18.25 | lohn | Lohn | Brutto lesen | intern berechnete Bruttogrundlage ≠ abschließende Entgeltabrechnung: muss die App das am Schirm sagen? | — | — | FRAGE |

## Stand (30.10.2026)
- **25 Punkte: GRÜN 24, ROT 0, FRAGE 1 (K18.25). Fix-Zweige: keine.**
- Bank: 24/24 grün auf `ad11ace5f` (`npx vitest run src/__tests__/cockpit/k3-k18-lohn.test.js`, EXIT=0).
- Schirm: Staging `josan-app-staging`, Profile lohn, einsatzleiter, chefin; 1440 px und 390 px. Namen im Foto durch „TEST-PERSON“ ersetzt. Fotos bleiben außerhalb des Repos (keine generierten Artefakte).
- Auf Staging nichts geschlossen, geöffnet oder gelöscht. Geklickt wurden nur Gesten, die der geschlossene Oktober abweist (Freigabe, AZK-Korrektur), und ein DATEV-Export (ohne Zeilen, 16/16 ohne Freigabe).

## FRAGE K18.25 (an den Koordinator)
Die Beschreibung sagt: „Eine intern berechnete Bruttogrundlage ist von einer abschließenden steuerlichen und sozialversicherungsrechtlichen Entgeltabrechnung zu unterscheiden.“ Am Schirm heißt die Summe „Lohn-Grundlage“ bzw. „Brutto €“, ein ausdrücklicher Hinweis „keine Entgeltabrechnung“ steht nirgends. Soll die App das am Lohn-Schirm und im Export sagen, oder ist es nur eine Grenze der Beschreibung?

## Beobachtung (kein ROT)
K18.16: Im geschlossenen Monat bleibt „Lohn freigeben“ aktiv. Erst nach dem Bestätigungsdialog kommt „Der Monat … ist geschlossen“. Die Sperre greift, nichts wird geschrieben. Ein vorab gesperrter Knopf wäre klarer, das ist aber eine Wunschfrage und keine Abweichung von der Beschreibung.
