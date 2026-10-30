# Cockpit-Test · Kapitel 21 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 21 „Projekte, Soll/Ist und Nachträge“, `beschreibung.txt` @ `d199b2bca`, Z. 995–1032.
Verteilung: Koordinator #43 6530470772.
Testzweig: `test/cockpit-k1-k21`, Basis r363 `ad11ace5f`. Katalog und Bank von K4 sind unverändert übernommen (Cherry-pick von `test/cockpit-k4-k21` @ `b4f17dc30`).
Bank: erneut gelaufen, 14 bestanden und 4 `it.fails` (= ROT gefunden), EXIT 0 (`--pool=forks --maxWorkers=1`).
Schirm: Staging (r363), 1440 px und 390 px, Konten `p-rolle-projektmanager`, `p-rolle-chefin`. **Nur gelesen:** Kein Statusknopf gedrückt, nichts angelegt. „Machbarkeit prüfen“ ist eine Simulation und schreibt nichts. Fotos liegen im Scratchpad.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank (K4) | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K21.1 | Projekt verbindet mehrere Baustellen/Einsätze | GRÜN | Projekte: „Jedes Projekt (Maßnahme) sammelt seine Baustellen über die Nummern des Kastens“; VT2609-B01: Verlauf je Monat „▸ 10 / 19 / 2 Baustellen“. Foto `k21-pm-b01-Monat-1440.png` | **GRÜN** |
| K21.2 | Anlegen mit Kunde, Nummer, Budget | GRÜN | „➕ Neues Projekt“; Karten mit Kunde, Projekt-Nr. (📋 BE-PM-…), Budget, Soll (Formular nicht geöffnet) | **GRÜN** |
| K21.3 | Verbindung über Projekt- oder Auftragsnummer | GRÜN | „Projekt-Nr. zuerst, sonst A-Nummer“ | **GRÜN** |
| K21.4 | Erkannte Nummern werden zur Übernahme angeboten | GRÜN | „💡 Nummern im Plan OHNE Projekt — übernehmen legt das Projekt an“ (390 px). Foto `k21-pm-liste-390.png` | **GRÜN** |
| K21.5 | Vorschlag erzeugt kein Projekt | GRÜN | Gleicher Satz: „(nichts geschieht automatisch)“ | **GRÜN** |
| K21.6 | Rahmen gegen Ist | GRÜN | „Rahmen: 25500,00 € (24000,00 € + 1500,00 € genehmigte Nachträge) · 8 % · Rest: 23500,00 €“ | **GRÜN** |
| K21.7 | Wochen-, Monats-, Jahressichten | GRÜN | Projekt › Verlauf: Knöpfe KW / Monat / Jahr, alle drei umgeschaltet. Foto `k21-pm-b01-KW-1440.png`, `-Monat-`, `-Jahr-` | **GRÜN** |
| K21.8 | Abweichungen früh erkennen | GRÜN | Karten zeigen „Soll 5,0 h · Ist 340,6 h · Abweichung +335,6 h“. Die 80/100-%-Schwelle ist auf Staging nicht erreichbar, weil kein Projekt einen Preis hat | **GRÜN** |
| K21.9 | Ist aus der tatsächlichen Entwicklung | ROT | **Am Schirm bestätigt.** VT2609-B01: „Verlauf — 39 Schichten · 340,6 h“ = 2026-09 154,2 h + 2026-10 169,9 h + **2026-11 16,5 h (3 Schichten)**. Die November-Schichten liegen nach heute (30.10.) und zählen trotzdem als Ist (Karte „IST 340,6 h“). Foto `k21-pm-b01-Monat-1440.png` | **ROT** (Fix `fix/luecken-statistik`) |
| K21.10 | Ohne Soll keine aussagekräftige Abweichung | GRÜN | „Kein Preis hinterlegt — Budgetverbrauch nicht messbar“; „Soll — · Abweichung —“ statt 0 | **GRÜN** |
| K21.11 | Machbarkeit führt Quellen zusammen | GRÜN | „🧭 Machbarkeit prüfen“ ohne Funktion: „Kein Ergebnis: Zeitraum, Funktionen, Wochenplan oder Stammdaten fehlen — ohne sie lässt sich nichts gegenüberstellen.“ Foto `k21-pm-machbarkeit-1440.png` | **GRÜN** |
| K21.12 | Kandidat braucht fachliche Bewertung | GRÜN | „Nachtrag-Kandidaten — die Maschine erkennt, der Mensch entscheidet (45) … ist noch kein Nachtrag“; Knopf „⚖ Als Nachtrag erfassen“ | **GRÜN** |
| K21.13 | Nachtrag mit Einsätzen und Nachweisen | ROT | **Am Schirm bestätigt.** Die Nachtragskarte (N-001, eingereicht) zeigt Betrag, Stunden, Typ, Kommentar und „📄 PDF (für den Kunden)“. Anhang, Einsatz- und LN-Bezug fehlen. QCM K21.13 = a verlangt beides (LOS-G1, offen). Foto `k21-pm-nachtrag-1440.png` | **ROT** |
| K21.14 | Kreislauf erfasst → … → abgerechnet | GRÜN | Eingereicht: GF sieht „→ genehmigt (Kunde) · → abgelehnt (Kunde) · → zur Prüfung geben“; genehmigt: „→ abgerechnet“. Foto `k21-gf-nachtrag-1440.png` | **GRÜN** |
| K21.15 | PM bereitet vor; Erfassung ≠ Kundenzustimmung | GRÜN | Der PM sieht bei „Eingereicht“ nur „→ zur Prüfung geben“, nicht „genehmigt“; „1234,56 € Nachträge sind noch nicht genehmigt — sie zählen erst mit dem Ja des Kunden.“ | **GRÜN** |
| K21.16 | Entscheidung auch am Server geschützt | ROT | Kein Schirm-Ort (Server-Regel). ROT laut Bank (`state:nachtraege` nur an Bereich `projekte` gebunden) | **ROT** (n/a Schirm) |
| K21.17 | Nach Genehmigung Rechnung und Zahlung gesondert | FRAGE | Genehmigter Nachtrag (BE-GF2 N-001): Knopf „→ abgerechnet“ ohne Feld für eine Rechnungsnummer. Der PM sieht ihn ebenfalls | **FRAGE ✓** (QCM K21.17 = a: RE-Nr. Pflicht, Eingang freiwillig; LOS-G1, offen) |
| K21.18 | Verfolgbar bis zur Abrechnung, auch ein Fehler | ROT | **Am Schirm bestätigt.** Keine Nachtragskarte bietet Ändern oder Stornieren; die Knöpfe sind nur Statusübergänge | **ROT** (Fix `fix/luecken-aufgaben` @ `a45bd0b3c`) |

## Stand

- 30.10.2026 ~20:05Z: **18 Punkte · GRÜN 13 · ROT 4 (K21.9, K21.13, K21.16, K21.18) · FRAGE 1 (K21.17 ✓) · offen 0.** Bank 14 + 4 erwartet rot. Schirm: 17 gespielt, K21.16 hat keinen Schirm-Ort.
- Die vier ROT waren aus der Phase A von K4 bekannt. Drei davon (K21.9, K21.13, K21.18) sind jetzt **am Schirm auf Staging bestätigt**. Sie gehen an FEHLER-1/K1-MONTAGE (Post auf #43).
