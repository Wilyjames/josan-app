# R3.2 — Abwesenheit & Urlaub: Inventar, Matrix, Korrekturen, Fachfragen

Stand 27.10.2026, Branch `fix/r32-abwesenheit`, Basis `origin/integration/r31` (Release 3.1, f85d4f9d9). `fix/abwesenheit-wirkung` wird laut Koordinator nicht gemergt; dieser Branch ist maßgeblich.
Auftrag des Inhabers: „prüfen et corrige également les absences, les Urlaub et leur impact sur le Wochenplan et le Lohn, et partout ailleurs dans l'app“.

## 1. Datenmodell

- Eine Abwesenheit ist ein Eintrag in `state:antraege` mit `typ` ∈ {`urlaub`, `krank`} (`ABWESENHEIT_TYPEN`).
- Die Art eines Urlaubs steht in `art` ∈ `URLAUB_ARTEN` = Urlaub, Unbezahlt frei, Fortbildung, Sonstiges.
- Sonderurlaub, Schule, Betriebsurlaub und Feiertag gibt es nicht als Typ:
  - Feiertage stehen in `stammdaten.zuschlaege.feiertage`; fehlt das Jahr dort, gilt `deutscheFeiertage`.
  - Schulungen sind `vw.schulungen` (UP).
  - Büro-Ausnahmen stehen in `state:buero` (BueroKalender, ein eigener Speicher).
- Ein Eintrag „gilt“ nur bei `status === "genehmigt"` (`antragInKraft`).

## 2. Erfassungswege

| # | Weg | Ort | Schreibt |
|---|---|---|---|
| W1 | MA-Antrag in der App | App.jsx `AntragModal` / `submit` → `abwesenheitTor.erfassen` | `eingereicht` |
| W2 | Telefon-Antrag Dispo | App.jsx `telErfassen` → `abwesenheitTor.erfassen` | `genehmigt` (wenn die Rolle entscheiden darf), sonst `eingereicht` |
| W3 | Entscheidung (genehmigen, ablehnen, stornieren, wieder offen) | App.jsx `setStatus` → `abwesenheitTor.entscheiden` | Statuswechsel |
| W4 | Zeiterfassung „Abwesenheit über einen Zeitraum“ und Rücknahme | Zeiterfassung.jsx → `zeitbefundRepository.abwesenheitEintragen` / `abwesenheitZuruecknehmen` | `genehmigt`; die Rücknahme löscht den Eintrag hart |
| W5 | AU nachreichen | AbwesenheitenView → `mitAuNachgereicht` | setzt `fileId` |
| W6 | Austritt | `antraegeArchivieren` | setzt `deletedAt` |
| W7 | Durchführung „krank“ | durchfuehrung `AUSFALL_GRUENDE` | nur die Schicht „nicht durchgeführt“, keine Abwesenheit |
| W8 | Büro-Kalender | lohn/bueroKalender `ausnahmeSetzen` | `state:buero`, halbe Tage nur hier |
| — | Plan direkt, Import, Supabase-Funktionen | — | schreiben keine Abwesenheit (Plan: `state:verf` „nicht verfügbar“) |

## 3. Wirkungsorte

| Wirkung | Leser | Regel |
|---|---|---|
| Wochenplan, Besetzung, Konflikte | `buildAbsences` / `isAbsent` (lib/woche.js) | genehmigt, alle 7 Tage, Bezeichnung = `art` oder „Krank“ |
| Planungsassistent, Einsatzsteuerung | `abwesenheitAm`, `darfEingeplantWerden` | genehmigt, alle Tage |
| Einsatz-Freigabe | `einsatzFreigabeAnfordern` (`urlaubFreigaben`) | bei genehmigtem Urlaub mit geplanten Schichten |
| Zeitbefund, Ist, Durchführung | zeitbefund/adapter `antragFuerTag` | genehmigt, Präsenz „abwesend“ |
| Urlaubskonto | `urlaubVerbuchen` / `urlaubStornieren` (gebuchteAntraege), Anzeige `belegteTageAusFakten` + `urlaubGenommenEffektiv` | Mo–Fr, Übertrag verfällt am 30.03, Schnitt am 31.12 |
| Lohn / Nachweis / DATEV / PDF / Statistik / Lohn-Monat / Prüfassistent | `kategorienAusDaten` (lohn/nachweis.js) → `kategorienLohn` | Mo–Fr, 8 h × Grundlohn am Datum, `absenzBezahlt` je Vertrag (Krank bezahlt nur bei Vollzeit) |
| Glocken | `urlaub_freigabe`, `krank_im_urlaub`, AU-Mahnungen, `urlaub_storniert` (an `ma:`) | id-idempotent |
| MA-Nachricht | `state:msgs` | — |
| Verlauf | `logEreignis` antraege / zeitbefund / verwaltung | — |

