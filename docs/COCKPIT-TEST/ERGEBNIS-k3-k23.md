# Cockpit-Test · Kapitel 23 — Geschäftsführung und Teamkoordination

Auftrag #20 6524717732 · Agent K3-COCKPIT-23 · Testzweig `test/cockpit-k3-k23` (Basis r363 `ad11ace5f`)
Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, S. 23/32 (Zusammenhang: Kap. 03, 04, 05)
Bank: `src/modules/koordination/__tests__/cockpit-k23-gf-teamkoordination.test.jsx` (ein `describe` je Punkt)

Legende: **GRÜN** · **ROT** (Befund Datei:Zeile) · **FRAGE** (an den Koordinator). Schirm = Staging, 390 px und Desktop, Präfix „TEST-COCKPIT“.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet (Beschreibung) | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K23.1 | GF | Zahlen-Cockpit (`gfcockpit`) › Gesamtlage, Dashboards je Abteilung | öffnen | Erlöse, Kosten, Ergebnis und eine Übersicht je Fachbereich | grün | grün (390 + 1280) | **GRÜN** |
| K23.2 | GF | Zahlen-Cockpit › Kacheln | Metrik lesen | Zahl ist mit offenen Vorgängen verknüpft (`data-entscheidung`) | grün | grün (390 + 1280) | **GRÜN** |
| K23.3 | GF | Zahlen-Cockpit › Kachel / Digest | Kachel oder „Öffnen“ tippen | führt von der Zusammenfassung zum Ursprung | grün | grün (390 + 1280) | **GRÜN** |
| K23.4 | GF | Morgen-Digest › Vorgang | „Als Aufgabe“ | aus der Auffälligkeit wird eine Aufgabe (Verantwortlicher, Bezug) | grün | nur Bank (Staging-Fall nicht herstellbar ohne Schreiben in Fremdbereiche) | **GRÜN** |
| K23.5 | GF | Morgen-Digest | lesen | bündelt fehlende Bestätigungen, offene Nachweise, auslaufende Unterlagen, problematische Aufträge, verspätete Rückgaben | grün | grün (390 + 1280) | **GRÜN** |
| K23.6 | GF | Morgen-Digest › „Heute zuerst“ | lesen | Dringlichkeit statt Menge | grün | grün (390 + 1280) | **GRÜN** |
| K23.7 | GF/TL | Morgen-Digest / Radar | — | wiederkehrender Punkt wird als organisatorisches Problem erkennbar | todo | — | **FRAGE** |
| K23.8 | TL, GF | Koordination › Aufgabe zuweisen; GF › Aufgabe zuweisen | Aufgabe an Abteilung | ohne Empfänger keine Aufgabe; mit Abteilung dort sichtbar | grün | grün (390 + 1280) | **GRÜN** |
| K23.9 | TL, GF | Aufgabe zuweisen | ohne Termin zuweisen | „braucht … einen Termin“ | todo | Aufgabe ohne Termin angenommen (1280) | **FRAGE** |
| K23.10 | Abteilung → TL | Aufgabe › Organisation / Nachricht | Frist vorschlagen, TL akzeptiert, Antwort | vorgeschlagene Frist und Antwort halten die Rückkopplung offen | grün | nur Bank (Staging-Fall nicht herstellbar ohne Schreiben in Fremdbereiche) | **GRÜN** |
| K23.11 | TL | Überwachung, Radar | lesen | Aufgaben und Entscheidungen werden verfolgt, überfällig nach maßgeblicher Frist | grün | grün (390 + 1280) | **GRÜN** |
| K23.12 | TL | Ziele | Rückmeldung, Prüfung | Entwicklung vereinbarter Ziele; „gemeldet“ ist kein „erreicht“ | grün | grün (390 + 1280) | **GRÜN** |
| K23.13 | Fachbereich → GF/TL | Bericht senden / Berichte lesen | Bericht mit Kennzahlen | Fachbereich fasst zusammen, Leitung liest | grün | nur Bank (Staging-Fall nicht herstellbar ohne Schreiben in Fremdbereiche) | **GRÜN** |
| K23.14 | TL | Einsatztabelle, Material, Fuhrpark | schreiben versuchen | Übersicht ≠ Schreibrecht; Plan-Schreibrecht nur Admin, GF, Einsatzleitung | grün | grün (390 + 1280) | **GRÜN** |
| K23.15 | GF | Morgen-Digest, Gesamtlage | ohne Messung öffnen | Lücken werden genannt („nicht gelesen“, „nicht gemessen“) | grün | nur Bank (Staging-Fall nicht herstellbar ohne Schreiben in Fremdbereiche) | **GRÜN** |
| K23.16 | GF | Zahlen-Cockpit › Dashboards je Abteilung | ohne Messung öffnen | „Ein leerer Zähler ist keine Entwarnung“ — auch auf den Kacheln | **rot** | Staging misst alles → Fall tritt nicht auf; Bank rot | **ROT** |
| K23.17 | GF | Zahlen-Cockpit › Kachel Einsatzleitung | lesen | die Zahl trägt den Namen dessen, was sie zählt | **rot** | **„0 Schichten“ neben „nicht bestätigt: 36“** (390 + 1280) | **ROT** (in Prüfung) |

