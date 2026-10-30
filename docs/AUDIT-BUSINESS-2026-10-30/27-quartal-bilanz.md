# Audit 27 · Quartal und Bilanz (smart-bilanz)

- **Bereich:** Wochen-Übersicht (`view "quartal"`), Wochenbilanz (`view "bilanz"`), Monat & Statistik („Gesamt“), Zahlen-Cockpit (`GfCockpit`), Josan-Bilanz „Was hat Josan verhindert?“ (`bilanzRepository`, `state:smart-bilanz`), Lohnkosten-Ablage (`state:lohnkosten`, Recht `schreiben.lohnkosten_ablage`), Demo-Semis `smart.demodata.js`.
- **Betroffene Rollen:** Geschäftsführung (`chefin`), Administrator (`master`), Statistiker, Lohnbuchhaltung; am Rand Teamleiter und QM (Josan-Bilanz).
- **Basis:** Prod-Commit `ad11ace5f` (`ext/train-r363`).
- **Methode:** Code gelesen (`git show`/`git grep` auf `ad11ace5f`), Periodenlogik unter drei Zeitzonen per Node ausgeführt, drei bestehende Testdateien laufen lassen. Kein Browserlauf, keine Boot-Messung.
- **Nur lesend.** Keine Daten aus Prod oder Staging gelesen oder geschrieben.

## Urteil

