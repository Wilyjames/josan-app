# COCKPIT-TEST · STAND

Schirm-Test nach der Josan-Cockpit-Beschreibung (`docs/COCKPIT-TEST/beschreibung.txt`, Stand 29.10.), Auftrag #20 6524717732. Geführt von K3-AUDIT-GESAMT, aufgebaut wie `docs/AUDIT-BUSINESS-2026-10-30/LUECKEN-STAND.md`.

**So wird die Datei gepflegt:**
- **Nur K3 schreibt diese Datei.** Quellen sind die `docs/COCKPIT-TEST/ERGEBNIS-<konto>.md` auf den Testzweigen `test/cockpit-<konto>-kxx` sowie die Stand-Zeilen der Cockpit-Agenten auf #43.
- Eine Zeile je Punkt `Kxx.n`: Konto, Agent, Rolle, Bildschirm, Ergebnis (GRÜN, ROT, FRAGE, offen), Befund, Fix-Zweig, Lücke und Stand.
- Stand eines ROT: `ROT` → `Fix in Arbeit` → `Fix 2×GRÜN` → `im Train` → `auf Staging` → `nachgespielt GRÜN`. Ein Punkt ist erst fertig, wenn er auf Staging erneut am Schirm grün gespielt ist.
- Deckt eine Lücke aus `LUECKEN-STAND.md` ein ROT ab, steht ihre ID in der Spalte „Lücke“, und umgekehrt.
- **Format für `ERGEBNIS-*.md`, damit die Zeilen automatisch übernommen werden:** eine Markdown-Tabelle mit Kopfzeile `| Punkt | Rolle | Bildschirm | Handlung | Erwartet | Ergebnis | Befund | Fix-Zweig | Lücke |` und je Punkt eine Zeile, die mit `K07.1` usw. beginnt. Ergebnis ist eines von GRÜN, ROT, FRAGE oder offen.

## 1. Zählung

| Konto | Bank grün | Schirm grün | **GRÜN** (Bank und Schirm) | ROT | FRAGE | offen | Punkte |
|---|---:|---:|---:|---:|---:|---:|---:|
| K1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| K3 | 213 | 178 | 178 | 12 | 16 | 34 | 240 |
| K4 | 256 | 0 | 0 | 15 | 21 | 255 | 291 |
| **Summe** | 469 | 178 | 178 | 27 | 37 | 289 | **531** |