## 4. Matrix: Weg × Wirkung (vor → nach dieser Korrektur)

| Weg | Plan | Konto | Einsatz-Freigabe | Krank-im-Urlaub-Glocke | MA-Nachricht | Lohn | Monatsriegel |
|---|---|---|---|---|---|---|---|
| W2 Telefon (sofort) | ✓ | ✓ | ✓ | ✓ | ✓ (doppelt beim Rejeu) → ✓ einmal | ✓ | ✓ (2f403b955) |
| W3 genehmigen | ✓ | nur `art` leer/„Urlaub“ → **jede Art** (Unbezahlt mit 0 Tagen registriert) | nur bei Art „Urlaub“ → **jede Art** | ✓ | ✓ | ✓ | **fehlte → Korrektur mit Grund** |
| W3 storno / ablehnen / wieder offen | ✓ | nur Art „Urlaub“ → **jede Art**; bei geschlossenem Monat: Status geändert, Konto nicht → **Riegel vor der Tür, Storno als Korrektur** | wird „hinfällig“ ✓ | — | ✓ (+ Grund) | ✓ | **fehlte → Korrektur mit Grund** |
| W3 zweiter Klick | Doppel-Nachricht → **`unveraendert`, keine Wirkung** | | | | | | |
| W4 Zeiterfassung eintragen | ✓ | **✗ → ✓** | **✗ → ✓** | **✗ → ✓** | **✗ → ✓** | ✓ | ✓ |
| W4 Zeiterfassung zurücknehmen | ✓ | **Tage verloren → zurückgebucht** | **✗ → hinfällig** | — | **✗ → ✓** | ✓ | ✓ |

Regeln, die für alle Wege gelten:

| Regel | vorher | nachher |
|---|---|---|
| Feiertag im Urlaub | als Urlaubstag abgezogen (Anzeige gab `feiertage: []` weiter) | `urlaubVerbuchen({feiertage})` zieht ihn nicht ab; die Anzeige gibt ihn auch bei alten Buchungen zurück (`feiertageFuerKonto`) |
| Krank im Urlaub | Konto-Anzeige und Nachweis: Krank gewinnt immer, auch ohne AU | Krank gewinnt nur **mit AU** (`krankVerdraengtUrlaub`, § 9 BUrlG). Ohne AU zählt der Tag weiter als Urlaub. Die Glocke sagt, was das Konto wirklich tut. |
| Unbezahlt frei | im Lohn als bezahlter Urlaub (8 h) | nicht bezahlt (`urlaubUnbezahlt`); der Plan zeigt die Abwesenheit weiter |
| Wochenende | Konto und Lohn Mo–Fr | unverändert |

### Entscheide des Koordinators (27.10.) — umgesetzt

- **F8:** Archivierte Einträge (`deletedAt`) zählen nirgends mehr.
  - Neu ist `abwesenheitInKraft` (regeln.js).
  - Es gilt in Plan (`buildAbsences`), Zeitbefund (`antragInKraft`), Einsatzsteuerung, Konto-Anzeige, Nachweis, Büro-Kalender und Überschneidungsprüfung.
  - Risiko: Eine Archivierung vor der Abrechnung des Austrittsmonats nimmt dessen bezahlte Abwesenheiten aus dem Lohn.
- **F9:** Durchführung „Krank gemeldet“ legt eine Krankmeldung `eingereicht` an (Quelle `durchfuehrung`, „zu klären“).
  - Bis zur Bestätigung gibt es keine Lohnwirkung.
  - Die Verwaltung bekommt die Glocke `krank_aus_durchfuehrung`.
  - Doppelte Einträge verhindert dieselbe Tür (`abwesenheitTor.erfassen`).