**Nein.** Eine Quartalsbilanz gibt es in der App nicht: der Menüpunkt „quartal“ ist eine Stundenmatrix (MA × KW) ohne Euro, die Statistik kennt nur Tag/Woche/Monat/Jahr, und das Zahlen-Cockpit zeigt nur das laufende Jahr. Die GF muss drei Monate aus der Statistik von Hand addieren. Außerdem zeigt das Cockpit einen zu hohen Gewinn, wenn der Lohn nicht gemessen ist.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/modules/statistik/logic.js:59`, `src/legacy/App.jsx:12680`, `src/modules/koordination/components/GfCockpit.jsx:206` | Es gibt keine Quartalsperiode: `PERIODEN = ["tag","woche","monat","jahr"]`, `QuartalView` zeigt nur Schichten und Netto-Stunden je MA und KW, und das Cockpit rechnet fest `periode: "jahr"`. Erlöse, Kosten und Gewinn je Quartal (z. B. für die USt-Voranmeldung oder ein Bankgespräch) bekommt die GF nur, wenn sie drei Monate von Hand addiert. | `"quartal"` in `PERIODEN` aufnehmen, mit `periodenKey` → `AAAA-Qn`, `periodenFenster`, `kostenHorizont`, `verschiebe` und Ablage-Schlüssel. Danach im Cockpit eine Periodenwahl anbieten. | M, 6–10 h |
| 2 | hoch | `GfCockpit.jsx:229`, `:513`, `:527`, `src/modules/koordination/logic.js:1640` | Wenn `jahr.lohnFehlt` gilt (keine Sätze und kein abgelegtes Aggregat), steht beim Posten „Lohn“ „nicht gemessen“. „Kosten gesamt“, „Gewinn“, der grüne „Marge“-Chip und die Statistiker-Kachel rechnen aber mit Lohn = 0 und sind damit um die volle Lohnsumme zu hoch. `firmenkosten.js` (`ohneLohnKeinGewinn`) verlangt genau das Gegenteil. | Bei `lohnFehlt` Gewinn, Kosten und Marge wie bei `geldStumm` als „nicht gemessen“ zeigen, mit dem Grund. | S, 1–2 h |
| 3 | mittel | `src/modules/statistik/logic.js:112–150` (`periodenKey`, `periodenFenster`), `src/lib/dates.js:483` (`monthKey`), `:162` (`dayDate`) | Monats- und Jahresgrenzen der Bilanz rechnen in der Zeitzone des Geräts, nicht in Europe/Berlin. Lokal gemessen: `periodenKey("2026-01-01","jahr")` ergibt mit TZ America/New_York `2025`, `"2026-04-01"` fällt in den März. Der Zeitstempel `2026-03-31T23:30Z` (in Berlin 01:30 am 1. April) ergibt unter TZ UTC den März. | Die Periodenschlüssel über `berlinTag` bilden, wie es `lib/smart/bilanzWoche.js` schon tut. Banktest mit `TZ=America/New_York`. | M, 3–5 h |
| 4 | mittel | `src/modules/statistik/firmenkosten.js:166` | `lohnDatenFehlenIn` meldet den Lohn nur dann als fehlend, wenn **alle** Werte in `lohnBy` ≤ 0 sind. Fehlt der Satz nur bei einem Teil der MA, zählen deren Stunden still mit 0 €, und Gewinn und Marge sind ohne Hinweis zu hoch (Cockpit und Statistik). | Die Zahl der MA mit Stunden, aber ohne Satz zählen und im Cockpit als Warnung „x MA ohne Lohnsatz“ zeigen. | S–M, 2–4 h |
| 5 | mittel | `src/lib/archivAbruf.js:22`, `src/lib/ladeplan.js:29`, `GfCockpit.jsx:206` | Das Cockpit-Jahr rechnet nur über `data.weeks`. Ist `read_from.archive_auf_abruf` AN, fehlen Wochen älter als −240 Tage (2026: etwa Januar bis Anfang März) bis zu 20 s nach dem Boot, und das Cockpit zeigt so lange ein zu kleines Jahr ohne Hinweis. | Solange das Archiv nicht geladen ist, „Jahr unvollständig – Archiv lädt“ zeigen, oder `archivAbrufen()` beim Öffnen des Cockpits aufrufen. | S, 1–2 h |
| 6 | mittel | `src/legacy/App.jsx:12561`, `:12586`, `:3458` | Der Modus heißt intern `quartal`, die Schaltfläche heißt „Gesamt“, und es werden „alle geladenen Wochen“ gezählt, also keine Quartalsgrenze und vom Ladefenster abhängig (siehe Nr. 5). Der Menüpunkt `quartal` heißt „Wochen-Übersicht“. Wer „Quartal“ sucht, findet keine Quartalszahl. | Echten Quartalsmodus (Q1–Q4 des gewählten Jahres) einbauen oder `quartal` intern umbenennen. „Gesamt“ mit Zeitraum von–bis beschriften. | S, 1–3 h |
| 7 | klein | `GfCockpit.jsx:180` | Hat ein Profil keine Sätze, liest das Cockpit das abgelegte Jahresaggregat (`state:lohnkosten`, Schlüssel `2026`), zeigt aber anders als die Statistik (`StatistikBereich.jsx:963`, `agregatTs`) nicht, wie alt dieser Stand ist. Für die `chefin` vermutlich ohne Wirkung, weil sie laut Q15 `lohnsatz.select` hat. | „Lohn: Stand vom …“ aus `agregatTs` zeigen. | S, 1 h |
| 8 | klein | `src/lib/roles.js:354`, `StatistikBereich.jsx:359–362`, Migration `20261029140000_r33_lohnkosten_ablage_recht.sql` | Die Rolle `lohn` hat das Recht `schreiben.lohnkosten_ablage`, aber keine Ansicht `rentab`, und die Ablage läuft nur dort. Das Recht hat also keine Oberfläche, und das Aggregat entsteht nur, wenn Admin oder GF die Periode öffnen. | Die Ablage auch aus dem Lohn-Monat (`lohnauto`) anstoßen, oder das Recht der Rolle `lohn` streichen. | S–M, 2–3 h |
| 9 | klein | `src/legacy/App.jsx:4588–4617`, `src/lib/smart/bilanzWoche.js:32` | Die Josan-Bilanz bekommt ihre Wochen-Momentaufnahme nur, wenn eines der vier Profile in dieser Woche die „Lage“ öffnet. Eine Woche ohne Öffnen fehlt, und der Zeitraum davor reicht dann still über zwei Wochen. Es werden höchstens 12 Wochen gespeichert, und eine Sicht über mehrere Wochen oder ein Quartal gibt es nicht. | Lücken als „keine Momentaufnahme (KW nn)“ benennen. Wenn ein Quartalsblick gewünscht ist, die 12 Wochen zusammenfassen. | S, 2 h |
| 10 | klein | `src/lib/dates.js:494` | `quartalLabel` wird nur von Tests benutzt (toter Code), und keine Ansicht zeigt ein Quartal. | Entfernen oder für Nr. 1 verwenden. | S, 0,5 h |

## Euro-Anzeige je Rolle (Stand `ad11ace5f`)

| Schirm | Euro? | Wer sieht Euro |
|---|---|---|
| Wochen-Übersicht (`quartal`) | nein, nur Schichten und Netto-h je MA/KW | alle Profile (`STATS_BASE`) sehen Stunden je Person |
| Wochenbilanz (`bilanz`) | nur Block 04 „Auto · Kraftstoff“ (geschätzt: km × Verbrauch × `sd.preis`, sonst freigegebener Betrag) | `master`, `chefin`, `statistiker`, `kraftstoff`, `fuhrpark` (`BILANZ_SECS`, übersteuerbar über `lesen.bilanz.04`) |
| Monat & Statistik (Monat / „Gesamt“) | nein, die Kachel „Lohnsumme“ verweist auf den Lohn | niemand |
| Zahlen-Cockpit (`gfcockpit`) | ja: Erlöse, Kosten gesamt, Gewinn, Marge, Posten, nur laufendes Jahr | `master`, `chefin`. Bei Ausnahme in `buildGeld` überall „nicht gemessen“. Bei `lohnFehlt` nur der Lohnposten, siehe Nr. 2 |
| Statistik Rentabilität (`rentab`) | ja, je Baustelle und Periode (Tag/Woche/Monat/Jahr) | `master`, `chefin`, `statistiker` (ohne Sätze über das Aggregat) |
| Josan-Bilanz (Lage) | nein | `master`, `chefin`, `teamleiter`, `qm` (`sonder.josan_bilanz`) |

## Nur Demo / fest verdrahtet

- `src/lib/demo/smart.demodata.js` legt nur in der Demo zwei Momentaufnahmen und die Fälle Karlsruhe, Mannheim, Speyer und Neustadt an (über `demoWeltOktober.js:52`). In Prod beginnt die Josan-Bilanz leer und zeigt „Noch keine Momentaufnahme“, bis die Lage zum ersten Mal geöffnet wird. Das ist korrekt und als Leerzustand auf Deutsch.
- Die Mitteilung „Einsatzplanung_2026_Q3_JulSep.xlsx“ mit Ziel `quartal` (`notifications/repository.js:116`) gibt es nur im Demo-Seed (`demoSeed`).
- Fest verdrahtet: Verbrauchsersatz Bus 12 l/100 und Auto 8 l/100, wenn Stammdaten fehlen (`App.jsx`, `FuelSec`). Die Archivgrenze der Wochen-Übersicht liegt fest bei 8 Wochen. Die Josan-Bilanz hält fest 12 Wochen.
- Keine Bilanz-Euro-Zahl stammt aus Demodaten. Alle kommen aus `buildGeld`/`firmenErgebnis` über Prod-Daten.

## Perioden und Zeitzone

- Josan-Bilanz: richtig in Europe/Berlin (`berlinTag`, `berlinTagPlus`, ISO-Jahr über den Donnerstag).
- Statistik und Cockpit: es gelten die lokalen Getter des Geräts (siehe Nr. 3). Auf Geräten in Deutschland stimmt das Ergebnis, auf allen anderen nicht. Wiederkehrende Kosten „quartalsweise“ werden als Einzelbuchung alle 3 Monate aufgefaltet (`logic.js:1802`), mit Tagesgrenze am Monatsende. Die Monatsbilanz ist daher sprunghaft, das Jahr stimmt.

## Fehlende Schirme

1. Quartalsbilanz: Erlöse, Kosten, Gewinn und Marge je Q1–Q4, mit Vorquartal oder Vorjahresquartal.
2. Periodenwahl im Zahlen-Cockpit: nur laufendes Jahr, kein Vorjahr, kein Monat, kein Quartal.
3. Quartalsfilter in Wochen-Übersicht und Monat & Statistik: nur „Monat“ oder „Gesamt (geladene Wochen)“.
4. Quartals- oder Mehrwochensicht der Josan-Bilanz: nur Einzelwoche.
5. Auslöser der Lohnkosten-Ablage für die Rolle Lohnbuchhaltung: das Recht ist da, die Oberfläche fehlt.

## Messungen

- Periodenschlüssel unter drei Zeitzonen per Node gegen `src/modules/statistik/logic.js` (lokal gemessen, kein Prod-Wert):
  - Europe/Berlin: korrekt.
  - America/New_York: `2026-01-01` → Jahr `2025`, Monat `2025-12`; `2026-04-01` → `2026-03`.
  - UTC: `2026-03-31T23:30Z` → `2026-03` (Berlin wäre `2026-04`).
- `vitest` mit drei Dateien (`w455-c-bilanz-woche`, `k4-lesen-schreibt-nie-lohnkosten`, `smart-h2-bilanz-schirm`): 28/28 grün, 5,2 s (lokal gemessen, kein Prod-Wert).
- Keine Boot- oder Interaktionsmessung (390 px / Desktop) für diese Schirme gemacht.

## Nicht geprüft / unsicher

- Den Wert von `app_config.read_from.archive_auf_abruf` in Prod und Staging habe ich nicht gelesen: der anon-Schlüssel bekommt auf `app_config` `42501`. Nr. 5 gilt nur, wenn der Schalter AN ist.
- Ob die `chefin` in Prod die Lohnsätze tatsächlich lädt (laut Migration Q15 hat sie `lohnsatz.select`, ein Kommentar zum Staging-Smoke R3 sagt das Gegenteil). Davon hängt ab, wie stark Nr. 2 und Nr. 7 sie treffen.
- Ob der Server `state:smart-bilanz` für alle vier Profile schreiben lässt (Weg über `app_state_luecken_urteil` / `app_state_lesbar`). Nur aus dem Code gelesen.
- Egress der Wochenbilanz, Block 04: die km-Neuberechnung über OpenStreetMap bei jedem Öffnen. Den Cache (`state:distanzmatrix`) habe ich nicht verfolgt.
- Quartals-Exporte (DATEV/Excel) der Statistik habe ich nicht geprüft.
