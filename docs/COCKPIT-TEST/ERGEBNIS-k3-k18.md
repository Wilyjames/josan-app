# K3-COCKPIT-18 · Kapitel 18 — Lohnvorbereitung und Monatsabschluss (mit AZK)

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, Zeilen 852–895 (Kontext: Kapitel 03/04).
Basis: Prod r363 `ad11ace5f`. Bank: `src/__tests__/cockpit/k3-k18-lohn.test.js` (vitest).
Schirm: Staging, Profil `lohn` (Lohnbuchhaltung) und `einsatzleiter` (Gegenprobe), 390 px und 1440 px.

Bank und Schirm je GRÜN / ROT / offen / FRAGE. Ergebnis GRÜN nur, wenn Bank UND Schirm grün sind (Vorgabe #20 6525754955). Befund: Bank (vitest auf `ad11ace5f`) und Schirm (Staging). Lücke: ID aus `docs/AUDIT-BUSINESS-2026-10-30/LUECKEN-STAND.md` (`audit/business-gesamt`), Bereiche 15–17, und K1-AZK. Eine Lücke neben GRÜN heißt: Die Aussage der Beschreibung hält heute, die Lücke betrifft denselben Ablauf und wird in ihrem Zweig behoben. Daraus folgt kein neuer Fix-Zweig.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke |
|---|---|---|---|---|---|---|---|---|---|---|
| K18.1 | lohn | Lohn › Monat | Schicht 07:00–15:30, Funktion 100, Satz 20 € | 8 h nach Pause, Grundlohn 160 € | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Kopfzeile Lohn-Monat „Grundlohn = Netto-Stunden × Stundenlohn je Funktion“; Zeilen Netto h × Satz | — | — |
| K18.2 | lohn | Lohn › Konditionen | personenbezogener Zusatz 1,50 € auf Funktion 100 | Satz 21,50 €, Brutto 172 € | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Schicht-Detail zeigt „44,40 €/h geerbt + 1,20 € Ausgangswert“ = 45,60 €/h | — | 17-H1 |
| K18.3 | lohn | Lohn › Monat | Schichten unterschiedlicher Länge | Pausenregel der Firma (5 h→30, 9 h→45, 10 h→60 min) abgezogen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm 13:00–19:00 → 5:30, 06:00–18:00 → 11:00, 08:00–14:54 → 6:24 | — | — |
| K18.4 | lohn | Lohn › Nachweis | Mitarbeiter mit Vertrag Vollzeit 168 h | AZK-Soll 168 h, Ist aus Einsätzen | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Nachweis › AZK „Sollstunden (Vertrag) 168“; ohne Vertragsart sagt die App „AZK rechnet erst, wenn die Vertragsart gesetzt ist“ | — | K1-AZK (`feat/azk-einstellungen`) |
| K18.5 | lohn | Lohn › Monat | Nachtschicht 22:00–06:00 | Nachtzuschlag 25 %, Lohnart 8100 | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Reiter „Zuschläge & Feiertage“, Konditionen NZ %; Spalte Zuschläge je Zeile | — | 15-K4 |
| K18.6 | lohn | Lohn › Monat | Sonntagsschicht | Sonntagszuschlag 50 %, Lohnart 8101 | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Konditionen SZ %, Zuschläge in den Zeilen | — | — |
| K18.7 | lohn | Lohn › Monat | Schicht am 03.10. | Feiertagszuschlag 125 %, Lohnart 8102 | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Konditionen FZ %, Reiter „Zuschläge & Feiertage“ | — | — |
| K18.8 | lohn | Lohn › Monat | eine Schicht storniert | zählt nicht, kein Lohn | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Kopfzeile „Storniert & Ausfall (unbezahlt/offen) zählen nicht“; nicht bestätigte Schichten „Lohn vorläufig“ ohne Euro | — | — |
| K18.9 | lohn | Lohn › Monat | Ist-Zeit weicht vom Plan ab | geprüfte Ist-Minuten gelten | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Reiter „Zeiterfassung“, Prüfassistent „Stunden ohne Durchführung … nicht bezahlt bis geklärt“ | — | 15-M6 |
| K18.10 | lohn | Lohn › Klärung | Klärungsfall anlegen, dann freigeben | Freigabe gesperrt „wartet auf Klärung“, Schicht unverändert | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Banner „Lohn-Freigabe wartet auf Klärung: K-2026-10-002“; Reiter Klärung mit Fall anlegen/Frage/Entscheidung/verwerfen | — | 15-H2 |
| K18.11 | lohn | Lohn › Büro | Bürozeit erfassen | eigener Kontext, Lohnart 1010, nicht im Baustellen-Monat | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Reiter Büro mit eigenem „DATEV (Büro)“ und eigenem „Monat schließen“ | — | 16-H1, 16-H2, 16-H3, 16-M2 |
| K18.12 | lohn | Lohn › Abzüge | Vorschuss 50 € + Kraftstoff-Aufrechnung 10 € | Brutto bleibt, Auszahlung −60 €, Positionen benannt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Spalten Brutto / Abzüge / Auszahlung, z. B. „−300,00 € · Vorschuss“, Brutto unverändert; Reiter Abzüge | — | — |
| K18.13 | lohn | Lohn › Monat › Detail | Mitarbeiter aufklappen | jede Schicht sichtbar, Lohnarten = Brutto | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Zeile aufgeklappt = jede Schicht mit Datum, Funktion, Uhrzeit, Satz und Betrag | — | 15-M4 |
| K18.14 | lohn | Lohn › Prüfassistent | Schicht ohne Satz | Freigabe gesperrt, Grund genannt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm „Lohn freigeben“ gesperrt mit Grund (Dokumente fehlen/Klärung) im Knopf-Titel und im Banner | — | 15-M6 |
| K18.15 | lohn | Lohn › Abschluss | Monat schließen | Schnappschuss gespeichert, Monat „geschlossen“ | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Oktober 2026 „🔒 geschlossen“, Prüfassistent nennt Datum, Profil und „beim Abschluss offen (nur zur Info)“ (nicht selbst geschlossen: Staging-Zustand) | — | 17-H2, 17-K2 |
| K18.16 | lohn | Lohn › Monat (geschlossen) | Freigabe / AZK-Korrektur versuchen | abgewiesen „Monat geschlossen“ | GRÜN | GRÜN | GRÜN | Bank grün; Schirm „Lohn freigeben“ im geschlossenen Oktober → Toast „Der Monat 2026-10 ist geschlossen. Monat wieder öffnen“; AZK-Korrektur ebenso abgewiesen. Hinweis: der Knopf bleibt im geschlossenen Monat klickbar, die Sperre greift erst nach der Bestätigung | — | 17-H1 |
| K18.17 | lohn | Lohn › Export DATEV | Änderung nach Abschluss | Abweichung zum Schnappschuss im Export | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Lohn › Monatsabschluss Oktober (geschlossen): „Der Monat hat sich seit dem Abschluss verändert: 9897,60 € → 35203,92 € (+25306,32 €). Bitte erklären oder Monat neu abschließen.“, ebenso für die Auszahlung; die DATEV-Datei trägt MonatStatus/MonatAbschlussBrutto/MonatAbweichung | — | 17-H1 |
| K18.18 | lohn | Lohn › Abschluss | wieder öffnen | nur mit Grund, Eintrag im Verlauf | GRÜN | GRÜN | GRÜN | Bank grün; Schirm „Monat wieder öffnen“ öffnet das Feld „Warum wird der Monat wieder geöffnet?“, „Öffnen“ bleibt ohne Grund gesperrt (DOM disabled=true), abgebrochen, Monat blieb geschlossen; Verlauf „5 Einträge · zuletzt geöffnet …“ | — | 17-M1, 17-M2, 17-K1 |
| K18.19 | einsatzleiter | Lohn | Freigabe / Abschluss | nicht erlaubt, Text nennt Berechtigte | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Profil einsatzleiter: kein Lohn-Menü, keine Schreibknöpfe | — | 15-M5 |
| K18.20 | lohn | Lohn › Export | DATEV-Lohnübersicht | CSV: Personalnr., Name, Monat, Lohnart, Stunden, Betrag | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Josan_DATEV_Lohn_2026-10.csv, Kopf „Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;…“; Zeilen ohne Freigabe bleiben draußen (Dialog nennt 16/16). PDF/Excel/CSV vorhanden | — | 15-K1 |
| K18.21 | chefin/lohn | Statistik › DATEV | Buchungsstapel | eigener EXTF-Export, getrennt vom Lohn | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Profil chefin, Rentabilität: eigener Knopf „DATEV Buchungsstapel (FiBu)“ (EXTF), Lohn-DATEV getrennt („DATEV Lohn → Lohn-Monat“) | — | — |
| K18.22 | alle | Lohn | Texte lesen | keine Zusage einer LODAS-Direktanbindung | GRÜN | GRÜN | GRÜN | Bank grün; Schirm kein LODAS-Versprechen am Schirm | — | — |
| K18.23 | lohn | Lohn › Nachweis › AZK | Monat mit Vormonat 10 h | Vormonat + Aufbau − Abbau = NEU | GRÜN | GRÜN | GRÜN | Bank grün; Schirm Soll 168, Ist 22,9 → Abbau 145,1; Vormonat −118,52 − 145,1 = NEU −263,62; AZK-Journal mit Saldo davor/danach | — | K1-AZK (`feat/azk-einstellungen`) |
| K18.24 | lohn | Lohn › AZK-Korrektur | Korrektur ohne / mit Grund, Rücknahme | Grund Pflicht, Rücknahme markiert, Historie bleibt | GRÜN | GRÜN | GRÜN | Bank grün; Schirm November 2026: „Korrektur buchen“ ohne Grund gesperrt; TEST-COCKPIT-Korrektur +0,5 h gebucht → eigene Zeile im AZK-Journal mit Grund, Autor, Datum, Saldo −392,87 → −392,37; Rücknahme-Dialog ohne Grund gesperrt; nach Rücknahme steht die Zeile als „ZURÜCKGENOMMEN“ weiter da und das Journal zählt sie nicht mehr (Saldo −392,87). Im geschlossenen Oktober abgewiesen | — | K1-AZK (`feat/azk-einstellungen`) |
| K18.25 | lohn | Lohn | Brutto lesen | intern berechnete Bruttogrundlage ≠ abschließende Entgeltabrechnung: muss die App das am Schirm sagen? | FRAGE | FRAGE | FRAGE | siehe FRAGE K18.25 unten | — | — |

## Stand (30.10.2026)
- **25 Punkte: Bank grün 24, Schirm grün 24 → GRÜN 24, ROT 0, FRAGE 1 (K18.25). Fix-Zweige: keine.**
- Bank: 24/24 grün auf `ad11ace5f` (`npx vitest run src/__tests__/cockpit/k3-k18-lohn.test.js`, EXIT=0).
- Schirm: Staging `josan-app-staging`, Profile lohn, einsatzleiter, chefin; 1440 px und 390 px. Namen im Foto durch „TEST-PERSON“ ersetzt. Fotos bleiben außerhalb des Repos (keine generierten Artefakte).
- Auf Staging nichts geschlossen, geöffnet oder gelöscht. Geklickt wurden nur Gesten, die der geschlossene Oktober abweist (Freigabe, AZK-Korrektur), ein DATEV-Export (ohne Zeilen, 16/16 ohne Freigabe), das Wiederöffnen-Feld (abgebrochen) und im offenen November eine AZK-Korrektur „TEST-COCKPIT K18.24 Schirmprobe“ (+0,5 h), die danach mit Grund zurückgenommen wurde (markiert, nicht gelöscht).

## FRAGE K18.25 (an den Koordinator)
Die Beschreibung sagt: „Eine intern berechnete Bruttogrundlage ist von einer abschließenden steuerlichen und sozialversicherungsrechtlichen Entgeltabrechnung zu unterscheiden.“ Am Schirm heißt die Summe „Lohn-Grundlage“ bzw. „Brutto €“, ein ausdrücklicher Hinweis „keine Entgeltabrechnung“ steht nirgends. Soll die App das am Lohn-Schirm und im Export sagen, oder ist es nur eine Grenze der Beschreibung?

## Fragen an den Inhaber
- K18.25 : L'application doit-elle dire explicitement, à l'écran Lohn et dans l'export, que le brut calculé est une base interne et non une fiche de paie définitive (impôts et cotisations) ? (recommandation : oui, une ligne fixe sous le total et dans l'en-tête de l'export, sans changer aucun calcul)

## Beobachtungen zu Lücken (am Schirm gesehen)
- **17-K2** („Laufender Monat schließbar“, wartet auf Inhaber E-neu #43 6524348958): Auf Staging ist Oktober 2026 seit dem 08.10.2026 geschlossen, erzwungen von der Lohnbuchhaltung, also mitten im laufenden Monat. Das ist ein Beleg für die Lücke.
- **17-K1** („Werksreset“-Fußzeile steht immer da): Am Schirm r363 steht „🏭 Werksreset ausgeführt: Monat geschlossen → offen“ weiterhin. Der Fix liegt in `fix/k3-saetze-gueltig` (RENDU). Nach dem Deploy spiele ich ihn nach.

## Beobachtung (kein ROT)
- K18.24: Die AZK-Korrektur des Test-Kontos `p-rolle-lohn` trägt als Autor „Lohnbüro“ (Rückfall in `azk.js#akteurVon`, das Konto hat keine Personen-Akte). Die Beschreibung verlangt einen Autor; der ist da, nennt aber nicht die Person.
K18.16: Im geschlossenen Monat bleibt „Lohn freigeben“ aktiv. Erst nach dem Bestätigungsdialog kommt „Der Monat … ist geschlossen“. Die Sperre greift, nichts wird geschrieben. Ein vorab gesperrter Knopf wäre klarer, das ist aber eine Wunschfrage und keine Abweichung von der Beschreibung.