- **F11:** Cockpit-Zähler und Badge zählen alle unentschiedenen Status (`abwesenheitUnentschieden`, also auch `rueckfrage`), ohne archivierte.
- **F12:** Die Speicher-Freigabe löscht die Datei, behält aber `fileId` (die AU lag vor) und setzt `freigegeben`.
  - Damit bleiben Mahnung und „Krank im Urlaub mit AU“ stabil.
  - Öffnen sagt dann „AU lag vor — die Datei wurde im Speicher freigegeben“.
- **F1–F7, F10:** Der Koordinator fragt den Inhaber. Bis dahin bleibt das heutige Verhalten.
- **F1/F2:** Abstimmung mit dem Feature-Agenten Stundenkonto (session_01HeR8qWXwKL3N1sp5PwhoLX).


### Entscheide des Inhabers (27.10., per Koordinator) — umgesetzt bzw. belassen

| # | Entscheid | Stand im Code |
|---|---|---|
| F1 | Urlaubsentgelt nach § 11 BUrlG (13-Wochen-Durchschnitt, regelmäßige Zuschläge ja, Überstunden nein), **als Alternative**. Standard bleibt 8 h × Grundlohn. | Schalter unter Lohn → Konditionen → „Absenzen & Lohn“ → „Urlaubsentgelt“ (`sd.urlaubsentgelt = "13wochen"`, sonst Standard), mit Erklärung und Rechenbeispiel für die Lohnbuchhaltung. Jede Änderung wird im Verlauf protokolliert (`urlaubsentgelt_geaendert`). Rechnung: `lohn/urlaubsentgelt.js` `urlaubStundensatz` (Details unter der Tabelle). |
| F2 / F7 | Lohnfortzahlung unverändert (nur Vollzeit, unbegrenzt) | nicht geändert |
| F3 / F10 | Werktage Mo–Fr; Übertrag gilt bis 31.03 (statt 30.03) | `uebertragVerfaelltAm` = 01.04, `uebertragGueltig` bis 31.03 einschließlich; Texte (MA-Ansicht, Verwaltung, Verlauf) angepasst |
| F4 / F5 / F6 | keine Präferenz → heutiges Verhalten | nicht geändert, hier dokumentiert |

Rechnung F1 (`urlaubStundensatz`):
- Satz je bezahlter Stunde = (Grundlohn + Zuschläge) geteilt durch die bezahlten Stunden der 91 Tage vor dem ersten Urlaubstag.
- Gerechnet wird je Einsatz über `lohnVoll`, dieselbe Rechnung wie in der Lohnabrechnung.
- Stunden je Urlaubstag bleiben 8, denn es gibt kein Tagessoll (Feature-Agent Stundenkonto).
- Der Satz liegt nie unter dem Grundlohn am Urlaubsbeginn. Ohne Einsätze im Zeitraum gilt der Grundlohn.
- Überstunden fließen nicht ein, weil der Durchschnitt je Stunde gebildet wird, nicht über die Menge der Stunden; einen Überstundenzuschlag gibt es in der Maison nicht.
- Gelesen werden die Einsätze, die der Aufrufer geladen hat (`einsaetze`). Fehlen Wochen, zählt nur, was geladen ist.

## 5. Code

- `src/modules/abwesenheit/wirkung.js` — die eine Wirkung:
  - `abwesenheitWirkung({vorher, nachher, …})`, mit dem Übergang „an“ / „ab“
  - `urlaubGenehmigtWirkung`, `krankImUrlaubWirkung`, `urlaubStornoWirkung`
  - `maNachricht`, `nachrichtEinfuegen`
  - `feiertageZeitraum`, `feiertageFuerKonto`
- `src/modules/abwesenheit/regeln.js` — `krankMitAU`, `krankVerdraengtUrlaub`, `urlaubUnbezahlt`. Keine Importe, damit kein Zyklus mit dem Nachweis entsteht.
- App.jsx zeilenneutral:
  - Die Closures sind durch `wirkungKontext` ersetzt.
  - `telErfassen` und `setStatus` rufen `abwesenheitWirkung`.
  - Der Monatsriegel in `setStatus` öffnet die Grund-Abfrage.
  - Die Zeiterfassung bekommt `data` und `setMsgs`.
