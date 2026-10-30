# K4-K19 · Prüfkatalog Kapitel 19 „Rechnungen, Ausgaben und Erlöse“

Quelle: `docs/COCKPIT-TEST/beschreibung.txt` (Zweig `docs/cockpit-test`), Zeilen 903–938. Basis `ad11ace5f`.
Bänke: `src/__tests__/cockpit/k4-k19-*.test.js` (vitest, ohne DOM, erfundene Daten). Phase A: nur lokal.

| Kxx.n | Aussage (kurz) | Rolle/Profil | Bildschirm | Handlung | Erwartung | Code (Datei:Zeile) | Bank | Ergebnis | Befund |
|---|---|---|---|---|---|---|---|---|---|
| K19.1 | Rechnungen lassen sich mit Baustelle, A-Nummer, Kunde und Periode verbinden | LN-Manager, Projektmanager | LN-Management → Rechnungsabgleich | Rechnungsausgang importieren, Woche öffnen | Treffer über A-Nr. (Konfidenz hoch) oder Baustellenname (mittel); Kunde im Vorschlag; Leistungszeitraum begrenzt die Kandidaten | `src/modules/ln/rechnung.js:206`, `:247` | `k4-k19-rechnung-zuordnen` K19.1a–c | GRÜN | Der Kunde wird angezeigt, aber nicht zum Abgleich benutzt (nur A-Nr. und Name) |
| K19.2 | Das System unterstützt die Suche nach passenden Bezügen | LN-Manager | Rechnungsabgleich | Woche ohne Vorschlag öffnen | Vorschläge anderer Wochen werden mit Woche und Anzahl benannt | `src/modules/ln/rechnung.js:382` | `k4-k19-rechnung-zuordnen` K19.2 | GRÜN | — |
| K19.3 | Die fachliche Zuordnung bleibt zu prüfen (mehrere Leistungen, verschobene Zeiträume) | LN-Manager | Rechnungsabgleich | Vorschlag ansehen, bestätigen oder ablehnen | Vorschlag ≠ Zuordnung ohne Bestätigung; Sammelrechnung und mehrere Kandidaten → manuell; Ablehnung bleibt bestehen | `src/modules/ln/rechnung.js:329`, `src/modules/ln/rechnungRepository.js:184`, `:286` | `k4-k19-rechnung-zuordnen` K19.3a–c | GRÜN | — |
| K19.4 | Erbrachte Stunden sind noch kein Rechnungsbetrag | Statistiker, Chefin | Statistik → Wirtschaft | Baustelle mit Schichten ohne Rechnung öffnen | Leistung erscheint als „Rechnung ausstehend“ (Schätzung), nicht als Erlös; kein aus Kosten geschätzter Erlös | `src/modules/statistik/wirtschaft.js:683`, `:1298` | `k4-k19-leistung-rechnung-zahlung` K19.4 | GRÜN | `erloesStufen` (683) wird nur in Bänken benutzt; der Schirm nutzt `erloesStufenJeBaustelle` (1298) |
| K19.5 | Eine Rechnung ist noch kein Zahlungseingang | Statistiker, Chefin | Statistik → Wirtschaft | Baustelle mit offener Rechnung öffnen | fakturiert, eingegangen und Forderung getrennt; ohne erfassten Eingang keine erfundene Forderung; Storno in keiner Stufe | `src/modules/statistik/wirtschaft.js:683`, `:1298` | `k4-k19-leistung-rechnung-zahlung` K19.5 | GRÜN | — |
| K19.6 | Ein LN liefert eine Voraussetzung der Fakturierung, ersetzt die Rechnung aber nicht | LN-Manager, Lohn | Wirtschaft; Monatsabschluss | LN ohne Rechnung; Abschlussprüfung | LN = „Erbracht, noch nicht fakturiert“; Abschluss nennt „Ohne LN kann die Baustelle nicht abgerechnet werden.“ | `src/modules/statistik/wirtschaft.js:683`, `src/modules/abschluss/logic.js:186` | `k4-k19-leistung-rechnung-zahlung` K19.6 | GRÜN | Die Abschluss-Prüfung ist eine Quelltext-Wache (Wortlaut), kein Aufruf |
| K19.7 | Kosten aus Lohn, Kraftstoff, Fuhrpark, Material, Unterkunft, Verwaltung oder in Kostenbereichen ergänzt | Statistiker | Statistik → Kosten / Rentabilität | Periode wählen | Alle Quellen fließen ein; eigene Kosten über Kategorien | `src/modules/statistik/sammler.js:742`, `src/modules/statistik/lohnkosten.js`, `src/modules/verwaltung/components/VerwaltungBereich.jsx:2179` | `k4-k19-ausgaben` K19.7 | GRÜN | — |
| K19.8 | Kategorien und Belege machen die Beträge erklärbar | Statistiker, Verwaltung | Rentabilität → Herkunft; Verwaltung → Kosten | Zelle öffnen; Kosten erfassen | Jede Kategorie hat ein Wort; Herkunft je Position (Datum, Quelle, Id); Kraftstoff mit Tankbeleg | `src/modules/statistik/kostenKategorien.js:19`, `src/modules/statistik/sammler.js:244`, `src/modules/statistik/components/StatistikBereich.jsx:980` | `k4-k19-ausgaben` K19.8 | GRÜN | Teil b siehe K19.8b |
| K19.8b | (Teil) Belege bei von Hand ergänzten Kosten | Verwaltung | Verwaltung → Kosten | Kostenposition anlegen | ? | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2179`, `src/modules/verwaltung/repository.js:2874` | `k4-k19-ausgaben` K19.8b (Wache Ist-Stand) | FRAGE | Das Kostenformular hat kein Beleg- oder Dateifeld. Siehe Frage F1 |
| K19.9 | Direkte Kosten zum Auftrag, gemeinsame Kosten nachvollziehbar verteilt | Statistiker | Statistik → Kostenmodell / Rentabilität | Position mit Baustelle, 60/40, ohne Baustelle | direkt ganz auf die Baustelle; Aufteilung summentreu; pauschal in ausgewiesenem Topf mit Schlüssel | `src/modules/statistik/logic.js:269`, `:1039` | `k4-k19-ausgaben` K19.9 | GRÜN | — |
| K19.10 | Hinweise auf die unvollständige Prozesskette (fehlende Nachweise, nicht zugeordnete Rechnungen, Leistung ohne Erlös) | Statistiker, Chefin, LN-Manager | Wirtschaft; WirtschaftCockpit; Rechnungsabgleich | Baustelle mit Lücken öffnen | Lücke „Rechnung fehlt“; Alarme „nicht zugeordnet“ und „Stunden ohne LN“; Baustelle ohne Rechnung als „offen“ gezählt | `src/modules/statistik/wirtschaft.js:1357`, `:460`, `src/modules/ln/rechnung.js:206` | `k4-k19-luecken` K19.10 | GRÜN | — |
| K19.11 | Eine rechnerische Unterdeckung kann Verlust oder offene Zuordnung sein | Statistiker, Chefin | Statistik → Wirtschaft (Defizit) | Baustelle mit Minus öffnen | Mit sperrender Lücke nur „Defizit vermutet“; ohne Lücke „Defizit bestätigt“ | `src/modules/statistik/wirtschaft.js:748`, `:783` | `k4-k19-luecken` K19.11 | GRÜN | — |
| K19.12 | Keine automatische Überweisung, Bankanbindung, CAMT, SEPA-Datei oder E-Rechnung | — | — | Quelltext durchsuchen | Kein Treffer außer dem DATEV-Spaltennamen „SEPA-Mandatsreferenz“ | `src/lib/export/datevBuchungsstapel.js:59` | `k4-k19-luecken` K19.12 | GRÜN | Negative Aussage; die Wache schlägt an, sobald so etwas eingebaut wird |

## Fragen
- **F1 (K19.8b):** Laut Beschreibung machen „Kategorien und Belege die Beträge erklärbar“. Eine Kostenposition, die die Verwaltung von Hand ergänzt (Verwaltung → Kosten), hat heute weder ein Beleg- noch ein Dateifeld (`VerwaltungBereich.jsx:2179`, `verwaltung/repository.js:2874`). Soll eine solche Position einen Beleg tragen können oder sogar müssen? Oder genügen Kategorie und Bezeichnung?

## Schirm-Ablauf (Phase B, NOCH NICHT ausführen)
- **K19.1–K19.3**, 390 px und Desktop: Anmelden als LN-Manager → Menü „Leistungsnachweise“ → Management → Woche mit importiertem Rechnungsausgang → Abschnitt „Rechnungsabgleich“. Dort prüfen:
  - Vorschlag mit Konfidenz;
  - Hinweis auf Vorschläge anderer Wochen (Knopf „Woche …“);
  - „Bestätigen & RE setzen“ bzw. „Ablehnen“;
  - Sammelrechnung in der manuellen Liste.
- **K19.4–K19.6, K19.10, K19.11**, 390 px und Desktop: Anmelden als Statistiker oder Chefin → Statistik → Wirtschaft → Baustelle mit offener Rechnung bzw. ohne Rechnung. Dort prüfen:
  - drei Stufen (fakturiert, eingegangen, erbracht);
  - Lückenliste;
  - Wort „Defizit vermutet“ bzw. „Defizit bestätigt“.
  Zusätzlich: Monatsabschluss → Punkt „Leistungsnachweise vollständig“.
- **K19.7–K19.9**: Statistik → Rentabilität → Kostenzelle → „Herkunft“; Statistik → Kostenmodell; Verwaltung → Kosten → neue Position (Kategorie, Aufteilung 60/40).
- **K19.12**: kein Schirm (negative Aussage).