Regel (#20 6525754955 §5): Nur **GRÜN = Bank grün und am Schirm grün** gilt als grün. „Bank grün“ und „Schirm grün“ zählen jeden Punkt, der die jeweilige Hälfte bestanden hat; ROT und FRAGE zählen dort nicht mit. „offen“ heißt: noch nicht beide Hälften grün.

So liest K3-AUDIT-GESAMT die Dateien: Steht in der Spalte „Schirm“ „n/a“ (am Schirm nicht prüfbar) und ist das Ergebnis GRÜN, zählt der Punkt als Schirm grün. Ein ROT zählt nicht als Bank grün, auch wenn die Bank im Fix-Zweig grün ist. Schirm grün ist ein Punkt, wenn die Spalte „Schirm“ grün sagt oder der Befund ein Schirm-Ergebnis ohne „Schirm offen/folgt/läuft“ nennt. In 03/04, 29 und 22 heißt GRÜN laut Legende schon Bank und Schirm. Bei K4 ist „Ergebnis“ das Ergebnis der Bank (Phase A), und die Spalte „Schirm-Ablauf (Phase B)“ ist bisher ein Plan, kein Ergebnis. Für K07 gibt es keine ERGEBNIS-Datei; dort gilt die Stand-Zeile, die nur die Bank zählt.

## 2. Kapitel

Konto je Kapitel laut #20 6524717732 mit der Korrektur 6524759856: Die Kapitel von K1 gehen an K3 (03/04, 29) und K4 (24–28, 30). K1 testet kein Kapitel, stellt aber Prüfer. **Phase B von K4** (am Schirm auf Staging) wartet laut #43 6524778242 noch auf eine ausdrückliche Bestätigung.

| Kapitel | Thema | Konto | Testzweig | Punkte | Bank grün | Schirm grün | **GRÜN** | ROT | FRAGE | offen | Quelle der Zahlen | Stand |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 03/04 | Was Josan Cockpit ist · Wie die Informationen zusammenhängen | K3 | `test/cockpit-k3-k0304` @ 3dd3e3f58 | 21 | 20 | 16 | **16** | 1 | 1 | 3 | Punkte aus `test/cockpit-k3-k0304` |  |
| 05 | Rollen, Zuständigkeiten und Rechte | K4 | `test/cockpit-k4-k05` @ 55400977c | 24 | 22 | 0 | **0** | 1 | 1 | 22 | Punkte aus `test/cockpit-k4-k05` |  |
| 06 | Die Anwendung für Mitarbeiter | K4 | `test/cockpit-k4-k06` @ 10b5369ac | 18 | 17 | 0 | **0** | 0 | 1 | 17 | Punkte aus `test/cockpit-k4-k06` |  |
| 07 | Einsatzplanung und Wochensteuerung | K3 | `test/cockpit-k3-k07` @ c16a6a8b4 | 18 | 15 | 8 | **8** | 1 | 1 | 8 | Punkte aus `test/cockpit-k3-k07` |  |
| 08 | Anwesenheit, Ist-Zeiten und Durchführung | K3 | `test/cockpit-k3-k08` @ 5659def78 | 21 | 20 | 12 | **12** | 1 | 0 | 8 | Punkte aus `test/cockpit-k3-k08` |  |
| 09 | Personalverwaltung und Qualifikationen | K3 | `test/cockpit-k3-k09` @ ff40d9d50 | 23 | 19 | 17 | **17** | 1 | 3 | 2 | Punkte aus `test/cockpit-k3-k09` |  |
| 10 | Leistungsnachweise und Unterschriften | K3 | `test/cockpit-k3-k10` @ f88c190f7 | 24 | 16 | 9 | **9** | 3 | 5 | 7 | Punkte aus `test/cockpit-k3-k10` |  |
| 11 | Kommunikation, Aufgaben und Assistent | K3 | `test/cockpit-k3-k11` @ 07b1364b5 | 20 | 19 | 14 | **14** | 1 | 1 | 4 | Punkte aus `test/cockpit-k3-k11` |  |
| 12 | Dokumente, Akten und Verlauf | K3 | `test/cockpit-k3-k12` @ 74a383871 | 18 | 16 | 14 | **14** | 1 | 1 | 2 | Punkte aus `test/cockpit-k3-k12` |  |
| 13 | Kraftstoff und Tankgeld | K4 | `test/cockpit-k4-k13` @ c72ebaa5b | 17 | 16 | 0 | **0** | 1 | 0 | 16 | Punkte aus `test/cockpit-k4-k13` |  |
| 14 | Fahrgemeinschaften und Wegeplanung | K4 | `test/cockpit-k4-k14` @ b23c1e1a8 | 16 | 14 | 0 | **0** | 2 | 0 | 14 | Punkte aus `test/cockpit-k4-k14` |  |
| 15 | Fuhrpark und Fahrzeugverwaltung | K4 | `test/cockpit-k4-k15` @ f177dad69 | 15 | 14 | 0 | **0** | 0 | 1 | 14 | Punkte aus `test/cockpit-k4-k15` |  |
| 16 | Material, Lager und Verbrauch | K4 | `test/cockpit-k4-k16` @ dd04f2183 | 21 | 19 | 0 | **0** | 1 | 1 | 19 | Punkte aus `test/cockpit-k4-k16` |  |
| 17 | Unterkünfte, Belegung und Verträge | K4 | `test/cockpit-k4-k17` @ b9ee1e76e | 19 | 18 | 0 | **0** | 0 | 1 | 18 | Punkte aus `test/cockpit-k4-k17` |  |
| 18 | Lohnvorbereitung und Monatsabschluss (mit AZK) | K3 | `test/cockpit-k3-k18` @ c09f28115 | 25 | 24 | 24 | **24** | 0 | 1 | 0 | Punkte aus `test/cockpit-k3-k18` |  |
| 19 | Rechnungen, Ausgaben und Erlöse | K4 | `test/cockpit-k4-k19` @ f2195f1e2 | 13 | 12 | 0 | **0** | 0 | 1 | 12 | Punkte aus `test/cockpit-k4-k19` |  |
| 20 | Controlling und Wirtschaftlichkeit | K4 | `test/cockpit-k4-k20` @ be233da13 | 17 | 15 | 0 | **0** | 2 | 1 | 14 | Punkte aus `test/cockpit-k4-k20` |  |
| 21 | Projekte, Soll/Ist und Nachträge | K4 | `test/cockpit-k4-k21` @ b4f17dc30 | 18 | 13 | 0 | **0** | 4 | 1 | 13 | Punkte aus `test/cockpit-k4-k21` |  |
| 22 | Qualitätsmanagement und Sicherheit | K3 | `test/cockpit-k3-k22` @ 3dc6d54d4 | 23 | 23 | 23 | **23** | 0 | 0 | 0 | Punkte aus `test/cockpit-k3-k22` |  |
| 23 | Geschäftsführung und Teamkoordination | K3 | `test/cockpit-k3-k23` @ eb65da8b6 | 18 | 13 | 13 | **13** | 2 | 3 | 0 | Punkte aus `test/cockpit-k3-k23` |  |
| 24 | Geräte, Installation und Bedienung | K4 | `test/cockpit-k4-k24` @ aef598176 | 21 | 19 | 0 | **0** | 0 | 2 | 19 | Punkte aus `test/cockpit-k4-k24` |  |
| 25 | Offline-Nutzung und technische Grundlage | K4 | `test/cockpit-k4-k25` @ 396b3879b | 21 | 18 | 0 | **0** | 2 | 1 | 18 | Punkte aus `test/cockpit-k4-k25` |  |
| 26 | Datenschutz und verlässliche Interpretation | K4 | `test/cockpit-k4-k26` @ 0be997def | 17 | 14 | 0 | **0** | 1 | 2 | 14 | Punkte aus `test/cockpit-k4-k26` |  |
| 27 | Interne Bewertung und Stellungnahmen | K4 | `test/cockpit-k4-k27` @ 9d403167a | 22 | 17 | 0 | **0** | 1 | 4 | 17 | Punkte aus `test/cockpit-k4-k27` |  |
| 28 | Einführung, Übung und Administration | K4 | `test/cockpit-k4-k28` @ 1c43cdd88 | 14 | 14 | 0 | **0** | 0 | 0 | 14 | Punkte aus `test/cockpit-k4-k28` |  |
| 29 | Drei Abläufe aus der Praxis (Ende zu Ende) | K3 | `test/cockpit-k3-k29` @ 25ebd62c5 | 29 | 28 | 28 | **28** | 1 | 0 | 0 | Punkte aus `test/cockpit-k3-k29` |  |
| 30 | Begriffe auf einen Blick | K4 | `test/cockpit-k4-k30` @ 90d768e42 | 18 | 14 | 0 | **0** | 0 | 4 | 14 | Punkte aus `test/cockpit-k4-k30` |  |

Nicht im Test: 01/02 (Einleitung), 31/32 (Quellen und Prüfhinweise).

## 3. Punkte

Quellen: die ERGEBNIS-Dateien von K3 und die KATALOG-Dateien von K4, ergänzt um die ROT- und FRAGE-Zeilen der K4-ERGEBNIS-Dateien. Zuerst stehen alle ROT und FRAGE, danach die übrigen Punkte.

| Punkt | Kapitel | Konto | Agent | Rolle | Bildschirm | Bank | Schirm | Ergebnis | Befund | Fix-Zweig | Lücke | Stand | Quelle |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| K0304.4 | 03/04 | K3 | K3-COCKPIT-0304 | Mitarbeiter | MA-App | – | – | ROT | Aussage: Mitarbeiter sehen eigene Einsätze, Unterlagen, Stunden, Anträge, Nachrichten (03). Bank: —. Schirm: ROT: MA-App | `fix/ma-app-spinner` @ 03be61857 | 01-B1 | Fix im Train r363.1b | `test/cockpit-k3-k0304` |
| K0304.11b | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Wirtschaft, Oktober 2026 (abgeschlossen) | grün | – | FRAGE | Aussage: Auffälligkeit nach Monatsabschluss (03). Bank: —. Schirm: Tür: „Monat 2026-10 ist abgeschlossen — kein neuer Be | — | — | FRAGE | `test/cockpit-k3-k0304` |
| K05.22 | 05 | K4 | K4-COCKPIT-K05 | Teamleiter | Wochenplan | – | – | ROT | Siehe Befund unten. |  |  | ROT | `test/cockpit-k4-k05` |
| K05.23 | 05 | K4 | K4-COCKPIT-K05 | alle | Mein Konto | – | – | FRAGE | F1 |  |  | FRAGE | `test/cockpit-k4-k05` |
| K06.13b | 06 | K4 | K4-COCKPIT-K06 | MA | Profil | – | – | FRAGE | `w4/rls-lesen-smoke-pglite` (bestehend, K06.17): EXIT 0 (8/8) |  |  | Frage an den Inhaber | `test/cockpit-k4-k06` |
| K07.1 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Wochenplan › Kasten | – | – | ROT | Am Schirm: 12 Felder im 300-ms-Takt, 3 still verloren (bei 2,5 s 0/12). Ursache `src/legacy/App.jsx:2370` (r363): Die An | `fix/cockpit-k07-schnelle-eingabe` | – | Fix in Arbeit | `test/cockpit-k3-k07` |
| K07.12 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten, Wochenboard | – | – | FRAGE | App: offen = **Rot** „nicht bestätigt“, Orange = „unsicher / neu zu bestätigen“ (`src/modules/bestaetigung/logic.js:255` | – | – | FRAGE | `test/cockpit-k3-k07` |
| K08.18b | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan, vergangene Schicht ohne Ist | – | – | ROT | `src/legacy/App.jsx:21095` „🕒 Ist: wie geplant“ ohne Eintrag (390, KW 42/43); Fix gebaut, K3 GRÜN 6525761782, Nachtest n | `fix/cockpit-k08-ma-ist-offen` @ b99faba8c | – | Fix RENDU | `test/cockpit-k3-k08` |
| K09.8b | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumenttypen-Register; Wochenplan › Planungsqualität | – | – | FRAGE | Staging: 11 Funktions-Scheine + „Prüfungsschein“ `pflicht: true` neben der Funktionsliste; `pflicht` gewinnt (`verwaltun | — | — | FRAGE | `test/cockpit-k3-k09` |
| K09.13 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar „Wer ist nicht planbar“ | – | – | ROT | Bis zu 16 gleiche Knöpfe ohne Dokumentnamen, am Handy ohne Tooltip. `src/modules/verwaltung/components/VerwaltungBereich | `fix/cockpit-k09-anfordern-name` | 19-M2, 19-K1, 19-K2, 19-K4 | Fix in Arbeit | `test/cockpit-k3-k09` |
| K09.15b | 09 | K3 | K3-COCKPIT-09 | Lohn, QM, Einsatzleitung, Teamleitung | — (Server) | – | – | FRAGE | Diese vier lesen Dateiname und Notiz eines medizinischen Dokuments (die Datei nicht) — PGlite gemessen | — | — | FRAGE | `test/cockpit-k3-k09` |
| K09.19 | 09 | K3 | K3-COCKPIT-09 | Mitarbeiter | MA-App › Profil › Notfallkontakt | – | – | FRAGE | Hinweis „sehen nur GF, Einsatzleitung und Administrator“ (`src/legacy/App.jsx:21835`, `:21898`) ≠ Server (master, chefin | — | — | FRAGE | `test/cockpit-k3-k09` |
| K10.3b | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach | – | – | FRAGE | Annahme vor Zuordnung möglich (`ablage.js:1444`) | — | — | FRAGE | `test/cockpit-k3-k10` |
| K10.3s | 10 | K3 | K3-COCKPIT-10 | LNB | Leistungsnachweise › Kompass | – | – | ROT | Kompass 3× „ohne Zuordnung“ mit `kl:05.10-11.10.26¦0#0`, Postfach 0 (`postfachLage.js:132`, `postfach.js:1301/1324`); St | `fix/cockpit-k10-kompass-name-lnf` | — | Fix in Arbeit | `test/cockpit-k3-k10` |
| K10.4b | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach | – | – | FRAGE | heute „Unterschrift anfordern“ (`postfach.js:712`) | — | — | FRAGE | `test/cockpit-k3-k10` |
| K10.6b | 10 | K3 | K3-COCKPIT-10 | MA | Heute › Zur Unterschrift | – | – | FRAGE | Entwurf nicht freigegeben, Unterschrift angeboten (`unterschrift.js:335`) | — | — | FRAGE | `test/cockpit-k3-k10` |
| K10.12b | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach | – | – | FRAGE | Karte: akzeptiert UND „Prüfen, dann annehmen“ (`postfach.js:716/1125`) | — | — | FRAGE | `test/cockpit-k3-k10` |
| K10.14 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach › Korrektur anfordern | – | – | ROT | Bank grün (Tür); Schirm siehe K10.14s | — | 13-M1 | ROT | `test/cockpit-k3-k10` |
| K10.14s | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach › Korrektur anfordern | – | – | ROT | Klick schrieb sofort mit erfundenem Grund (`LnPostfach.jsx:698/788`); Ablauf in `fix/k3-ln-mittel` (13-M1), Gründe-Liste | `fix/k3-ln-mittel` @ 395142e94, `fix/cockpit-k10-korrektur-grund-lnf` | 13-M1, 13-M2, 13-M3, 12-4 … | Fix RENDU / in Arbeit | `test/cockpit-k3-k10` |
| K10.16b | 10 | K3 | K3-COCKPIT-10 | LNB | Neue Version | – | – | FRAGE | „Freigabe übernommen aus v1“ (R35, `objekt.js:1079`) | — | — | FRAGE | `test/cockpit-k3-k10` |
| K11.8 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter (nach „Erinnern“ durch Kraftstoff) | MA › Glocke › „Tankbeleg fehlt — bitte einreichen“ | – | – | ROT | Befund 1: `notifications/logic.js:292/376` (Register der Disposition für `ma:`-Avis); Bank rot auf `ad11ace5f`. Schirm:  | `fix/cockpit-k11-belegziel` | verwandt 10-M4 | Fix in Arbeit | `test/cockpit-k3-k11` |
| K11.15 | 11 | K3 | K3-COCKPIT-11 | alle | Assistent | grün | – | FRAGE | FRAGE 1: `AssistentFrage.jsx:821` gegen `modules/assistent/ki.js`; Bank grün (lib/assistent ohne Netz); Schirm: Einsatzl |  |  | FRAGE | `test/cockpit-k3-k11` |
| K12.8b | 12 | K3 | K3-COCKPIT-12 | Admin | Dokumente & Befähigungen › Papierkorb | – | – | FRAGE | `PapierkorbAnsicht.jsx:59` verspricht 30 Tage; `papierkorb_frist_leeren()` (`20261030270000_ext21_papierkorb.sql:366`) w | – | – | FRAGE | `test/cockpit-k3-k12` |
| K12.15b | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf | – | – | ROT | `src/modules/verlauf/components/VerlaufView.jsx:420` „Nur Lesen: ein Verlauf wird nie korrigiert.“ über „Diese Eintragun | `fix/cockpit-k12-verlauf-kopf` @ ad11ace5f | – | Fix RENDU | `test/cockpit-k3-k12` |
| K13.14b | 13 | K4 | K4-COCKPIT-K13 | MA (unberechtigt) | — (direkter Aufruf) | – | – | ROT | die Freischaltung der Aufrechnung ist an der Repository-Tür nicht geschützt (`modules/kraftstoff/repository.js:2252`), Aufwand S. | `fix/cockpit-k4-k13-aufrechnung-tor` |  | Fix in Arbeit | `test/cockpit-k4-k13` |
| K14.9b | 14 | K4 | K4-COCKPIT-K14 | EL | Fahrten › + Fahrt | – | – | ROT | Eine manuelle Fahrt nimmt mehr Plätze an, als das Fahrzeug Sitze hat (`modules/fahrgemeinschaft/repository.js:142`). Aufwand S. | `fix/k3-fg-ma` | 07-B-01 | Fix in Arbeit | `test/cockpit-k4-k14` |
| K14.9c | 14 | K4 | K4-COCKPIT-K14 | EL | Fahrt bearbeiten | – | – | ROT | Die Plätze lassen sich unter die Zahl der Mitfahrer senken (`repository.js:193`). ROT auf Prod, Fix in `fix/k3-fg-ma` @ 3ab809ed8. | `fix/w1l-riegel-b` @ 2531781c2 | 15-H2, 07-B-02, 09-H1, 10-H1 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k14` |
| K15.2b | 15 | K4 | K4-COCKPIT-K15 | MA | QR › Protokoll-Sheet | – | – | FRAGE | Übernahme geht heute durch (Ist-Stand in der Bank festgehalten) |  |  | FRAGE | `test/cockpit-k4-k15` |
| K16.3b | 16 | K4 | K4-COCKPIT-K16 | Mitarbeiter | Mitarbeiter-App | – | – | FRAGE | „Ergänzungen vor Ort“: Wer ergänzt? Der Mitarbeiter hat keinen Weg (Formular in `NachweisPanel.jsx:329` bewusst entfernt); nur die Dispositi |  |  | Frage an den Inhaber | `test/cockpit-k4-k16` |
| K16.15b | 16 | K4 | K4-COCKPIT-K16 | GF, Material | Material › Bestand & Radar | – | – | ROT | Radar-Wert = Summe der Stückpreise statt Menge × Preis (`src/legacy/App.jsx:15505`). ROT auf Prod, Fix in `fix/k3-material-mittel` @ `8fa75a | `fix/k3-material-mittel` @ 0ee91893e | 11-M1, 11-M2, 11-M3, 11-M5 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k16` |
| K17.8 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Verträge | – | – | FRAGE | Abrechnungszyklus: Der Vertrag führt `zyklus` (monatlich, wöchentlich, pauschal, pro Person, pro Nacht). Das Formular heißt aber „Miete €/Mo |  |  | Frage an den Inhaber | `test/cockpit-k4-k17` |
| K18.25 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn | – | – | FRAGE | siehe FRAGE K18.25 unten | — | — | FRAGE | `test/cockpit-k3-k18` |
| K19.8b | 19 | K4 | K4-COCKPIT-K19 | Verwaltung | Verwaltung → Kosten | – | – | FRAGE | Das Kostenformular hat kein Beleg- oder Dateifeld. Siehe Frage F1 |  |  | FRAGE | `test/cockpit-k4-k19` |
| K20.7 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Rentabilität | – | – | ROT | `src/modules/statistik/logic.js:1546`, keine Auswertung je Kunde (M, ca. 3 h). |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k20` |
| K20.9 | 20 | K4 | K4-COCKPIT-K20 | Projektmanager, GF | Projekte › Projekt › Forecast | – | – | ROT | `src/modules/projekte/components/ProjekteBereich.jsx:753`, „Marge gesichert“ rot negativ (G22) ; Fix in `fix/luecken-statistik`. | `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k20` |
| K20.15 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Wirtschafts-Cockpit › Vorschlagen | grün | – | FRAGE | Siehe F20-1. Bank grün = heutiger Stand (optional). |  |  | FRAGE | `test/cockpit-k4-k20` |
| K21.9 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Verbraucht | – | – | ROT | `src/modules/projekte/logic.js:159`, künftige Schichten zählen als Ist ; Fix in `fix/luecken-statistik` (M, 6 h). | `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix RENDU · 1×GRÜN | `test/cockpit-k4-k21` |
| K21.13 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Nachtrag erfassen | – | – | ROT | `repository.js:598` / `export.js:48`, kein Nachweis am Nachtrag (M, ca. 4 h). |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k21` |
| K21.16 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | — (API) | – | – | ROT | Migration `20261016090000…:452`, GF-Grenze nur im Client (G25, Entscheid Inhaber ; M, ca. 4 h). |  | G25 (Entscheid Inhaber) | Fix-Zweig fehlt | `test/cockpit-k4-k21` |
| K21.17 | 21 | K4 | K4-COCKPIT-K21 | GF, LN-Management | Projekt › Nachträge ; LN | – | – | FRAGE | Siehe FRAGE F21-1. |  |  | FRAGE | `test/cockpit-k4-k21` |
| K21.18 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Nachträge | – | – | ROT | kein Ändern/Storno ; Fix in `fix/luecken-aufgaben` @ `a45bd0b3c`. | `fix/luecken-aufgaben` @ a45bd0b3c | 25-3, 25-9, 25-10, 25-11 … | Fix ROT | `test/cockpit-k4-k21` |
| K23.7 | 23 | K3 | K3-COCKPIT-23 | GF/TL | Morgen-Digest / Radar | – | – | FRAGE | #43 6525181600: Kriterium und Folge offen; heute keine Wiederholungserkennung · Bank: todo · Schirm: — | — | — | FRAGE | `test/cockpit-k3-k23` |
| K23.9 | 23 | K3 | K3-COCKPIT-23 | TL, GF | Aufgabe zuweisen | – | – | FRAGE | #43 6525181600: Termin heute optional (`koordination/logic.js:149`) · Bank: todo · Schirm: Aufgabe ohne Termin angenomme | — | — | FRAGE | `test/cockpit-k3-k23` |
| K23.13b | 23 | K3 | K3-COCKPIT-23 | Fachbereich → GF/TL | Aufgaben › Bericht an die Leitung | – | – | FRAGE | Das Formular (`todo/components/TodoEcke.jsx`, Bericht) bietet nur Titel, Text, Baustelle, SID und Anhang. `kennzahlen` w | — | — | FRAGE | `test/cockpit-k3-k23` |
| K23.16 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Dashboards je Abteilung | – | – | ROT | `GfCockpit.jsx:291`, `:645`; `koordination/logic.js:1693/1696`: grüne 0 bzw. 0,00 € statt „nicht gemessen“. Fix-Bank grü | `fix/cockpit-k23-kachel-luecke`, `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix in Arbeit / RENDU · 1×GRÜN | `test/cockpit-k3-k23` |
| K23.17 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Kachel Einsatzleitung | – | – | ROT | Schirm 30.10: „0 Schichten · nicht bestätigt: 36“; `GfCockpit.jsx:291` zählt `wirk.zaehlt` (`woche.js:933`). Fix-Bank gr | `fix/cockpit-k23-kachel-luecke`, `fix/luecken-statistik` @ 7b82368df | 23-3, 27-2, 27-4, 27-7 … | Fix in Arbeit / RENDU · 1×GRÜN | `test/cockpit-k3-k23` |
| K24.8 | 24 | K4 | K4-COCKPIT-K24 | alle | Einstellungen › Sprache | – | – | FRAGE | Die Oberfläche spricht seit dem 26.10. nur Deutsch (`src/i18n.js:1`). Die Beschreibung nennt dagegen sechs Sprachen. |  |  | Frage an den Inhaber | `test/cockpit-k4-k24` |
| K24.9 | 24 | K4 | K4-COCKPIT-K24 | alle | — | – | – | FRAGE | Die Oberfläche spricht seit dem 26.10. nur Deutsch (`src/i18n.js:1`). Die Beschreibung nennt dagegen sechs Sprachen. |  |  | Frage an den Inhaber | `test/cockpit-k4-k24` |
| K25.6 | 25 | K4 | K4-COCKPIT-K25 | — (Technik) | — | – | – | FRAGE | Die iOS-Bausteine bestehen nur aus Konfiguration und Paketen. |  |  | Frage an den Inhaber | `test/cockpit-k4-k25` |
| K25.16 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Start › Meine Woche / Mappe | – | – | ROT | **ROT auf Prod, Fix in `fix/k1-offline-plan` @ `a0817296e`** (G35). `readWeek` wirft, obwohl die Woche auf dem Gerät lie | `fix/k1-offline-plan` @ a0817296e | 35-1, 35-7, 35-2, 35-3 … | Fix ROT | `test/cockpit-k4-k25` |
| K25.20 | 25 | K4 | K4-COCKPIT-K25 | alle | z. B. Unterkunft, Fuhrpark, Monatsabschluss | – | – | ROT | **ROT auf Prod, Fix in `fix/luecken-fehlertexte` @ `5c04500b7`** (G6, `lib/leseFehler.js`). Nur die Unterwegs-Mappe frag | `fix/luecken-fehlertexte` @ 5c04500b7, `fix/w1j-fehlerzustaende` @ ebdb91fde | 37-1, 37-6, 37-2; 08-B1, 09-M3, 17-M5 | Fix RENDU | `test/cockpit-k4-k25` |
| K26.7c | 26 | K4 | K4-COCKPIT-K26 | Material, Unterkunft, Fuhrpark … (9 Profile ohne Menü Notation) | – (Daten im Browser) | – | – | ROT | ** Stellungnahme-Bericht und Schuld-Begründung reisen in die Dispo-Projektion von 9 Profilen ohne Menü Notation (`supabase/migrations/202610 |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k26` |
| K26.7d | 26 | K4 | K4-COCKPIT-K26 | 10 Profile ohne Menü Notation | Wochenplan (Kandidatenvergleich) | – | – | FRAGE | Gemessen: unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanag | `fix/quelle-fehlt-notation` |  | Fix in Arbeit | `test/cockpit-k4-k26` |
| K26.7e | 26 | K4 | K4-COCKPIT-K26 | alle 15 Büroprofile | Stammdaten | – | – | FRAGE | Gemessen: alle 15 Büroprofile lesen `notfall_name`/`notfall_tel` jedes MA. Siehe **F2**. |  |  | FRAGE | `test/cockpit-k4-k26` |
| K27.3b | 27 | K4 | K4-COCKPIT-K27 | – | Noten-Übersicht | – | – | FRAGE | LN verspätet, Tankbeleg fehlt und Dokument spät bucht nur ein Knopf; die Bestätigungsquote wird nur angezeigt (`Stellung |  |  | FRAGE | `test/cockpit-k4-k27` |
| K27.4b | 27 | K4 | K4-COCKPIT-K27 | – | Durchführung | – | – | FRAGE | Gemessen: „Krank gemeldet“, „Einsatz kurzfristig storniert“, „Durch andere Person ersetzt“ kosten je −5, auch wenn alle  |  |  | FRAGE | `test/cockpit-k4-k27` |
| K27.4r | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Durchführung | – | – | ROT | ** Der Schichtausfall bucht fest −5 als „manuell“, nicht einstellbar und nicht abschaltbar (`src/modules/durchfuehrung/repository.js:425-433 |  |  | Fix-Zweig fehlt | `test/cockpit-k4-k27` |
| K27.6b | 27 | K4 | K4-COCKPIT-K27 | Lohn | – (Server) | – | – | FRAGE | Gemessen: master, chefin, teamleiter, einsatzleiter, lohn schreiben `state:notation` ganz. Nur **lohn** hat `sonder.note |  |  | FRAGE | `test/cockpit-k4-k27` |
| K27.15b | 27 | K4 | K4-COCKPIT-K27 | MA | MA-App | – | – | FRAGE | Gemessen: Die MA-Sicht trägt `regeln` (den ganzen Maßstab) und das Delta des eigenen Pünktlichkeitsvorschlags. Der Grund |  |  | FRAGE | `test/cockpit-k4-k27` |
| K29.29 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Kaltstart | – | – | ROT | Staging 14:36Z/14:50Z: « Kein Mitarbeiter-Datensatz » nach 57014 auf `app_state_eigen_lesen app:stammdaten`; `src/lib/st | `fix/cockpit-k29-ma-lesefehler` |  | Fix in Arbeit | `test/cockpit-k3-k29` |
| K30.2 | 30 | K4 | K4-COCKPIT-K30 | alle | Anmeldung, Texte | – | – | FRAGE | Die App nennt „Disposition“ die ganze Büro-Seite: die Anmeldeart und „jedes Profil mit Dispositions-Rolle“ (auch Lohn, M |  |  | FRAGE | `test/cockpit-k4-k30` |
| K30.8 | 30 | K4 | K4-COCKPIT-K30 | Sakra, Lohn | Zeiterfassung | – | – | FRAGE | Am Schirm heißt es „Zeiterfassung“, „Präsenz“, „Feststellung“; „Zeitbefund“ erscheint nur in Meldungen und im Verlauf („ |  |  | FRAGE | `test/cockpit-k4-k30` |
| K30.13 | 30 | K4 | K4-COCKPIT-K30 | Projektmanager, Lohn, Kraftstoff | Projekte, Zeiterfassung, Tankgeld | – | – | FRAGE | Die App verwendet „Nachtrag“ dreifach: (1) Vertragsnachtrag (Projekte & Nachträge), (2) späte Korrektur nach Monatsabsch |  |  | FRAGE | `test/cockpit-k4-k30` |
| K30.15 | 30 | K4 | K4-COCKPIT-K30 | QM | Abweichungen & Maßnahmen | – | – | FRAGE | QM nutzt „Abweichung“ wie beschrieben; die App nutzt das Wort aber auch für Ist-Zeiten („Ohne Ist-Zeiten kann keine Abwe |  |  | FRAGE | `test/cockpit-k4-k30` |
| K0304.1 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Wochenplan | grün | grün | GRÜN | Aussage: Im Mittelpunkt stehen Einsätze und Schichten: wer, wann, wo, Funktion, Auftrag (03). Bank: GRÜN. Schirm: GRÜN ( | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.2 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter, MA, LNB, Statistiker | Plan, MA-App, LN-Management, Statistik | grün | grün | GRÜN | Aussage: Kette Planen → Bestätigen → Durchführen → Nachweisen → Abrechnen → Auswerten hängt an der Schicht (03). Bank: G | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.3 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Statistik / Baustellen | grün | grün | GRÜN | Aussage: Baustelle als Einsatzort und als wirtschaftlicher Vorgang sichtbar (03). Bank: GRÜN. Schirm: GRÜN (Statistiker  | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.5 | 03/04 | K3 | K3-COCKPIT-0304 | Fuhrpark, Kraftstoff, Lohn | Startseite der Rolle | grün | grün | GRÜN | Aussage: Fachabteilungen bearbeiten Vorgänge ihres Zuständigkeitsbereichs (03). Bank: GRÜN. Schirm: GRÜN (Fuhrpark: eige | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.6 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter, GF | Startseite / Cockpit | grün | grün | GRÜN | Aussage: Einsatzleitung und GF erkennen offene Entscheidungen, Engpässe, Risiken (03). Bank: —. Schirm: GRÜN (Einsatzlei | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.7 | 03/04 | K3 | K3-COCKPIT-0304 | alle Profile | Navigation | grün | grün | GRÜN | Aussage: Je nach Rolle sieht dieselbe Plattform unterschiedlich aus (03). Bank: GRÜN. Schirm: GRÜN (Navigation je Rolle  | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.8 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter → MA | Plan → MA-App | grün | – | offen | Aussage: Geänderte Schicht wirkt sich auf Bestätigungen aus (03). Bank: GRÜN. Schirm: OFFEN: gleicher Ablauf wie K29.8 ( | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k0304` |
| K0304.9 | 03/04 | K3 | K3-COCKPIT-0304 | Kraftstoff / LNB | Tankbeleg-Zuordnung → Baustellenbox | grün | grün | GRÜN | Aussage: Zugeordneter Beleg ergänzt die Baustellenakte (03). Bank: GRÜN. Schirm: GRÜN (LNB → Leistungsnachweise → Tankbe | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.10 | 03/04 | K3 | K3-COCKPIT-0304 | LNB | LN-Management | grün | grün | GRÜN | Aussage: Anerkannter Leistungsnachweis unterstützt die Abrechnung (03). Bank: GRÜN. Schirm: GRÜN (LN-Seite: Kacheln „ohn | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.11 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Statistik / Befund | grün | grün | GRÜN | Aussage: Wirtschaftliche Auffälligkeit kann zu Aufgabe/Entscheidung werden (03). Bank: GRÜN. Schirm: GRÜN im offenen Mon | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.12 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Kasten-Detail | grün | grün | GRÜN | Aussage: Baustelle und Schicht: Ort, Zeitraum, Team, Funktionen, Ansprechpartner, Material, Bearbeitungsstand (04). Bank | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.13 | 03/04 | K3 | K3-COCKPIT-0304 | Projektmanager | Projekte | grün | grün | GRÜN | Aussage: A-Nummer und Projekt: mehrere Baustellen können zu einem Projekt gehören (04). Bank: GRÜN. Schirm: GRÜN (Projek | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.14 | 03/04 | K3 | K3-COCKPIT-0304 | Verwaltung | Personal | grün | grün | GRÜN | Aussage: Mitarbeiter: Verfügbarkeit, Unterlagen, Qualifikationen, Einsatzzuordnung, Rückmeldungen (04). Bank: —. Schirm: | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.15 | 03/04 | K3 | K3-COCKPIT-0304 | Verwaltung, Fuhrpark, Kraftstoff | Akte des Objekts | grün | grün | GRÜN | Aussage: Beleg/Dokument hängt an Schicht, Fahrzeug, Mitarbeiter oder Kraftstoffanfrage (04). Bank: —. Schirm: GRÜN (Nach | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.16 | 03/04 | K3 | K3-COCKPIT-0304 | GF / Master | Verlauf | grün | grün | GRÜN | Aussage: Entscheidung und Verlauf: wer, wann, was, Grund (04). Bank: GRÜN. Schirm: GRÜN (GF /verlauf: wer, wann, was, vo | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.17 | 03/04 | K3 | K3-COCKPIT-0304 | LNB | Rechnungs-Abgleich | grün | grün | GRÜN | Aussage: A-Nummer: ähnlich klingender Name reicht nicht; Zeitraum, Auftrag, Leistung müssen passen; Vorschlag braucht Pr | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.18 | 03/04 | K3 | K3-COCKPIT-0304 | Statistiker | Kosten-Zuordnung | grün | grün | GRÜN | Aussage: Analyse ersetzt keine Korrektur am Ursprung (04). Bank: GRÜN. Schirm: GRÜN (Statistiker /statzuord: nur die Wir | — | — | Bank und Schirm grün | `test/cockpit-k3-k0304` |
| K0304.19 | 03/04 | K3 | K3-COCKPIT-0304 | Einsatzleiter | Plan, Storno | grün | – | offen | Aussage: Schicht geändert/storniert: Bestätigung, Ressourcen, Nachweisbedarf, kaufm. Folgen neu beurteilen (04). Bank: G | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k0304` |
| K0304.20 | 03/04 | K3 | K3-COCKPIT-0304 | Material | Material-Bilanz der Schicht | grün | – | offen | Aussage: Gebuchte Materialbewegung bleibt bei Wegfall der Reservierung (04). Bank: GRÜN. Schirm: OFFEN: gleicher Ablauf  | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k0304` |
| K05.1 | 05 | K4 | K4-COCKPIT-K05 | alle | – (Server) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.2 | 05 | K4 | K4-COCKPIT-K05 | z. B. Kraftstoff + Fuhrpark | Profilwahl | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.3 | 05 | K4 | K4-COCKPIT-K05 | Fuhrpark, MA | – (Server) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.3b | 05 | K4 | K4-COCKPIT-K05 | Mitarbeiter | Anmeldung, Reiter „Disposition“ | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.4 | 05 | K4 | K4-COCKPIT-K05 | Mitarbeiter | MA-App | grün | – | offen | Sicherheitsprüfung (#43 6524686668): kein MA-Versprechen braucht ein `role_permissions`-Recht. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.5 | 05 | K4 | K4-COCKPIT-K05 | Einsatzleitung | Wochenplan, Durchführung | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.6 | 05 | K4 | K4-COCKPIT-K05 | Teamleiter | Koordination, Ziele | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.7 | 05 | K4 | K4-COCKPIT-K05 | GF | Zahlen-Cockpit, Berichte | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.8 | 05 | K4 | K4-COCKPIT-K05 | Verwaltung | Dokumente | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.9 | 05 | K4 | K4-COCKPIT-K05 | Lohn | Lohn, Monatsabschluss | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.10 | 05 | K4 | K4-COCKPIT-K05 | LN-Management | Leistungsnachweise | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.11 | 05 | K4 | K4-COCKPIT-K05 | Kraftstoff | Kraftstoff | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.12 | 05 | K4 | K4-COCKPIT-K05 | Fuhrpark | Fahrzeugliste | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.13 | 05 | K4 | K4-COCKPIT-K05 | Material | Material | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.14 | 05 | K4 | K4-COCKPIT-K05 | Unterkunft | Unterkunft | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.15 | 05 | K4 | K4-COCKPIT-K05 | Fahrgemeinschaft | Fahrgemeinschaft | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.16 | 05 | K4 | K4-COCKPIT-K05 | Statistiker | Kosten-Zuordnung, Rentabilität | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.17 | 05 | K4 | K4-COCKPIT-K05 | PM | Projekte | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.18 | 05 | K4 | K4-COCKPIT-K05 | QM | Audit-Mappe | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.19 | 05 | K4 | K4-COCKPIT-K05 | Admin | Rechte, Diagnose | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.20 | 05 | K4 | K4-COCKPIT-K05 | MA mit Funktion Sakra | MA-App, Schicht | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K05.21 | 05 | K4 | K4-COCKPIT-K05 | Admin, GF, EL | Wochenplan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k05` |
| K06.1 | 06 | K4 | K4-COCKPIT-K06 | MA | Reiterleiste | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.2 | 06 | K4 | K4-COCKPIT-K06 | MA | Heute (Schichtmappe) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.3 | 06 | K4 | K4-COCKPIT-K06 | MA | Heute → Chat | grün | – | offen | Hinweis: Der Knopf öffnet den Reiter Chat (Segment „Schichten“), nicht direkt den Faden dieser einen Schicht (`MaChat` l |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.4 | 06 | K4 | K4-COCKPIT-K06 | MA | Heute | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.5 | 06 | K4 | K4-COCKPIT-K06 | MA | Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.6 | 06 | K4 | K4-COCKPIT-K06 | MA | Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.7 | 06 | K4 | K4-COCKPIT-K06 | MA | Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.8 | 06 | K4 | K4-COCKPIT-K06 | MA | Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.9 | 06 | K4 | K4-COCKPIT-K06 | MA | Stunden | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.10 | 06 | K4 | K4-COCKPIT-K06 | MA | Chat | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.11 | 06 | K4 | K4-COCKPIT-K06 | MA | Material | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.12 | 06 | K4 | K4-COCKPIT-K06 | MA | Anträge | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.13 | 06 | K4 | K4-COCKPIT-K06 | MA | Profil | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.14 | 06 | K4 | K4-COCKPIT-K06 | MA / Dispo | Profil, Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.15 | 06 | K4 | K4-COCKPIT-K06 | MA | Anträge, Heute, Plan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.16 | 06 | K4 | K4-COCKPIT-K06 | MA | Stunden | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K06.17 | 06 | K4 | K4-COCKPIT-K06 | MA | alle | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k06` |
| K07.2 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung, Mitarbeiter | Kasten (Tage Mo–Mi); MA › Plan | grün | grün | GRÜN | Kasten Mo/Di/Mi aktiv; MA sieht KW 45 „1 Einsätze · 7:30 h“ für seinen Tag | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.3 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Wochenplan, Wochen-Übersicht, Detailkarte | – | – | offen | Detailkarte (Kasten) am Schirm ✓; Wochen-Übersicht noch nicht fotografiert (Seite zeigt echte Namen, nur Ausschnitt mögl | – | – | offen | `test/cockpit-k3-k07` |
| K07.4 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten › Namenswahl | grün | – | offen | Bank: `darfEingeplantWerden` → `abwesend`, „Urlaub genehmigt“, von/bis; eingereichter Antrag sperrt nicht | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.5 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten › Namenswahl | grün | – | offen | Bank ✓ | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.6 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten › Namenswahl | grün | grün | GRÜN | Schirm: „⛔ Jonas Weber kann nicht eingeplant werden — SIM5 … (fehlt) — nicht planbar als SI“; als 150 SA angenommen | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.7 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten › Namenswahl | grün | – | offen | Bank ✓ (`pflicht: true` → `funktionen: []`) | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.8 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Einstellungen › Dokumentregel; Kasten | grün | grün | GRÜN | Bank: beide Regeln. Schirm: Staging steht auf „auch_fehlend“, ein fehlender Nachweis sperrt („(fehlt)“). Umschalten nich | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.9 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten, Befund | grün | – | offen | Bank ✓ | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.10 | 07 | K3 | K3-COCKPIT-07 | Mitarbeiter, Einsatzleitung | MA › Plan; Bestätigungen; Kasten | grün | grün | GRÜN | Schirm: MA-Pille „✓ bestätigt“ / „✕ abgelehnt“ sofort (≤ 300 ms); Ablehnen ohne Grund gesperrt; Board „1 abgelehnt — ERS | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.11 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten (live) | grün | grün | GRÜN | Schirm: `bst-nm-gruen` „bestätigt“, `bst-nm-rot` nach Absage | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.13 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung, Mitarbeiter | Kasten; MA › Plan | grün | grün | GRÜN | Schirm: nach Treffpunkt „Tor 9“ `bst-nm-orange` „unsicher / neu zu bestätigen“ (1440 und 390), MA bekommt wieder „Bestät | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.14 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Bestätigungen | grün | – | offen | Bank ✓ (`neuNachBestaetigung`) | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.15 | 07 | K3 | K3-COCKPIT-07 | Mitarbeiter → Einsatzleitung | Glocke | grün | grün | GRÜN | Schirm: „TEST-COCKPIT K07 Baustelle · 02.11-08.11.26 — Jonas Weber hat abgesagt (TEST-COCKPIT Grund: privater Termin)“ i | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.16 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Glocke, Bestätigungen | grün | – | offen | Bank ✓ (`abwesenheitsKonflikte` → `pendeln`, `dispo:einsatzleiter`) | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K07.17 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Kasten, Planungsqualität | grün | grün | GRÜN | Bank ✓; Schirm: Chips „>10h“, „<11h Ruhe“ als Hinweise im Plan | – | – | Bank und Schirm grün | `test/cockpit-k3-k07` |
| K07.18 | 07 | K3 | K3-COCKPIT-07 | Einsatzleitung | Durchführung | grün | – | offen | Bank ✓ | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k07` |
| K08.1 | 08 | K3 | K3-COCKPIT-08 | alle | Durchführung › Zeiterfassung | grün | grün | GRÜN | Spalten PLAN · IST (SAKRA/TEAM) · IST · ABWEICHUNG · PRÄSENZ · DURCHFÜHRUNG getrennt (1440 und 390) |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.2 | 08 | K3 | K3-COCKPIT-08 | alle | Durchführung › Zeiterfassung | grün | grün | GRÜN | eine Zeile je Person und Schicht, nach Kasten gruppiert (KW 44: 13 Zeilen) |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.3 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung, Zelle › Enter | grün | – | offen | Detail öffnet und sagt bei leerem Wert „Dieser Wert trägt keine Herkunft.“; ein gesetzter Wert mit Herkunft ist auf Stag |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.4 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Durchführung › Zeiterfassung | grün | grün | GRÜN | Dialog „Planzeiten als Ist übernehmen ist eine Entscheidung — die Quelle heißt ‚nach Plan‘. Betroffen: 5“; Abbrechen, 0  |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.5 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | grün | grün | GRÜN | 13 Zeilen „NOCH OFFEN“ |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.6 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan, vergangene Schicht | grün | grün | GRÜN | 390: „Zeiten erfassen“ öffnet von/bis (vorbelegt mit Plan) und „speichern“; nicht gespeichert |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.7 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter (Sakra) | Mein Plan › Zeiterfassung (Sicht sakra) | grün | – | offen | nicht spielbar: Testkonten ohne Sakra-Einsatz heute; heute (30.10.) liegt im abgeschlossenen Oktober |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.8 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter (Sakra) | dito | grün | – | offen | wie K08.7 |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.9 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung, Präsenz | grün | grün | GRÜN | „abwesend“ öffnet Feld „Grund (Pflicht)“ und Hinweis „Grund eintragen — erst dann wird die Abwesenheit gesetzt.“; 0 Schr |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.10 | 08 | K3 | K3-COCKPIT-08 | Sakra → Einsatzleitung | Glocke | grün | – | offen | wie K08.7 |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.11 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung / Lohn | Zeiterfassung | grün | grün | GRÜN | EL: grau „Nur die Lohnbuchhaltung, das LN-Management, die Geschäftsführung und der Administrator geben eine Ist-Zeit fre |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.12 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan | grün | – | offen | Pastille „NICHT BESTÄTIGT“ je Schicht sichtbar; Bestätigen nicht geklickt (VT2609-Kampagnendaten); wartet auf die TEST-C |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.13 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Anträge › Check-in | grün | – | offen | Bereich „CHECK-IN — ICH BIN VOR ORT“ da; Testkonto heute ohne Schicht („Diese Woche keine eingeplanten Schichten.“) |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.14 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | grün | grün | GRÜN | Spalten PLAN und IST nebeneinander, Felder Ist von/bis offen |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.15 | 08 | K3 | K3-COCKPIT-08 | Lohn | Lohn-Monat › Zeiterfassung | grün | – | offen | Freigabe sperrt ungespeicherte Zeit; Verlust einer erteilten Freigabe braucht eine gespeicherte Ist-Zeit (keine auf Stag |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.16 | 08 | K3 | K3-COCKPIT-08 | Lohn / Mitarbeiter | Zeiterfassung, Mein Plan | grün | grün | GRÜN | Spalte ABWEICHUNG; MA-Karte „DIFFERENZ ±0:00“ |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.17 | 08 | K3 | K3-COCKPIT-08 | Lohn | Lohn-Monat | grün | – | offen | keine nicht freigegebene Ist-Zeit auf Staging; wartet auf die TEST-COCKPIT-Baustelle des Deploy (#43 6525970903) |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k08` |
| K08.18 | 08 | K3 | K3-COCKPIT-08 | Lohn | Lohn-Monat › Zeiterfassung | grün | grün | GRÜN | grau, Titel „Noch offen: …“ mit allen offenen Personen |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.19 | 08 | K3 | K3-COCKPIT-08 | Einsatzleitung | Zeiterfassung | grün | grün | GRÜN | Dialog „Welche Kategorie? Ohne Kategorie lässt sich die Korrektur später nicht einordnen.“; Abbrechen, 0 Schreibanfragen |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K08.20 | 08 | K3 | K3-COCKPIT-08 | Mitarbeiter | Mein Plan › Notfall | grün | grün | GRÜN | Block „🚨 Notfall · 112 · 📍 Meinen Standort senden“ getrennt vom Check-in |  |  | Bank und Schirm grün | `test/cockpit-k3-k08` |
| K09.1 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumente & Befähigungen (Übersicht, Unterlagenkasten) | grün | grün | GRÜN | Übersicht „alle Mitarbeiter × Dokumenttypen“, Unterlagenkasten je Mitarbeiter | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.2 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumente & Befähigungen › Läuft demnächst ab | grün | grün | GRÜN | „LÄUFT DEMNÄCHST AB (78)“, „Nachweise, die vor einer geplanten Schicht ablaufen (20)“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.3 | 09 | K3 | K3-COCKPIT-09 | Mitarbeiter → Verwaltung | MA-App › Profil › Meine Nachweise; Unterlagenkasten › Eingereichte Nachweise | grün | grün | GRÜN | Eingabe in der MA-App vorhanden, nicht abgeschickt; `nachweisUebernehmen` legt ungeprüft an (Bank) | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.4 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Unterlagenkasten / Radar | grün | grün | GRÜN | Prüfstand „(unklar)“ als Sperrgrund sichtbar; „✓ geprüft“ nicht geklickt (nichts überschreiben) | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.5 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar „Wer ist nicht planbar“ | grün | grün | GRÜN | „Prüfungsschein 100 SI … (unklar)“ sperrt | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.6 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | grün | grün | GRÜN | wie K09.5 | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.7 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | grün | grün | GRÜN | „(fehlt)“, „(abgelaufen 19.07.2026)“, „(unklar)“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.8 | 09 | K3 | K3-COCKPIT-09 | Verwaltung, Einsatzleitung | Radar, Unterlagenkasten je Funktion, Wochenplan-Tür | grün | grün | GRÜN | 7 Personen „— nicht planbar als SI“; Kasten „🧩 100 SI GESPERRT“ je Funktion. Siehe K09.8b | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.9 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | grün | grün | GRÜN | „GESPERRT“ bei fehlender Bahnarzt-Untersuchung | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.10 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Hinweis über dem Register | grün | grün | GRÜN | Staging steht auf „auch fehlend“, Hinweis sagt es | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.11 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Radar | grün | grün | GRÜN | Logik grün; Staging-Daten überdeckt durch K09.8b | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.12 | 09 | K3 | K3-COCKPIT-09 | Verwaltung, Einsatzleitung | Schulungen; Wochenplan-Tür | grün | grün | GRÜN | „Während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar …“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.14 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | Dokumenttypen-Register | grün | grün | GRÜN | Warnstufen je Typ (60/30/7, 90/45/10 …), keine „gesetzlich“-Aussage | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.15 | 09 | K3 | K3-COCKPIT-09 | Verwaltung; QM | Medizin. Unterlagen | grün | grün | GRÜN | Verwaltung: „Art. 9 DSGVO … Öffnen (protokolliert)“; QM: „🔒 … nur mit dem Recht ‚Gesundheitsdaten lesen‘ sichtbar“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.16 | 09 | K3 | K3-COCKPIT-09 | Einsatzleitung, Teamleitung, Lohn, Fuhrpark | Menü | grün | grün | GRÜN | Kein „Dokumente & Befähigungen“ / „Medizin. Unterlagen“ im Menü | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.17 | 09 | K3 | K3-COCKPIT-09 | alle | — (Server) | grün | – | offen | Notiz nur für Notation-Leser (master, chefin, einsatzleiter, teamleiter, lohn, qm) | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k09` |
| K09.18 | 09 | K3 | K3-COCKPIT-09 | alle | — (Server) | grün | – | offen | nur master, chefin, teamleiter, verwaltung; MA nur den eigenen | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k09` |
| K09.20 | 09 | K3 | K3-COCKPIT-09 | Einsatzleitung | Wochenplan | grün | grün | GRÜN | „PLANUNGSQUALITÄT“ nennt fehlende Nachweise je Schicht | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K09.21 | 09 | K3 | K3-COCKPIT-09 | Verwaltung | PSA & Kleidung | grün | grün | GRÜN | „PSA UNTER MINDESTBESTAND (0)“, Bestand je Artikel | — | — | Bank und Schirm grün | `test/cockpit-k3-k09` |
| K10.1 | 10 | K3 | K3-COCKPIT-10 | LNB | Leistungsnachweise › Postfach | grün | grün | GRÜN | Bank grün; Schirm: „Alle Leistungsnachweise an einem Ort, digital wie auf Papier“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.2 | 10 | K3 | K3-COCKPIT-10 | LNB | Leistungsnachweise › Postfach › Filter Vorlage | grün | grün | GRÜN | Bank grün; Schirm: Filter InfraGO, FWD, FSG, Vorlage unbekannt | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.3 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach › Zuordnen | grün | grün | GRÜN | Bank grün; Schirm: Dialog Baustelle, Zeitraum von/bis, Vorlage, Grund (am TEST-COCKPIT-Scan, nicht bestätigt) | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.4 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach | grün | – | offen | Bank grün (Kette); Schirm nur lesend (Reiter Zu tun / Nach Zeitraum / Deckung) | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.5 | 10 | K3 | K3-COCKPIT-10 | LNB | LNW-Vorbereitung | grün | – | offen | Bank grün | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.6 | 10 | K3 | K3-COCKPIT-10 | MA | Heute › Zur Unterschrift | grün | grün | GRÜN | Bank grün; Schirm lesend: „In der App unterschreiben“ (Kampagnen-LN nicht unterschrieben) | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.7 | 10 | K3 | K3-COCKPIT-10 | MA | LN-Ansicht | grün | grün | GRÜN | Bank grün; Schirm: Version 45, Unterschriften 0/2, Lage, Umlauf, Rückgabe, Kontrolle | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.8 | 10 | K3 | K3-COCKPIT-10 | MA/LNB | LN-Ansicht | grün | grün | GRÜN | Bank grün; Schirm: „ENTWURF — noch nicht freigegeben“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.9 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach | grün | grün | GRÜN | Bank grün; Schirm: „Papier erhalten · Prüfung durch den Manager steht aus · nicht zugeordnet“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.10 | 10 | K3 | K3-COCKPIT-10 | LNB | LNW-Vorbereitung › Freigeben | grün | grün | GRÜN | Bank grün; Schirm: „Die Vorbereitung ist KEIN angenommener Leistungsnachweis“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K10.11 | 10 | K3 | K3-COCKPIT-10 | LNB | Versenden | grün | – | offen | Bank grün (`keine_empfaenger`); Schirm nicht gespielt (kein eigener freigegebener LN) | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.12 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach › Deckung | grün | – | offen | Bank grün | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.13 | 10 | K3 | K3-COCKPIT-10 | LNB | Postfach › Deckung | grün | – | offen | Bank grün | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.15 | 10 | K3 | K3-COCKPIT-10 | LNB | Neue Version | grün | – | offen | Bank grün (`schon_nachfolger`) | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.16 | 10 | K3 | K3-COCKPIT-10 | LNB | Neue Version | grün | – | offen | Bank grün | — | — | Bank grün, Schirm offen | `test/cockpit-k3-k10` |
| K10.17 | 10 | K3 | K3-COCKPIT-10 | alle | alle Schirme | grün | grün | GRÜN | Bank grün (Quelltext durchsucht); Schirm: 23 erfasste Schirmtexte (LN-Postfach, Vorbereitung, Kompass, MA-LN-Ansicht) oh | — | — | Bank und Schirm grün | `test/cockpit-k3-k10` |
| K11.1 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter (m01) | MA-App › Chat | grün | grün | GRÜN | Bank grün; Schirm: grün: Baustellen-Fäden mit „Nur du auf dieser Baustelle“, aktiv/archiviert |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.2 | 11 | K3 | K3-COCKPIT-11 | MA → Lohn, Gegenprobe Kraftstoff | MA › Chat › „An eine Abteilung schreiben“; Büro › Mitteilungen › Posteingang | grün | grün | GRÜN | Bank grün; Schirm: grün: Lohn 1, Kraftstoff 0. Die Abteilungskarten erscheinen erst nach 5–6 s |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.3 | 11 | K3 | K3-COCKPIT-11 | Chefin | Mitteilungen › Schwarzes Brett | grün | grün | GRÜN | Bank grün; Schirm: grün: MA m01 sieht ihn nicht (390/desk), Lohn sieht ihn |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.4 | 11 | K3 | K3-COCKPIT-11 | Lohn | Mitteilungen › Schwarzes Brett; Glocke | grün | grün | GRÜN | Bank grün; Schirm: grün: Karte springt auf „GELESEN ✓“; Glocke „Neuer Aushang am Schwarzen Brett“ an `dispo:*` |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.5 | 11 | K3 | K3-COCKPIT-11 | Chefin → alle Rollen | Glocke (Tabelle `notifications`) | grün | grün | GRÜN | Bank grün; Schirm: grün: Empfänger alle `dispo:*` |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.6 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter | MA › Glocke | grün | grün | GRÜN | Bank grün; Schirm: grün: „34× Neue Schicht am 24.09.2026“ unter ZU ERLEDIGEN |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.7 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter | MA › Glocke | grün | – | offen | Bank grün; Schirm: grün |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k11` |
| K11.9 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter | MA › Glocke | grün | – | offen | Bank grün; Schirm: (Staging: `material_rueckgabe_faellig` an `dispo:material` gesehen) |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k11` |
| K11.10 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter, Lohn | Glocke | grün | grün | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen · kritisch“ oben |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.11 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter | MA › Glocke › „Öffnen“ | grün | grün | GRÜN | Bank grün; Schirm: grün: „Tankbeleg seit zwei Wochen offen“ → „Zurück zu den Anträgen · Meine Anfragen · Kraftstoff-Kont |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.12 | 11 | K3 | K3-COCKPIT-11 | Lohn | SMART › Lage › KOMPASS | grün | grün | GRÜN | Bank grün; Schirm: grün: KOMPASS 3 Karten, „Öffnen/Vertagen“ |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.13 | 11 | K3 | K3-COCKPIT-11 | Büro | Meine Aufgaben › Vorschläge | grün | grün | GRÜN | Bank grün; Schirm: grün (Kraftstoff): „SYSTEM-VORSCHLÄGE (11)“, je „＋ Übernehmen“ und „📅 bis 08.10.26 · ÜBERFÄLLIG“ (Ter |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.14 | 11 | K3 | K3-COCKPIT-11 | Teamleiter | Koordination › Überwachung | grün | grün | GRÜN | Bank grün; Schirm: grün (390/desk): „ÜBERWACHUNG — ZUGEWIESENE AUFGABEN (34)“ mit Status, „ÜBERFÄLLIG“, „Organisation no |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.16 | 11 | K3 | K3-COCKPIT-11 | Einsatzleiter | Josan-Assistent | grün | grün | GRÜN | Bank grün; Schirm: grün: „Öffnen und zeigen · Das passiert nach deinem Ja: Den Schirm öffnen, der das zeigt“ |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.17 | 11 | K3 | K3-COCKPIT-11 | Einsatzleiter | Josan-Assistent | grün | grün | GRÜN | Bank grün; Schirm: grün: „Im Plan schreiben · nach deinem Ja: Die Person in die freie Zeile der Schicht schreiben · Ja,  |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K11.18 | 11 | K3 | K3-COCKPIT-11 | Einsatzleiter | Josan-Assistent | grün | – | offen | Bank grün; Schirm: — |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k11` |
| K11.19 | 11 | K3 | K3-COCKPIT-11 | Einsatzleiter | Josan-Assistent | grün | – | offen | Bank grün; Schirm: — |  |  | Bank grün, Schirm offen | `test/cockpit-k3-k11` |
| K11.20 | 11 | K3 | K3-COCKPIT-11 | Mitarbeiter | Heute › „Frage an Josan“ 🎤 | grün | grün | GRÜN | Bank grün; Schirm: grün: 🎤 „Frage einsprechen“ sichtbar |  |  | Bank und Schirm grün | `test/cockpit-k3-k11` |
| K12.1 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter → Kraftstoff, LNB, Admin | Datencenter | grün | grün | GRÜN | Bank; Schirm Kraftstoff 390/1280: „Tankbelege (n)“ in beiden Sichten (bei 2,5 s Wartezeit noch leer, ab 10 s geladen) | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.2 | 12 | K3 | K3-COCKPIT-12 | Admin | Datencenter | grün | grün | GRÜN | Bank; Schirm 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.3 | 12 | K3 | K3-COCKPIT-12 | Admin | Menü → Datencenter | grün | grün | GRÜN | Bank; Schirm 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.4 | 12 | K3 | K3-COCKPIT-12 | Einsatzleitung, Admin | Baustellen-Postfach | grün | grün | GRÜN | Bank (Foto → `postfach`-Schlüssel); Schirm 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.5 | 12 | K3 | K3-COCKPIT-12 | Fuhrpark, Admin | Fahrzeugpostfach | grün | grün | GRÜN | Bank (`fzpostfach`, Fahrzeug-ID); Schirm 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.6 | 12 | K3 | K3-COCKPIT-12 | Admin, Kraftstoff | Datencenter | grün | grün | GRÜN | Bank; Schirm 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.7 | 12 | K3 | K3-COCKPIT-12 | Admin | Datencenter | grün | grün | GRÜN | Bank. Schirm nur lesend: Admin 390/1280 öffnet „Details“, die Fiche zeigt Herkunft, Versionen und „Wer nutzt es“ (Zugäng | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.8 | 12 | K3 | K3-COCKPIT-12 | Admin, GF, Verwaltung, MA | Datencenter › Papierkorb; Dokumente & Befähigungen › Papierkorb | grün | grün | GRÜN | Bank + PGlite; Schirm Admin, Verwaltung, MA 390/1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.9 | 12 | K3 | K3-COCKPIT-12 | – | – | grün | grün | GRÜN | Bank | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.10 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter | MA › Heute / Chat › Schwarzes Brett | grün | grün | GRÜN | Bank; Schirm 390 (Lauf 1) und 1280 | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.11 | 12 | K3 | K3-COCKPIT-12 | Mitarbeiter, Dispo | Schwarzes Brett | grün | – | offen | Bank (`lesungGueltig`). Am Schirm nicht gespielt: Bestätigen schreibt; siehe FRAGE unten | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k12` |
| K12.12 | 12 | K3 | K3-COCKPIT-12 | Dispo → MA | Schwarzes Brett | grün | – | offen | Bank (`aushaengeZuBestaetigen` → „geaendert“). Am Schirm nicht gespielt, siehe FRAGE | – | – | Bank grün, Schirm offen | `test/cockpit-k3-k12` |
| K12.13 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf | grün | grün | GRÜN | Bank; Schirm 390/1280 (Konto · Rolle, „TT.MM.JJJJ, hh:mm“, Bereich, Bezug) | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.14 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf | grün | grün | GRÜN | Bank; Schirm („… → …“ in der Zeile) | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.15 | 12 | K3 | K3-COCKPIT-12 | Admin | Verlauf › „Diese Eintragung richtigstellen“ | grün | grün | GRÜN | Bank + PGlite (event_log: kein UPDATE/DELETE für angemeldete Konten); Schirm: Knopf da, kein Löschknopf | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K12.16 | 12 | K3 | K3-COCKPIT-12 | alle | alle Schirme | grün | grün | GRÜN | Bank (alle `tt()`-Texte der JSX); Schirm Datencenter | – | – | Bank und Schirm grün | `test/cockpit-k3-k12` |
| K13.1 | 13 | K4 | K4-COCKPIT-K13 | MA, Kraftstoff | MA Anträge › Kraftstoff; Leitstand | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.2 | 13 | K4 | K4-COCKPIT-K13 | MA | Stepper Kraftstoff-Anfrage | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.3 | 13 | K4 | K4-COCKPIT-K13 | MA, Kraftstoff | Stepper ③–⑤ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.4 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Anfragen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.5 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff vs. MA | Leitstand | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.6 | 13 | K4 | K4-COCKPIT-K13 | MA | Stepper Beleg | grün | – | offen | Auf echtem Gerät erst in Phase B |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.7 | 13 | K4 | K4-COCKPIT-K13 | MA | Stepper Beleg | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.8 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Belege | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.9 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Belege | grün | – | offen | Die Warnung nennt, sperrt aber nicht (Entscheid n°242) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.10 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Belege | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.11 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand (Phasen) | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.12 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Salden | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.13 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand › Rückzahlungen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.14 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff, Lohn | Salden; Lohn › Abzüge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.15 | 13 | K4 | K4-COCKPIT-K13 | Controlling | Baustelle/Statistik | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K13.16 | 13 | K4 | K4-COCKPIT-K13 | Kraftstoff | Leitstand | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k13` |
| K14.1 | 14 | K4 | K4-COCKPIT-K14 | Fahrgemeinschaft, EL | Fahrgemeinschaft › Vorschläge | grün | – | offen | Die Richtung ist kein eigenes Merkmal, sie ergibt sich aus dem Umweg (§6.6) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.2 | 14 | K4 | K4-COCKPIT-K14 | — | Vorschläge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.3 | 14 | K4 | K4-COCKPIT-K14 | EL | Vorschläge; bestätigte FG | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.4 | 14 | K4 | K4-COCKPIT-K14 | EL | Vorschlagskarte | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.5 | 14 | K4 | K4-COCKPIT-K14 | EL vs. Statistiker | Vorschlagskarte | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.6 | 14 | K4 | K4-COCKPIT-K14 | EL | Fahrten › + Fahrt | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.7 | 14 | K4 | K4-COCKPIT-K14 | EL, MA | Vorschläge; MA-Ansicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.8 | 14 | K4 | K4-COCKPIT-K14 | EL, Kraftstoff | „Nicht optimierte Fahrten“ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.9 | 14 | K4 | K4-COCKPIT-K14 | EL | Bestätigen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.10 | 14 | K4 | K4-COCKPIT-K14 | — | Vorschläge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.11 | 14 | K4 | K4-COCKPIT-K14 | Fuhrpark | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.12 | 14 | K4 | K4-COCKPIT-K14 | — | Vorschlag; Statistik | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.13 | 14 | K4 | K4-COCKPIT-K14 | MA | MA › Heute/Fahrt | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K14.14 | 14 | K4 | K4-COCKPIT-K14 | Statistik | FG › Statistik | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k14` |
| K15.1 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fuhrpark › + Fahrzeug | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.2 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrzeugliste | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.3 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrzeug › Perioden | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.4 | 15 | K4 | K4-COCKPIT-K15 | MA / Fuhrpark | Protokoll-Sheet | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.5 | 15 | K4 | K4-COCKPIT-K15 | MA / Fuhrpark | Protokoll-Sheet / Dokumente | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.6 | 15 | K4 | K4-COCKPIT-K15 | MA | `?fz=<id>` | grün | – | offen | Quellwache |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.7 | 15 | K4 | K4-COCKPIT-K15 | MA | Protokoll-Sheet | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.8 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fuhrpark-Übersicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.9 | 15 | K4 | K4-COCKPIT-K15 | MA / Fuhrpark | Panne melden / Ereignisse | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.10 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrzeug › Versicherung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.11 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrzeug › Dokumente | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.12 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrzeug › Kfz-Kosten | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.13 | 15 | K4 | K4-COCKPIT-K15 | Inhaber | Statistik | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K15.14 | 15 | K4 | K4-COCKPIT-K15 | Fuhrpark | Fahrten je Fahrzeug | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k15` |
| K16.1 | 16 | K4 | K4-COCKPIT-K16 | Disposition, Material | Wochenplan › Kasten; Material › Verlauf | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.2 | 16 | K4 | K4-COCKPIT-K16 | Disposition | Kasten › Materialzeile | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.3 | 16 | K4 | K4-COCKPIT-K16 | Disposition | Kasten › Material | grün | – | offen | Ergänzt wird im Plan durch die Disposition |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.4 | 16 | K4 | K4-COCKPIT-K16 | Material, Lager | Material-QR | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.5 | 16 | K4 | K4-COCKPIT-K16 | Mitarbeiter | MA-App › Mein Material | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.6 | 16 | K4 | K4-COCKPIT-K16 | Mitarbeiter → Disposition | MA-App; Glocke/Material | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.7 | 16 | K4 | K4-COCKPIT-K16 | Material | Material-QR › Scan | grün | – | offen | Kamera/BarcodeDetector nur am Gerät prüfbar (Phase B) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.8 | 16 | K4 | K4-COCKPIT-K16 | alle | Radar, Checkliste, Nachweis | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.9 | 16 | K4 | K4-COCKPIT-K16 | Disposition, Material | Material-Lage der Schicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.10 | 16 | K4 | K4-COCKPIT-K16 | Material | Material-Lage | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.11 | 16 | K4 | K4-COCKPIT-K16 | Material | Material-QR › Rückgaben offen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.12 | 16 | K4 | K4-COCKPIT-K16 | Material, Einsatzleitung | Material-Lage mit Verbrauch | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.13 | 16 | K4 | K4-COCKPIT-K16 | Material, GF | Material › Bestand & Radar | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.14 | 16 | K4 | K4-COCKPIT-K16 | Material, GF | Material › Bestand & Radar | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.15a | 16 | K4 | K4-COCKPIT-K16 | Material, GF | Material-QR › Rückgaben offen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.16 | 16 | K4 | K4-COCKPIT-K16 | Material, Einsatzleitung | Material-Lage mit Verbrauch | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.17 | 16 | K4 | K4-COCKPIT-K16 | Disposition | Wochenplan, Material-Lage, Engpass | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.18 | 16 | K4 | K4-COCKPIT-K16 | Material | Material-Lage | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K16.19 | 16 | K4 | K4-COCKPIT-K16 | alle | Material-Lage, Checkliste | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k16` |
| K17.1 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Unterkunft › Häuser | grün | – | offen | Kosten kommen über den Vertrag (`anlegenMitVertrag.js:27`) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.2 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Häuser › Belegung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.3 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft, GF | Übersicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.4 | 17 | K4 | K4-COCKPIT-K17 | Einsatzleitung, Unterkunft | Wochenplan, Unterkunft › Bedarf | grün | – | offen | Entfernung über PLZ-Stufen (gleich / gleiche Region / fern) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.5 | 17 | K4 | K4-COCKPIT-K17 | Einsatzleitung | Wochenplan › „Unterkunft nötig“ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.6 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft (Schreibrecht „unterkunft“) | Unterkunft › Entscheidung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.7 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Unterkunft › Verträge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.9 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft, GF | Verträge › Zahlungen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.10 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft, GF | Übersicht, Glocke | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.11 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Übersicht › Empfehlungen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.12 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft, GF | Übersicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.13 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Übersicht › Verschwendung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.14 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Übersicht › Zusammenlegen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.15 | 17 | K4 | K4-COCKPIT-K17 | Unterkunft | Übersicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.16 | 17 | K4 | K4-COCKPIT-K17 | Fahrgemeinschaft | Fahrgemeinschaft | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.17 | 17 | K4 | K4-COCKPIT-K17 | Kraftstoff | Kraftstoff › Verbrauchsschätzung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.18 | 17 | K4 | K4-COCKPIT-K17 | GF, Statistik | Statistik › Kosten je Baustelle | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K17.19 | 17 | K4 | K4-COCKPIT-K17 | Einsatzleitung, GF | Wochenplan → Unterkunft, Statistik | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k17` |
| K18.1 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Kopfzeile Lohn-Monat „Grundlohn = Netto-Stunden × Stundenlohn je Funktion“; Zeilen Netto h × Satz | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.2 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Konditionen | grün | grün | GRÜN | Bank grün; Schirm Schicht-Detail zeigt „44,40 €/h geerbt + 1,20 € Ausgangswert“ = 45,60 €/h | — | 17-H1 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.3 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm 13:00–19:00 → 5:30, 06:00–18:00 → 11:00, 08:00–14:54 → 6:24 | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.4 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Nachweis | grün | grün | GRÜN | Bank grün; Schirm Nachweis › AZK „Sollstunden (Vertrag) 168“; ohne Vertragsart sagt die App „AZK rechnet erst, wenn die  | `feat/azk-einstellungen` @ e8bce2faa | K1-AZK (`feat/azk-einstellungen`) | Fix RENDU | `test/cockpit-k3-k18` |
| K18.5 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Reiter „Zuschläge & Feiertage“, Konditionen NZ %; Spalte Zuschläge je Zeile | — | 15-K4 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.6 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Konditionen SZ %, Zuschläge in den Zeilen | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.7 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Konditionen FZ %, Reiter „Zuschläge & Feiertage“ | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.8 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Kopfzeile „Storniert & Ausfall (unbezahlt/offen) zählen nicht“; nicht bestätigte Schichten „Lohn vorlä | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.9 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat | grün | grün | GRÜN | Bank grün; Schirm Reiter „Zeiterfassung“, Prüfassistent „Stunden ohne Durchführung … nicht bezahlt bis geklärt“ | — | 15-M6 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.10 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Klärung | grün | grün | GRÜN | Bank grün; Schirm Banner „Lohn-Freigabe wartet auf Klärung: K-2026-10-002“; Reiter Klärung mit Fall anlegen/Frage/Entsch | — | 15-H2 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.11 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Büro | grün | grün | GRÜN | Bank grün; Schirm Reiter Büro mit eigenem „DATEV (Büro)“ und eigenem „Monat schließen“ | — | 16-H1, 16-H2, 16-H3, 16-M2 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.12 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abzüge | grün | grün | GRÜN | Bank grün; Schirm Spalten Brutto / Abzüge / Auszahlung, z. B. „−300,00 € · Vorschuss“, Brutto unverändert; Reiter Abzüge | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.13 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat › Detail | grün | grün | GRÜN | Bank grün; Schirm Zeile aufgeklappt = jede Schicht mit Datum, Funktion, Uhrzeit, Satz und Betrag | — | 15-M4 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.14 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Prüfassistent | grün | grün | GRÜN | Bank grün; Schirm „Lohn freigeben“ gesperrt mit Grund (Dokumente fehlen/Klärung) im Knopf-Titel und im Banner | — | 15-M6 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.15 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abschluss | grün | grün | GRÜN | Bank grün; Schirm Oktober 2026 „🔒 geschlossen“, Prüfassistent nennt Datum, Profil und „beim Abschluss offen (nur zur Inf | — | 17-H2, 17-K2 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.16 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Monat (geschlossen) | grün | grün | GRÜN | Bank grün; Schirm „Lohn freigeben“ im geschlossenen Oktober → Toast „Der Monat 2026-10 ist geschlossen. Monat wieder öff | — | 17-H1 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.17 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Export DATEV | grün | grün | GRÜN | Bank grün; Schirm Lohn › Monatsabschluss Oktober (geschlossen): „Der Monat hat sich seit dem Abschluss verändert: 9897,6 | — | 17-H1 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.18 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Abschluss | grün | grün | GRÜN | Bank grün; Schirm „Monat wieder öffnen“ öffnet das Feld „Warum wird der Monat wieder geöffnet?“, „Öffnen“ bleibt ohne Gr | — | 17-M1, 17-M2, 17-K1 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.19 | 18 | K3 | K3-COCKPIT-18 | einsatzleiter | Lohn | grün | grün | GRÜN | Bank grün; Schirm Profil einsatzleiter: kein Lohn-Menü, keine Schreibknöpfe | — | 15-M5 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.20 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Export | grün | grün | GRÜN | Bank grün; Schirm Josan_DATEV_Lohn_2026-10.csv, Kopf „Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden | — | 15-K1 | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.21 | 18 | K3 | K3-COCKPIT-18 | chefin/lohn | Statistik › DATEV | grün | grün | GRÜN | Bank grün; Schirm Profil chefin, Rentabilität: eigener Knopf „DATEV Buchungsstapel (FiBu)“ (EXTF), Lohn-DATEV getrennt ( | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.22 | 18 | K3 | K3-COCKPIT-18 | alle | Lohn | grün | grün | GRÜN | Bank grün; Schirm kein LODAS-Versprechen am Schirm | — | — | Bank und Schirm grün | `test/cockpit-k3-k18` |
| K18.23 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › Nachweis › AZK | grün | grün | GRÜN | Bank grün; Schirm Soll 168, Ist 22,9 → Abbau 145,1; Vormonat −118,52 − 145,1 = NEU −263,62; AZK-Journal mit Saldo davor/ | `feat/azk-einstellungen` @ e8bce2faa | K1-AZK (`feat/azk-einstellungen`) | Fix RENDU | `test/cockpit-k3-k18` |
| K18.24 | 18 | K3 | K3-COCKPIT-18 | lohn | Lohn › AZK-Korrektur | grün | grün | GRÜN | Bank grün; Schirm November 2026: „Korrektur buchen“ ohne Grund gesperrt; TEST-COCKPIT-Korrektur +0,5 h gebucht → eigene  | `feat/azk-einstellungen` @ e8bce2faa | K1-AZK (`feat/azk-einstellungen`) | Fix RENDU | `test/cockpit-k3-k18` |
| K19.1 | 19 | K4 | K4-COCKPIT-K19 | LN-Manager, Projektmanager | LN-Management → Rechnungsabgleich | grün | – | offen | Der Kunde wird angezeigt, aber nicht zum Abgleich benutzt (nur A-Nr. und Name) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.2 | 19 | K4 | K4-COCKPIT-K19 | LN-Manager | Rechnungsabgleich | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.3 | 19 | K4 | K4-COCKPIT-K19 | LN-Manager | Rechnungsabgleich | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.4 | 19 | K4 | K4-COCKPIT-K19 | Statistiker, Chefin | Statistik → Wirtschaft | grün | – | offen | `erloesStufen` (683) wird nur in Bänken benutzt; der Schirm nutzt `erloesStufenJeBaustelle` (1298) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.5 | 19 | K4 | K4-COCKPIT-K19 | Statistiker, Chefin | Statistik → Wirtschaft | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.6 | 19 | K4 | K4-COCKPIT-K19 | LN-Manager, Lohn | Wirtschaft; Monatsabschluss | grün | – | offen | Die Abschluss-Prüfung ist eine Quelltext-Wache (Wortlaut), kein Aufruf |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.7 | 19 | K4 | K4-COCKPIT-K19 | Statistiker | Statistik → Kosten / Rentabilität | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.8 | 19 | K4 | K4-COCKPIT-K19 | Statistiker, Verwaltung | Rentabilität → Herkunft; Verwaltung → Kosten | grün | – | offen | Teil b siehe K19.8b |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.9 | 19 | K4 | K4-COCKPIT-K19 | Statistiker | Statistik → Kostenmodell / Rentabilität | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.10 | 19 | K4 | K4-COCKPIT-K19 | Statistiker, Chefin, LN-Manager | Wirtschaft; WirtschaftCockpit; Rechnungsabgleich | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.11 | 19 | K4 | K4-COCKPIT-K19 | Statistiker, Chefin | Statistik → Wirtschaft (Defizit) | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K19.12 | 19 | K4 | K4-COCKPIT-K19 | — | — | grün | – | offen | Negative Aussage; die Wache schlägt an, sobald so etwas eingebaut wird |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k19` |
| K20.1 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Statistik › Kosten-Zuordnung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.2 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Statistik › Kostenmodell | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.3 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Statistik › Eigene Kosten | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.4 | 20 | K4 | K4-COCKPIT-K20 | Statistiker → Fachbereich | Wirtschaft › Befund | grün | – | offen | Die Massenablehnung (`repository.js` zuordnungenEntscheiden) meldet nur an den Statistiker selbst ; der Weg zum Fachbere |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.5 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Rentabilität | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.6 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Rentabilität › Periode | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.8 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Rentabilität › Baustelle › Defizitanalyse | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.10 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Wirtschaft › Ampel | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.11 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Wirtschaft › Erlösstufen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.12 | 20 | K4 | K4-COCKPIT-K20 | alle | Wirtschaft | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.13 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Wirtschafts-Cockpit | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.14 | 20 | K4 | K4-COCKPIT-K20 | Statistiker | Wirtschafts-Cockpit › Vorschlagen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.16 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Wirtschafts-Cockpit › Entscheidung | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K20.17 | 20 | K4 | K4-COCKPIT-K20 | Statistiker, GF | Wirtschafts-Cockpit › Szenario | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k20` |
| K21.1 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekte › Projekt | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.2 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekte › „Neues Projekt“ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.3 | 21 | K4 | K4-COCKPIT-K21 | — (Regel) | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.4 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekte › Vorschläge / Projekt › Baustellen-Vorschläge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.5 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekte | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.6 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager, GF | Projekt › Budget | grün | – | offen | Die Marge-Anzeige gehört zu K20 (G22). |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.7 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › KW/Monat/Jahr | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.8 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Budget-Hinweis | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.10 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projektliste, Projekt | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.11 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Machbarkeit prüfen | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.12 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Nachtrag-Kandidaten | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.14 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager, GF | Projekt › Nachträge | grün | – | offen | Code kennt zusätzlich „In Prüfung“ (Konzept §9.3) — kein Widerspruch. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K21.15 | 21 | K4 | K4-COCKPIT-K21 | Projektmanager | Projekt › Nachträge | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k21` |
| K22.01 | 22 | K3 | K3-COCKPIT-22 | QM | QM-Übersicht `/qmcockpit` | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.02 | 22 | K3 | K3-COCKPIT-22 | QM | QM-Übersicht | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.03 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen `/abweichungen` | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.04 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.05 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.06 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.07 | 22 | K3 | K3-COCKPIT-22 | QM, Teamleitung | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.08 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.09 | 22 | K3 | K3-COCKPIT-22 | QM | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.10 | 22 | K3 | K3-COCKPIT-22 | Einsatzleitung | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.11 | 22 | K3 | K3-COCKPIT-22 | QM, Teamleitung | Abweichungen | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.12 | 22 | K3 | K3-COCKPIT-22 | QM | Akte KW44/0 → „Kontrolle vorbereiten“ | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.13 | 22 | K3 | K3-COCKPIT-22 | QM | Kontrolle vorbereiten | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.14 | 22 | K3 | K3-COCKPIT-22 | QM | Akte KW44/0, Abschnitt Audit-Probe | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.15 | 22 | K3 | K3-COCKPIT-22 | QM | Akte, Audit-Probe | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.16 | 22 | K3 | K3-COCKPIT-22 | QM | Akte, Audit-Probe | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.17 | 22 | K3 | K3-COCKPIT-22 | Mitarbeiter (VT2609-Testkonto) | MA-Plan, Woche mit Schicht | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.18 | 22 | K3 | K3-COCKPIT-22 | alle | Abweichungen / MA „Abweichung melden“ | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.19 | 22 | K3 | K3-COCKPIT-22 | QM | Akte KW44/0 | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.20 | 22 | K3 | K3-COCKPIT-22 | Mitarbeiter | MA-Plan, Notfall | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.21 | 22 | K3 | K3-COCKPIT-22 | Mitarbeiter | MA-Plan, Notfall | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.22 | 22 | K3 | K3-COCKPIT-22 | Mitarbeiter | MA-Plan, Notfall | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K22.23 | 22 | K3 | K3-COCKPIT-22 | alle | ganze App | grün | grün | GRÜN |  |  |  | Bank und Schirm grün | `test/cockpit-k3-k22` |
| K23.1 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Gesamtlage, Dashboards je Abteilung | grün | grün | GRÜN | Bank + Schirm 390/1280 · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.2 | 23 | K3 | K3-COCKPIT-23 | GF | Zahlen-Cockpit › Kacheln | grün | grün | GRÜN | Bank + Schirm (4 Metriken zitieren Vorgänge) · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.3 | 23 | K3 | K3-COCKPIT-23 | GF | Kachel / Morgen-Digest | grün | grün | GRÜN | Bank + Schirm (8 Kacheln klickbar) · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.4 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest › Vorgang | grün | grün | GRÜN | Bank (`uebernahmeAufgabe`) · Bank: grün · Schirm: grün (390+1280: „Übernehmen“ angeboten; nicht ausgelöst, weil der Tite | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.5 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest | grün | grün | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.6 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest › Heute zuerst | grün | grün | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.8 | 23 | K3 | K3-COCKPIT-23 | TL, GF | Aufgabe zuweisen | grün | grün | GRÜN | Bank + Schirm 1280 (TEST-COCKPIT-Aufgabe an Material) · Bank: grün · Schirm: grün (1280: Aufgabe an Material; Material s | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.10 | 23 | K3 | K3-COCKPIT-23 | Abteilung → TL | Aufgabe › Organisation / Nachricht | grün | grün | GRÜN | Bank · Bank: grün · Schirm: grün (1280: Material schlägt 04.11. vor und antwortet, GF akzeptiert und liest die Antwort u | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.11 | 23 | K3 | K3-COCKPIT-23 | TL | Koordination, Überwachung | grün | grün | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.12 | 23 | K3 | K3-COCKPIT-23 | TL | Ziele | grün | grün | GRÜN | Bank + Schirm · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.13 | 23 | K3 | K3-COCKPIT-23 | Fachbereich → GF/TL | Bericht senden / Berichte | grün | grün | GRÜN | Bank · Bank: grün · Schirm: grün (Material sendet „TEST-COCKPIT K23 Bericht“, GF liest bei 390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.14 | 23 | K3 | K3-COCKPIT-23 | TL | Einsatztabelle, Material, Fuhrpark | grün | grün | GRÜN | Bank + Schirm (Plan als nur lesen markiert) · Bank: grün · Schirm: grün (390+1280) | — | — | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K23.15 | 23 | K3 | K3-COCKPIT-23 | GF | Morgen-Digest, Gesamtlage | grün | grün | GRÜN | Bank · Bank: grün · Schirm: grün (390+1280: „nicht gemessen“ genannt) | — | 23-3 (angrenzend, K4) | Bank und Schirm grün | `test/cockpit-k3-k23` |
| K24.1 | 24 | K4 | K4-COCKPIT-K24 | alle | jede Ansicht | grün | – | offen | Responsive Darstellung je Modul: siehe `agenten-responsive-*`-Bänke. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.2 | 24 | K4 | K4-COCKPIT-K24 | alle | Einstellungen › Anzeige | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.3 | 24 | K4 | K4-COCKPIT-K24 | alle | josan-cockpit.de/download | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.4 | 24 | K4 | K4-COCKPIT-K24 | Mitarbeiter | Download › iPhone/Android | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.5 | 24 | K4 | K4-COCKPIT-K24 | Mitarbeiter | Download › Android | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.6 | 24 | K4 | K4-COCKPIT-K24 | Büro | Download › Windows | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.7 | 24 | K4 | K4-COCKPIT-K24 | Büro | Download › Mac | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.10 | 24 | K4 | K4-COCKPIT-K24 | jedes Profil | Menü › Tutorial | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.11 | 24 | K4 | K4-COCKPIT-K24 | alle | Kopfleiste ☀️/🌙 | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.12 | 24 | K4 | K4-COCKPIT-K24 | alle | Einstellungen › Schrift | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.13 | 24 | K4 | K4-COCKPIT-K24 | alle | Menü-Pastillen, Glocke | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.14 | 24 | K4 | K4-COCKPIT-K24 | Büro-Profile | 🔎 bzw. Ctrl+K | grün | – | offen | Treffer ohne erlaubte Ansicht erscheinen grau (nicht anklickbar). Welche Daten überhaupt ankommen, entscheidet das Leser |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.15 | 24 | K4 | K4-COCKPIT-K24 | Mitarbeiter, Büro | Mappe › Kontakte | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.16 | 24 | K4 | K4-COCKPIT-K24 | alle | Benachrichtigungen › Push | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.17 | 24 | K4 | K4-COCKPIT-K24 | Mitarbeiter (iOS) | Push aktivieren | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.18 | 24 | K4 | K4-COCKPIT-K24 | alle | Glocke › Übersicht | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.19 | 24 | K4 | K4-COCKPIT-K24 | alle | Download-Seite | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.20 | 24 | K4 | K4-COCKPIT-K24 | alle | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K24.21 | 24 | K4 | K4-COCKPIT-K24 | Mitarbeiter | Notfall-Standort ; Material-Scan ; Diktat | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k24` |
| K25.1 | 25 | K4 | K4-COCKPIT-K25 | — (Technik) | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.2 | 25 | K4 | K4-COCKPIT-K25 | — (Technik) | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.3 | 25 | K4 | K4-COCKPIT-K25 | — (Technik) | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.4 | 25 | K4 | K4-COCKPIT-K25 | alle | Browser › „Installieren“ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.5 | 25 | K4 | K4-COCKPIT-K25 | alle | — | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.7 | 25 | K4 | K4-COCKPIT-K25 | Büro (Windows) | Download-Seite | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.8 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Meine Mappe › Unterwegs-Leiste | grün | – | offen | Abgelegt werden auch die Schichten, gelesen wird offline nur der Dokumententeil (siehe K25.16). |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.9 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Meine Mappe | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.10 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Meine Mappe | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.11 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Abmelden ; Profilwechsel | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.12 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter, Kunde (Kundenmodus) | Dokument › Unterschreiben / Zurück an Manager | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.13 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Dokument ; Unterwegs-Leiste | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.14 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Unterwegs-Leiste › „Jetzt übertragen“ | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.15 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter, LN-Manager | Unterwegs-Leiste ; Glocke LN | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.17 | 25 | K4 | K4-COCKPIT-K25 | Büro | Import › SharePoint-Excel | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.18 | 25 | K4 | K4-COCKPIT-K25 | Mitarbeiter | Kraftstoff › Beleg fotografieren | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.19 | 25 | K4 | K4-COCKPIT-K25 | — (Technik) | Assistent › Diktat | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K25.21 | 25 | K4 | K4-COCKPIT-K25 | alle | Offline-Leiste | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k25` |
| K26.1 | 26 | K4 | K4-COCKPIT-K26 | Lohn, Material | – (Server) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.2 | 26 | K4 | K4-COCKPIT-K26 | alle 15 Büroprofile | Rechte-Schirm | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.3 | 26 | K4 | K4-COCKPIT-K26 | Statistik | Wochenplan | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.4 | 26 | K4 | K4-COCKPIT-K26 | Material, MA | – (Server) | grün | – | offen | Gegenbeispiel siehe K27.6b: `sonder.note_korrigieren` wirkt nur im Client. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.5 | 26 | K4 | K4-COCKPIT-K26 | Mitarbeiter | MA-App | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.6 | 26 | K4 | K4-COCKPIT-K26 | Mitarbeiter (gleiche Schicht) | MA-App, Team-Kontakte | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.7a | 26 | K4 | K4-COCKPIT-K26 | Material (ohne Verwaltungsrecht) | Wochenplan / Datencenter | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.7b | 26 | K4 | K4-COCKPIT-K26 | alle | Rechte-Schirm | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.8 | 26 | K4 | K4-COCKPIT-K26 | Lohn/Büro | Aufgaben, „Vorschläge“ | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.9 | 26 | K4 | K4-COCKPIT-K26 | Büro | Entscheidungen | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.10 | 26 | K4 | K4-COCKPIT-K26 | Einsatzleitung | Nachweis, Noten-Übersicht | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.11 | 26 | K4 | K4-COCKPIT-K26 | Büro | Postfach | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.12 | 26 | K4 | K4-COCKPIT-K26 | GF, Statistik | Wirtschaftlichkeit | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K26.13 | 26 | K4 | K4-COCKPIT-K26 | QM | Nichtkonformitäten | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k26` |
| K27.1 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation → Noten-Übersicht | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.2 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Wochenplan (Chip ★) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.3 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation → Regeln | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.4 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation → Regeln | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.5 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.6 | 27 | K4 | K4-COCKPIT-K27 | Teamleiter, Material | Notation → Punkt korrigieren | grün | – | offen | Am Client geprüft; am Server siehe K27.6b. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.7 | 27 | K4 | K4-COCKPIT-K27 | MA, Einsatzleitung | MA-App Check-in; Notation → Vorschläge | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.8 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation → Vorschläge | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.9 | 27 | K4 | K4-COCKPIT-K27 | MA | MA-App | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.10 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung | Notation → Stellungnahme | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.11 | 27 | K4 | K4-COCKPIT-K27 | MA | MA-App → Anträge → Stellungnahme | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.12 | 27 | K4 | K4-COCKPIT-K27 | MA (ro) | MA-App | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.13 | 27 | K4 | K4-COCKPIT-K27 | Einsatzleitung, Teamleiter | Notation → Schuldfrage | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.14 | 27 | K4 | K4-COCKPIT-K27 | MA | MA-App | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.15 | 27 | K4 | K4-COCKPIT-K27 | MA | MA-App | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.15c | 27 | K4 | K4-COCKPIT-K27 | MA | – (Server) | grün | – | offen | – |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K27.16 | 27 | K4 | K4-COCKPIT-K27 | master, chefin, teamleiter, einsatzleiter, qm | Notation | grün | – | offen | Profile **ohne** Menü erhalten trotzdem Teile: siehe K26.7c (ROT) und K26 F1. |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k27` |
| K28.1 | 28 | K4 | K4-COCKPIT-K28 | alle 16 Profile | Tutorial-Start | grün | – | offen | 14 Büro-Rollen + Administrator + Mitarbeiter = 16 Profile, alle mit eigenen Kapiteln |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.2 | 28 | K4 | K4-COCKPIT-K28 | je Profil | Kapitel-Spieler | grün | – | offen | jedes Kapitel hat `sicht` + mindestens einen `anker`; Existenz der Anker prüft schon `tutorial-moteur-monde-chapitres.te |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.3 | 28 | K4 | K4-COCKPIT-K28 | je Profil | Kapitel-Spieler | grün | – | offen | `kapitelPruefen` null für alle Kapitel |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.4 | 28 | K4 | K4-COCKPIT-K28 | Verwaltung, alle | Tutorial vs. Akte | grün | – | offen | Tutorial nutzt `josan_tutorial`, `josan_demo`, `josan:tutorial:fortschritt`; kein Import aus der Verwaltung |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.5 | 28 | K4 | K4-COCKPIT-K28 | alle | Kapitel | grün | – | offen | `sSet` kehrt in DEMO vor dem Netz zurück; `window.storage.set/dokSetzen/setTeil` nicht gerufen |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.6 | 28 | K4 | K4-COCKPIT-K28 | alle | Tutorial-Start | grün | – | offen | Start setzt den Auftrag und lädt neu; Demo-Schreibungen leben nur im Speicher |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.7 | 28 | K4 | K4-COCKPIT-K28 | alle | Kapitel | grün | – | offen | `auftragBeenden`: echt → `neu_laden` und Demo aus; Demo → `bleiben` |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.8 | 28 | K4 | K4-COCKPIT-K28 | master | System (Diagnose) | grün | – | offen | 5 Nicht-Master-Rollen abgewiesen (an und aus); Boot + Echtzeit folgen `app:demoglobal` |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.9 | 28 | K4 | K4-COCKPIT-K28 | master / alle | — | grün | – | offen | Server-Flagge `app:demoglobal` vs. Sitzungsschlüssel `josan_demo` |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.10 | 28 | K4 | K4-COCKPIT-K28 | master | System, Stammdaten | grün | – | offen | Master hat `diagnose`, `verlauf`, `konto`; Diagnose: Konten, Backup, Globale Demo, Werksreset; Stammdaten: „ALLE RECHTE“ |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.11 | 28 | K4 | K4-COCKPIT-K28 | master | System | grün | – | offen | `app=josan-cockpit`, `typ=backup`, `version=2` |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.12 | 28 | K4 | K4-COCKPIT-K28 | master | System | grün | – | offen | Nicht-Master abgewiesen; fremde Datei „Keine Josan-Backup-Datei.“ |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.13 | 28 | K4 | K4-COCKPIT-K28 | master | System | grün | – | offen | Demo-Sicherung trägt `welt: "demo"`; im Echtbetrieb „…stammt aus der DEMO…“ (Mutation → rot) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K28.14 | 28 | K4 | K4-COCKPIT-K28 | master | System | grün | – | offen | `loeschungenNachDerPhoto` nennt die zu wiederholenden Löschungen. Zur Aussage „keine garantierte Cloud-Sicherung“: Hinwe |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k28` |
| K29.1 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan (`plan`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.2 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan / Personalakte | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.3 | 29 | K3 | K3-COCKPIT-29 | Material | Material (`material`, `matverfolgung`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.4 | 29 | K3 | K3-COCKPIT-29 | Fuhrpark | Fahrzeuge / Zuordnung (`fzzuord`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.5 | 29 | K3 | K3-COCKPIT-29 | Fahrgemeinschaft | Fahrgemeinschaft | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.6 | 29 | K3 | K3-COCKPIT-29 | Unterkunft | Unterkunft | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.7 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter → EL | MA-App Plan → Bestätigungen (`unbest`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.8 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.9 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan / Profil | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.10 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter / Sakra | MA-App Heute / Durchführung | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.11 | 29 | K3 | K3-COCKPIT-29 | Teamleiter / EL | Durchführung | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.12 | 29 | K3 | K3-COCKPIT-29 | LN-Bearbeiter | Leistungsnachweise (`ln`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.13 | 29 | K3 | K3-COCKPIT-29 | LN-Bearbeiter | Leistungsnachweise | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.14 | 29 | K3 | K3-COCKPIT-29 | Controlling | Rentabilität / Zuordnung / Kosten | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.15 | 29 | K3 | K3-COCKPIT-29 | Mitarbeiter | MA-App Plan | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.16 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Bestätigungen (`unbest`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.17 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Wochenplan / Anträge / Abwesenheiten | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.18 | 29 | K3 | K3-COCKPIT-29 | Ersatz-MA → EL | MA-App / Bestätigungen | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.19 | 29 | K3 | K3-COCKPIT-29 | Einsatzleiter | Fahrgemeinschaft / Unterkunft / Fahrzeug | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.20 | 29 | K3 | K3-COCKPIT-29 | Lohn | Lohn-Monat / Durchführung | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.21 | 29 | K3 | K3-COCKPIT-29 | Material | Materialverfolgung | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.22 | 29 | K3 | K3-COCKPIT-29 | Controlling | Zuordnung / Kosten | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.23 | 29 | K3 | K3-COCKPIT-29 | Controlling | Defizit | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.24 | 29 | K3 | K3-COCKPIT-29 | Controlling | Defizit / Rentabilität | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.25 | 29 | K3 | K3-COCKPIT-29 | Controlling / Führung | Projekte, Fahrgemeinschaft, Unterkunft | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.26 | 29 | K3 | K3-COCKPIT-29 | Führung (Chefin/GF) | GF-Cockpit | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.27 | 29 | K3 | K3-COCKPIT-29 | Führung | Aufgaben (`todosall`) | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K29.28 | 29 | K3 | K3-COCKPIT-29 | alle | – | grün | grün | GRÜN | Bank grün; Schirm Staging 30.10. 15:0xZ grün in 390 und 1280 px (`spielen.mjs`, 62/62), lesend |  |  | Bank und Schirm grün | `test/cockpit-k3-k29` |
| K30.1 | 30 | K4 | K4-COCKPIT-K30 | Büro | Menü STEUERUNG / GF | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.3 | 30 | K4 | K4-COCKPIT-K30 | alle | überall | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.4 | 30 | K4 | K4-COCKPIT-K30 | Einsatzleitung | Wochenplan, LN | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.5 | 30 | K4 | K4-COCKPIT-K30 | Büro | LN, Rechnungen, Suche | grün | – | offen | Bedeutung gleich; Schreibweisen „A-Nummer“, „A-Nr.“, „Auftragsnummer“ gemischt (Hinweis, kein Widerspruch) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.6 | 30 | K4 | K4-COCKPIT-K30 | Sakra (MA) | Zeiterfassung, LN | grün | – | offen | Die App erklärt das Kürzel nirgends selbst |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.7 | 30 | K4 | K4-COCKPIT-K30 | Büro, Sakra | Menü PLANUNG | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.9 | 30 | K4 | K4-COCKPIT-K30 | Verwaltung | Menü PERSONAL & KOSTEN | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.10 | 30 | K4 | K4-COCKPIT-K30 | Büro | Menü PLANUNG | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.11 | 30 | K4 | K4-COCKPIT-K30 | Büro | Kompass | grün | – | offen | Kein eigener Menüeintrag, der Kompass liegt auf den Schirmen |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.12 | 30 | K4 | K4-COCKPIT-K30 | Büro | Statistik, Projekte | grün | – | offen | — |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.14 | 30 | K4 | K4-COCKPIT-K30 | GF, Statistik | Rentabilität, Wirtschaft | grün | – | offen | alle `marge:`-Formeln teilen durch den Erlös |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.16 | 30 | K4 | K4-COCKPIT-K30 | Büro | Vorlagen, Lohn, Dokumente | grün | – | offen | deckt sich mit dem Hinweis der Beschreibung |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.17 | 30 | K4 | K4-COCKPIT-K30 | alle | Installieren | grün | – | offen | Die Oberfläche sagt „App installieren“, nie „PWA“ (Fachbegriff nur im Glossar) |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |
| K30.18 | 30 | K4 | K4-COCKPIT-K30 | Kraftstoff | Belege | grün | – | offen | „Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen.“ |  |  | Bank grün, Schirm offen | `test/cockpit-k4-k30` |

## 4. Fragen an den Inhaber

Je FRAGE eine Zeile auf Französisch (#20 6525754955 §6). Hat das Kapitel eine eigene französische Zeile in seiner ERGEBNIS-Datei, steht sie hier unverändert; sonst hat K3-AUDIT-GESAMT die deutsche FRAGE übersetzt (markiert mit ¹). Die Empfehlungen ohne Quelle im Kapitel sind Vorschläge von K3-AUDIT-GESAMT.

- K0304.11b : Une anomalie économique découverte après la clôture du mois doit-elle pouvoir devenir un constat et une tâche sans rouvrir le mois (aujourd'hui l'app refuse : « Monat ist abgeschlossen — kein neuer Befund ») ? (recommandation : autoriser le constat et la tâche dans un mois clos, sans toucher aux chiffres du mois)
- K05.23 : La description parle de « paramètres de compte éventuellement admis » à côté de la matrice des rôles ; aujourd'hui seuls la matrice et le rôle donnent des droits. De quels paramètres s'agit-il ? (recommandation : aucun — corriger la description, les droits viennent uniquement du profil) ¹
- K05.4b : Le rôle serveur `einsatzplaner` a 34 droits par défaut (dont l'écriture du plan) mais n'est ni un profil de la description ni un rôle de l'app. Le garder ? (recommandation : le désactiver par défaut et le documenter, sans toucher aux profils existants) ¹
- K06.13b : La description dit que le salarié règle sa langue dans son profil ; depuis votre décision du 26.10 l'app n'existe qu'en allemand. Que garder ? (recommandation : garder l'allemand seul et corriger la description) ¹
- K07.12 : La description dit « orange pour ouvert », l'app affiche « offen » en rouge (`bestaetigung/logic.js:255`, `UnbestaetigtBoard.jsx:587`). Quelle couleur ? (recommandation : orange, comme la description ; le rouge reste pour « refusé ») ¹
- K08.18b : quand l'Einsatzleitung a constaté la Schicht (Durchführung « durchgeführt ») mais que personne n'a saisi d'heures Ist, la carte du Mitarbeiter doit-elle dire « noch nicht erfasst » ou « durchgeführt — Ist-Zeit fehlt » ? (recommandation : « noch nicht erfasst » comme maintenant, car le chapitre 08 sépare constat et heures réelles ; un texte combiné peut suivre plus tard)
- K08.7/8/10/13 : la déclaration du Sakra et le check-in « Ich bin vor Ort » ne se jouent que pour le jour même, et aujourd'hui (30.10) tombe dans octobre déjà clôturé ; dois-je les rejouer à l'écran le lundi 02.11 sur la Baustelle TEST-COCKPIT ? (recommandation : oui, le 02.11 au matin, sans rouvrir octobre ni changer de date ou de commutateur)
- K09.15b : Lohn, QM, Einsatzleitung et Teamleitung lisent le nom de fichier et la note d'un document médical (pas le fichier lui-même) : est-ce voulu ? (recommandation : masquer nom et note médicaux pour les profils sans droit santé)
- K09.19 : L'app dit au Mitarbeiter que son contact d'urgence n'est vu que par GF, Einsatzleitung et Administrateur, alors que le serveur le montre à GF, Admin, Teamleitung et Verwaltung et pas à l'Einsatzleitung : qui doit le voir ? (recommandation : corriger le texte selon la règle du serveur, sans toucher aux droits)
- K09.8b : Sur le staging, les 11 Prüfungsscheine de fonction (et le « Prüfungsschein » générique) sont marqués « Pflicht » en plus de leur fonction, si bien qu'un Schein HIB manquant bloque aussi un Sipo pur : est-ce voulu ? (recommandation : les remettre « par fonction », Pflicht décoché, comme le code les crée et comme l'ordre du 11.09 le demande)
- K10.12b : Un LN déjà « akzeptiert » sur la LN-Tafel doit-il être accepté une seconde fois dans le Postfach pour compter comme couvert ? (recommandation : non — l'acceptation de la Tafel suffit et le Postfach la reprend)
- K10.16b : Quand le contenu d'un LN libéré change (ex. heures 07:00–15:30 → 09:00–19:30), la Freigabe peut-elle passer automatiquement à la nouvelle version (décision R35) ? (recommandation : non — nouvelle Freigabe dès qu'un contenu libéré change)
- K10.3b : Un LN scanné sans chantier ni période peut-il déjà être « angenommen » avant sa Zuordnung ? (recommandation : non — griser « Annehmen » tant que la Zuordnung manque)
- K10.4b : Quand un LN préparé en digital revient signé sur papier, le Postfach doit-il proposer « Prüfen » au lieu de « Unterschrift anfordern » ? (recommandation : oui — l'app ne peut pas mesurer une signature papier, un humain la contrôle)
- K10.6b : Le Mitarbeiter peut-il signer un LN encore « Entwurf, noch nicht freigegeben » (décision du 02.10) ou seulement après la Freigabe du LN-Management ? (recommandation : seulement après la Freigabe, comme le décrit le document)
- K11.15 : L'assistant appelle l'IA (`assistent-ki`, « Quelle: KI ») quand il ne comprend pas une phrase, alors que l'écran affiche « ohne externes Sprachmodell » et que la description dit « lokale Erkennungsmuster » — garde-t-on la reformulation IA (et on corrige description et phrase) ou l'assistant reste-t-il purement local ? (recommandation : garder l'IA, décision du 27.10, et corriger la phrase d'écran en « Erkennung in der App; unverstandene Sätze formuliert eine KI um »)
- K12.11/K12.12 : Pour jouer à l'écran « version modifiée → confirmation de lecture à refaire », je dois créer un Aushang « TEST-COCKPIT » sur le staging puis modifier son texte (cela sonne chez tous les salariés de test) : est-ce autorisé ? (recommandation : oui, avec un seul Aushang « TEST-COCKPIT » visé au seul groupe de test si possible, sinon garder la preuve par le banc)
- K12.8b : La corbeille annonce « suppression définitive après 30 jours ou par l'administrateur », mais aucune tâche planifiée ne l'exécute et l'administrateur n'a pas de bouton : faut-il (a) planifier la purge quotidienne et ajouter le bouton, (b) seulement la purge, ou (c) corriger le texte ? (recommandation : (a), la purge quotidienne après 30 jours plus un bouton « Endgültig löschen » réservé à l'administrateur, comme le texte le promet déjà)
- K15.2b : Un salarié peut aujourd'hui prendre un véhicule « au garage » ou « immobilisé » via le protocole ou le QR. L'affectation est permise (décision n°418, avec avertissement). La prise en charge aussi ? (recommandation : refuser la prise en charge, comme pour le covoiturage) ¹
- K16.3b : « Compléments sur place » : le salarié n'a aucun moyen de saisir un besoin en plus (formulaire retiré volontairement), seule la dispo peut le faire. « Sur place » veut-il dire la dispo ? (recommandation : oui, corriger la description ; pas de formulaire salarié) ¹
- K17.8 : Un contrat de logement « par nuit » ou « par semaine » est compté comme un montant mensuel (vacance, coûts par chantier, statistiques). Faut-il convertir selon le cycle ? (recommandation : oui, convertir en coût mensuel selon le cycle) ¹
- K18.25 : L'application doit-elle dire explicitement, à l'écran Lohn et dans l'export, que le brut calculé est une base interne et non une fiche de paie définitive (impôts et cotisations) ? (recommandation : oui, une ligne fixe sous le total et dans l'en-tête de l'export, sans changer aucun calcul)
- K19.8b : Une dépense ajoutée à la main par l'administration n'a ni champ justificatif ni fichier. Faut-il un justificatif possible, voire obligatoire ? (recommandation : possible, pas obligatoire) ¹
- K20.15 : Une décision peut être enregistrée sans échéance ni effet attendu ; la description les exige. Les rendre obligatoires ? (recommandation : oui pour l'échéance, l'effet attendu reste facultatif) ¹
- K21.17 : Après « approuvé », l'avenant ne connaît que l'étape « facturé », sans numéro de facture ni paiement. Faut-il exiger un numéro de facture et saisir l'encaissement ? (recommandation : numéro de facture obligatoire, encaissement facultatif) ¹
- K23.13b : Les services doivent-ils pouvoir joindre des chiffres clés à leur rapport, et sous quelle forme ? (recommandation : les chiffres de la tuile du service joints automatiquement au rapport, sans saisie)
- K23.7 : À partir de combien de répétitions et sur quelle période un point devient-il « récurrent », et que doit-il en sortir au lieu d'un rappel de plus ? (recommandation : le même fait 3 fois en 4 semaines → une tâche au Teamleiter « problème d'organisation à régler »)
- K23.9 : Une tâche assignée doit-elle obligatoirement avoir une échéance, ou suffit-il d'afficher « ohne Termin » ? (recommandation : échéance obligatoire pour une tâche assignée à un autre service, facultative pour ses propres tâches)
- K24.8 : La description annonce six langues ; depuis votre décision du 26.10 l'interface est en allemand seulement (seule la page de téléchargement a six langues). Que garder ? (recommandation : allemand seul, corriger la description) ¹
- K24.9 : Même question que K24.8 (choix de la langue et textes guidés). (recommandation : comme K24.8) ¹
- K25.6 : Pour iOS il n'y a que la configuration et les paquets, pas de projet iOS. Corriger la description (« préparé, non construit ») ou ajouter un projet iOS ? (recommandation : corriger la description) ¹
- K26.7d : Dix profils sans menu Notation (logement, covoiturage, statistique, carburant, parc, administration, paie, matériel, LN, projets) reçoivent les points de note par personne, parce que le plan de la semaine les utilise pour comparer les candidats. Est-ce voulu ? (recommandation : non, ne leur donner qu'un résumé sans détail par personne) ¹
- K26.7e : Les 15 profils de bureau lisent le contact d'urgence de chaque salarié. Est-ce voulu ? (recommandation : non, le limiter à la liste retenue en K09.19) ¹
- K27.15b : L'app salarié reçoit tout le barème de notation, parce que le check-in calcule la proposition dans le navigateur ; la description dit le contraire. Corriger la description ou calculer côté serveur ? (recommandation : calculer côté serveur et ne plus envoyer le barème) ¹
- K27.3b : La description dit que LN en retard, justificatif carburant manquant et document en retard comptent « automatiquement » dans la note ; aujourd'hui seul un bouton le fait. Automatique ou bouton ? (recommandation : garder le bouton et corriger la description) ¹
- K27.4b : Une absence pour maladie, annulation à court terme ou remplacement coûte −5 à la note de fiabilité. Doit-elle compter ? (recommandation : non pour la maladie et l'annulation par l'entreprise, à décider pour le remplacement) ¹
- K27.6b : Le droit « corriger une note » n'est vérifié que dans l'app ; la paie peut retirer des points côté serveur sans ce droit. Suffit-il ? (recommandation : non, vérifier aussi côté serveur) ¹
- K30.13 : « Nachtrag » a trois sens dans l'app : avenant de contrat, correction après clôture du mois, complément carburant. Élargir le glossaire ou renommer ? (recommandation : élargir le glossaire) ¹
- K30.15 : « Abweichung » sert en QM comme décrit, mais aussi pour les heures réelles et les montants. Compléter le glossaire ? (recommandation : oui, « plusieurs contextes », comme pour « Freigabe ») ¹
- K30.2 : L'app appelle « Disposition » tout le côté bureau (connexion et tous les profils de bureau), plus large que « planification des missions ». Corriger le glossaire ou l'app ? (recommandation : corriger le glossaire) ¹
- K30.8 : À l'écran on lit « Zeiterfassung », « Präsenz », « Feststellung » ; « Zeitbefund » n'apparaît que dans les messages et l'historique. Quel mot garder ? (recommandation : garder les mots de l'écran et adapter le glossaire) ¹

¹ Übersetzt von K3-AUDIT-GESAMT aus der deutschen FRAGE im Kapitel.

## 5. Pflege-Protokoll

| Zeit (UTC) | Änderung | von |
|---|---|---|
| 2026-10-30 14:1x | Erste Fassung: Kapitel 03/04–30, Konto je Kapitel, Format für ERGEBNIS-*.md. Noch keine Testzweige `test/cockpit-*` auf dem Remote (ls-remote 14:1xZ) | K3-AUDIT-GESAMT |
| 2026-10-30 14:4x | Stündlicher Weckruf: 18 ERGEBNIS-Dateien (K3 9, K4 9) und Stand-Zeilen auf #43 bis 14:40Z eingelesen. 426 Punkte in 21 Kapiteln. Fix-Zweige der ROT verknüpft, Cockpit-ROT auf Lücken-Zweigen auch in LUECKEN-STAND.md | K3-AUDIT-GESAMT |
| 2026-10-30 15:0x | Neue Vorgaben #20 6525754955 §5–6: Bank grün, Schirm grün und GRÜN (beides) getrennt gezählt; K4-KATALOG-Dateien je Punkt eingelesen; Abschnitt „Fragen an den Inhaber“ (37 Zeilen, Französisch, 36 von K3-AUDIT-GESAMT übersetzt) | K3-AUDIT-GESAMT |
| 2026-10-30 15:1x | Neu gezählt mit den aktuellen Köpfen (ls-remote): K08 @ 5659def78, K09 @ ff40d9d50, K12 @ 74a383871, K23 @ eb65da8b6, dazu K07 und K29. Französische FRAGEN aus den ERGEBNIS-Dateien übernommen, auch Sammel-IDs wie K08.7/8/10/13 und K12.11/K12.12. „Schirm n/a“ zählt bei Ergebnis GRÜN als Schirm grün | K3-AUDIT-GESAMT |
| 2026-10-30 15:1x | K18 @ c09f28115 nachgezählt (französische Zeile K18.25 aus der ERGEBNIS-Datei) | K3-AUDIT-GESAMT |
| 2026-10-31 06:40 | **Neue PDF-Fassung:** `Josan_Cockpit_Beschreibung_DE-2026-10-31.pdf` ist NEUER als `Josan_Cockpit_Beschreibung_DE.pdf` (29.10., Inhaber, unverändert). Erzeugt aus `beschreibung.txt` nach LOS-DOC1 (`cfe9cf8a0`) und LOS-DOC2 (`a41127391`) mit `pdf_aus_beschreibung.py`; K1E-21 / Bauliste B-10 | K1-BAU-D |