- `abwesenheitTor.entscheiden` liefert `unveraendert`.
- `urlaubVerbuchen` nimmt `feiertage`, `urlaubStornieren` nimmt `korrektur`. Beides in verwaltung/repository.js, zeilenneutral.
- Tests: `src/modules/abwesenheit/__tests__/r32-abwesenheit-eine-wirkung.test.js`. Die Szenarien sind: Weg × Wirkung, beantragt → genehmigt → Plan → Lohn → storniert, Krank im Urlaub mit und ohne AU, Monatsgrenze, geschlossener Monat, Feiertag, Unbezahlt.
- Angepasste Bänke: Sie lasen den Quelltext an der alten Stelle in App.jsx und lesen jetzt `wirkung.js`. Fixtures „Krank im Urlaub“ tragen jetzt eine AU.

## 6. Offen — Fachfragen an den Koordinator (mit Vorschlag)

| # | Frage | Heutiger Code | Vorschlag |
|---|---|---|---|
| F1 | Urlaubsentgelt | 8 h × Grundlohn am Tag, ohne Zuschläge; Teilzeit ebenfalls 8 h | § 11 BUrlG: Durchschnitt der letzten 13 Wochen, mindestens Vertragsstunden/Tag (Stundenkonto-Agent: Soll je Vertrag) |
| F2 | Lohnfortzahlung Krankheit | nur Vollzeit bezahlt (`krankBezahlt = istVollzeit`), unbegrenzt | EFZG: alle Verträge nach 4 Wochen Beschäftigung, höchstens 6 Wochen je Erkrankung |
| ~~F3~~ (entschieden: bis 31.03) | Übertrag | verfällt am 30.03 (Q-Entscheid) | gesetzlich 31.03; bestätigen oder belassen |
| F4 | Halbe Urlaubstage | nur im Büro-Kalender, nicht in `state:antraege`, Konto und Plan | Feld `halbtag` nur bei eintägigem Urlaub; Konto 0,5; Lohn 50 % der Tagesstunden; Plan: Tag bleibt gesperrt |
| F5 | Fortbildung / Sonstiges (Urlaubs-Art) | Konto: nicht angerechnet. Lohn: bezahlt wie Urlaub | Fortbildung bezahlt (wie UP), Sonstiges: Entscheid |
| F6 | Feiertag im Urlaub, Baustelle | Lohn zahlt den Tag als Urlaub (8 h), das Konto zählt ihn nicht mehr | Feiertagsvergütung (EFZG § 2) als „Feiertag“ zahlen, oder nach Inhaber-Regel (nur gearbeitet) gar nicht — Entscheid |
| F7 | Krank im Urlaub bei Teilzeit | mit AU wird der Tag Krank, also unbezahlt (Raster) statt bezahlter Urlaub | hängt an F2 |
| ~~F8~~ (umgesetzt) | Archivierte Einträge (`deletedAt`, Austritt) | zählen überall weiter | so lassen (Abrechnung des letzten Monats); Wochenplan nach Austritt ausblenden |
| ~~F9~~ (umgesetzt) | Durchführung „krank“ | keine Abwesenheit, kein Lohn | Hinweis an das Büro „Krankmeldung erfassen?“ (Glocke), keine automatische Abwesenheit |
| F10 | Wochenende im Plan / Zeitbefund (7 Tage) gegenüber Konto / Lohn (Mo–Fr) | so | so lassen (Plan sperrt den Menschen, gezählt werden Arbeitstage); „Werktage“ nach BUrlG schließt den Samstag ein — bei 6-Tage-Verträgen klären |
| ~~F11~~ (umgesetzt) | Cockpit-Zähler offener Anträge ohne `rueckfrage` | so | `rueckfrage` mitzählen |
| ~~F12~~ (umgesetzt) | AU-Freigabe (Speicher) setzt `fileId:null` | die Mahnung kann wieder anlaufen und das Konto verliert den AU-Rückgabetag | eine freigegebene AU als „AU lag vor“ (`auGeprueft`) erhalten |

## 7. Nicht in diesem Branch

- Staging-Durchklicken mit Kampagnenkonten: nur lesend und erst nach Deploy durch den Deploy-Agenten (Reihenfolge PGlite → Staging → Prod).
- Keine Migration. Neue Schreibtüren gibt es nicht: F9 schreibt über die bestehende `abwesenheitTor.erfassen`. Die Register (kontrollen, liens, liens --plan, echtzeit-karte) sind neu erzeugt.