## Befunde

**K23.16 ROT — die Abteilungs-Kacheln machen aus „nicht gemessen“ eine grüne Null.**
- `src/modules/koordination/components/GfCockpit.jsx:291` übergibt `unbestaetigt: ub.badge || 0`, auch wenn die Woche fehlt oder noch lädt. Die Warteschlange im selben Calc (Z. 321) bekommt dafür richtig `undefined` und sagt „nicht gemessen“. Die Kachel zeigt dagegen „nicht bestätigt: 0“ in Grün.
- `src/modules/koordination/logic.js:1685–1696` (`abteilungsKacheln`, `num = +x || 0`) macht jede fehlende Zahl zu 0 und färbt sie `gruen`.
- `GfCockpit.jsx:644` (`c.haupt`) zeigt die Euro-Beträge der Kacheln (Kraftstoff, Fuhrpark, Verwaltung, Lohn, Statistiker) als „0,00 €“, obwohl `geldFehler` gesetzt ist. Die Gesamtlage darüber sagt für denselben Fall richtig „nicht gemessen“ (Z. 448).
- Bank: K23.16 (2 Fälle), heute rot.

**K23.17 ROT (Schirm, 30.10.) — „0 Schichten“ neben „nicht bestätigt: 36“ in derselben Woche.**
- `GfCockpit.jsx:291`: `schichten: computeWeek(week).schichten`. Dort zählen nur Einsätze mit `wirk.zaehlt`, nicht die geplanten (`src/lib/woche.js:917`, `opts.basis` nicht gesetzt).
- „nicht bestätigt“ zählt dagegen die geplanten Zeilen derselben Woche (`bestaetigung/hooks.js:150`).
- Die GF liest deshalb eine Woche ohne Schichten, die zugleich 36 unbestätigte Schichten hat. Bank K23.17 rot (geplante, unbestätigte Schichten → Kachel 0).

## Fragen an den Koordinator

- **K23.7:** Ab wann gilt ein Punkt als „wiederkehrend“ (wie oft, in welchem Zeitraum)? Und was soll dann statt einer weiteren Erinnerung entstehen, z. B. eine Aufgabe an den Teamleiter „organisatorisch klären“? Heute kennt der Digest keine Wiederholung.
- **K23.9:** „Ein Auftrag zur Bearbeitung braucht einen Verantwortlichen und einen Termin.“ Heute ist der Termin beim Zuweisen optional (`logic.js:149`). Die Aufgabe zeigt dann „ohne Termin“ (`todo/components/AufgabePanel.jsx:70`), und das Tutorial nennt es einen Fehler (`lib/tutorial/kapitel/chefin.js:70`). Soll der Termin beim Zuweisen Pflicht werden?

## Stand
- Bank: 21 grün, 3 rot (K23.16 ×2, K23.17), 2 todo (FRAGE).
- Schirm (Staging, Konten p-rolle-chefin/-teamleiter, 390 px + 1280 px): 26 grün, 0 rot. Dazu kommt Beobachtung K23.17 (rot).
  Eine Testaufgabe „TEST-COCKPIT K23 Aufgabe …“ an die Materialwirtschaft wurde angelegt; nichts wurde gelöscht oder überschrieben.
  Skript: `scripts/cockpit-test/k23-schirm.mjs`. Die Fotos liegen außerhalb des Repos, Personennamen sind maskiert.
