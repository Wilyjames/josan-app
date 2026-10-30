# Cockpit-Test · Kapitel 23 — Geschäftsführung und Teamkoordination

Auftrag #20 6524717732 · Agent K3-COCKPIT-23 · Testzweig `test/cockpit-k3-k23` (Basis r363 `ad11ace5f`)
Quelle: `docs/COCKPIT-TEST/beschreibung.txt` @ `d199b2bca`, S. 23/32 (Zusammenhang: Kap. 03, 04, 05)
Bank: `src/modules/koordination/__tests__/cockpit-k23-gf-teamkoordination.test.jsx` (ein `describe` je Punkt)

Legende: **GRÜN** · **ROT** (Befund Datei:Zeile) · **FRAGE** (an den Koordinator). Schirm = Staging, 390 px und Desktop, Präfix „TEST-COCKPIT“.

| Punkt | Rolle | Bildschirm | Handlung | Erwartet (Beschreibung) | Bank | Schirm | Ergebnis |
|---|---|---|---|---|---|---|---|
| K23.1 | GF | Zahlen-Cockpit (`gfcockpit`) › Gesamtlage, Dashboards je Abteilung | öffnen | Erlöse, Kosten, Ergebnis und eine Übersicht je Fachbereich | grün | offen | — |
| K23.2 | GF | Zahlen-Cockpit › Kacheln | Metrik lesen | Zahl ist mit offenen Vorgängen verknüpft (`data-entscheidung`) | grün | offen | — |
| K23.3 | GF | Zahlen-Cockpit › Kachel / Digest | Kachel oder „Öffnen“ tippen | führt von der Zusammenfassung zum Ursprung | grün | offen | — |
| K23.4 | GF | Morgen-Digest › Vorgang | „Als Aufgabe“ | aus der Auffälligkeit wird eine Aufgabe (Verantwortlicher, Bezug) | grün | offen | — |
| K23.5 | GF | Morgen-Digest | lesen | bündelt fehlende Bestätigungen, offene Nachweise, auslaufende Unterlagen, problematische Aufträge, verspätete Rückgaben | grün | offen | — |
| K23.6 | GF | Morgen-Digest › „Heute zuerst“ | lesen | Dringlichkeit statt Menge | grün | offen | — |
| K23.7 | GF/TL | Morgen-Digest / Radar | — | wiederkehrender Punkt wird als organisatorisches Problem erkennbar | todo | — | **FRAGE** |
| K23.8 | TL, GF | Koordination › Aufgabe zuweisen; GF › Aufgabe zuweisen | Aufgabe an Abteilung | ohne Empfänger keine Aufgabe; mit Abteilung dort sichtbar | grün | offen | — |
| K23.9 | TL, GF | Aufgabe zuweisen | ohne Termin zuweisen | „braucht … einen Termin“ | todo | — | **FRAGE** |
| K23.10 | Abteilung → TL | Aufgabe › Organisation / Nachricht | Frist vorschlagen, TL akzeptiert, Antwort | vorgeschlagene Frist und Antwort halten die Rückkopplung offen | grün | offen | — |
| K23.11 | TL | Überwachung, Radar | lesen | Aufgaben und Entscheidungen werden verfolgt, überfällig nach maßgeblicher Frist | grün | offen | — |
| K23.12 | TL | Ziele | Rückmeldung, Prüfung | Entwicklung vereinbarter Ziele; „gemeldet“ ist kein „erreicht“ | grün | offen | — |
| K23.13 | Fachbereich → GF/TL | Bericht senden / Berichte lesen | Bericht mit Kennzahlen | Fachbereich fasst zusammen, Leitung liest | grün | offen | — |
| K23.14 | TL | Einsatztabelle, Material, Fuhrpark | schreiben versuchen | Übersicht ≠ Schreibrecht; Plan-Schreibrecht nur Admin, GF, Einsatzleitung | grün | offen | — |
| K23.15 | GF | Morgen-Digest, Gesamtlage | ohne Messung öffnen | Lücken werden genannt („nicht gelesen“, „nicht gemessen“) | grün | offen | — |
| K23.16 | GF | Zahlen-Cockpit › Dashboards je Abteilung | ohne Messung öffnen | „Ein leerer Zähler ist keine Entwarnung“ — auch auf den Kacheln | **rot** | offen | **ROT** |

## Befunde

**K23.16 ROT — die Abteilungs-Kacheln machen aus „nicht gemessen“ eine grüne Null.**
- `src/modules/koordination/components/GfCockpit.jsx:291` übergibt `unbestaetigt: ub.badge || 0`, auch wenn die Woche fehlt oder noch lädt. Die Warteschlange im selben Calc (Z. 321) bekommt dafür richtig `undefined` und sagt „nicht gemessen“. Die Kachel zeigt dagegen „nicht bestätigt: 0“ in Grün.
- `src/modules/koordination/logic.js:1685–1696` (`abteilungsKacheln`, `num = +x || 0`) macht jede fehlende Zahl zu 0 und färbt sie `gruen`.
- `GfCockpit.jsx:644` (`c.haupt`) zeigt die Euro-Beträge der Kacheln (Kraftstoff, Fuhrpark, Verwaltung, Lohn, Statistiker) als „0,00 €“, obwohl `geldFehler` gesetzt ist. Die Gesamtlage darüber sagt für denselben Fall richtig „nicht gemessen“ (Z. 448).
- Bank: K23.16 (2 Fälle), heute rot.

## Fragen an den Koordinator

- **K23.7:** Ab wann gilt ein Punkt als „wiederkehrend“ (wie oft, in welchem Zeitraum)? Und was soll dann statt einer weiteren Erinnerung entstehen, z. B. eine Aufgabe an den Teamleiter „organisatorisch klären“? Heute kennt der Digest keine Wiederholung.
- **K23.9:** „Ein Auftrag zur Bearbeitung braucht einen Verantwortlichen und einen Termin.“ Heute ist der Termin beim Zuweisen optional (`logic.js:149`). Die Aufgabe zeigt dann „ohne Termin“ (`todo/components/AufgabePanel.jsx:70`), und das Tutorial nennt es einen Fehler (`lib/tutorial/kapitel/chefin.js:70`). Soll der Termin beim Zuweisen Pflicht werden?

## Stand
- Bank: 21 grün, 2 rot (K23.16), 2 todo (FRAGE).
- Schirm: offen, Staging-Zugang wird gesucht.
