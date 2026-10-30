# Business-Audit 02 · MA-Anträge (Urlaub, Abwesenheit)

K3-AUDIT-02 · Basis `ext/train-r363` @ `ad11ace5f` · 30.10.2026 · nur lesend.
Es wurden keine echten Daten gelesen. Die Messung lief lokal in der Boot-Bank mit erfundenen Daten.

## Kurzfassung

Der Mitarbeiter kann im Reiter „Anträge“ Urlaub, Krankmeldung, Gespräch und „Sonstiger Antrag“ einreichen. Das Büro entscheidet darüber im Bereich „Anträge“.

Die Kernkette funktioniert in Prod:

- Datumsprüfung und Überschneidungsprüfung laufen vor dem Schreiben und noch einmal in der Tür (`abwesenheitTor`).
- Die Antrags-ID ist gegen doppeltes Senden geschützt.
- Benachrichtigungen gehen an die zuständigen Profile.
- Die Genehmigung verbucht den Urlaub (Werktage, ohne Feiertage) und gibt die Schichten frei.
- Storno bucht die Tage zurück.
- Gelesen wird über `app_state_eigen_lesen`: Der MA sieht nur seine eigenen Anträge.

Lücken gibt es auf der Seite des Mitarbeiters:

- Er kann eine **AU nicht nachreichen**, obwohl das Formular genau das verspricht.
- Er kann einen eigenen offenen Antrag **nicht zurückziehen**.
- Er sieht weder **Ablehnungsgrund noch Rückfrage** in seiner Antragsliste.
- Eine **Krankmeldung mit Foto im Funkloch** geht gar nicht raus.

Geschäftslogik:

- Die Urlaubsart „Sonstiges“, die der MA frei wählt, wird **bezahlt, aber nicht vom Konto abgezogen**. Der Entscheider wird nicht gewarnt.
- Urlaubstage sind fest Mo–Fr, Samstagsschichten zählen nicht.

Tempo: Kalt auf 390 px liegt der Boot knapp über 5 s.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit ist möglich: Antrag stellen, Status sehen, entscheiden. Drei Fälle brauchen aber einen Umweg über Telefon oder Chat: AU nachreichen, Antrag zurückziehen, Rückfrage beantworten. Ein Fall kann Geld kosten: „Sonstiges“ wird bezahlt, ohne vom Konto abgezogen zu werden.

blockierend 0 · hoch 3 · mittel 6 · klein 4

## Geschwindigkeit

Rolle Mitarbeiter, gemessen mit `scripts/k4/boot-messung.mjs`, nur lokal. Bedingungen: RTT 150 ms, 1,5 MB/s, auf 390 px CPU ×4. Je Gerät 3 gezählte Läufe nach einem Vorlauf, Median (min–max). Last auf der Maschine war während des Blocks unter 0,25 fremden Kernen. Die Bank lief ohne Schalter `ma_schlank`, es wurden 2044 KB gz JS geladen.

| Rolle | Gerät | Zustand | Maske | Login → bedienbar | Boot gesamt | Supabase-Requests / KB gz | Quelle |
|---|---|---|---|---|---|---|---|
| Mitarbeiter | 390 px | kalt | 1169 ms | 3556 ms | **5173 ms** (5082–5298) | 37 / 54 | gemessen |
| Mitarbeiter | Desktop | kalt | 1083 ms | 2510 ms | **3898 ms** (3680–3953) | 37 / 54 | gemessen |
| Mitarbeiter | 390 px | warm | – | – | ≈ 2,5–3,0 s | 37 / 54 | **Schätzung**: JS kommt aus dem SW-Cache, übrig bleiben 8 Request-Wellen und rund 1,2 s lange Tasks |
| Mitarbeiter | Desktop | warm | – | – | ≈ 1,5–2,0 s | 37 / 54 | **Schätzung**, gleiche Begründung |
| Mitarbeiter | 390 px | Reiter „Anträge“ öffnen | – | – | ≈ 0,2–0,4 s | 1 (`lnAnfrageRepository.fuerMitarbeiter`) | **Schätzung**: `MaAntraege` liegt im App-Chunk, wird synchron gerendert, dazu 1 RTT |
| Mitarbeiter | 390 px | Urlaubsformular öffnen | – | – | ≈ 0,2–0,3 s | 1 (`app_state_eigen_lesen[state:verwaltung]` für die Vorlage) | **Schätzung** |
| Mitarbeiter | 390 px | „Senden“ (Urlaub, ohne Datei) | – | – | ≈ 1,5–2,5 s bis zum Toast | ≈ 2 + 4×2 (Liste frisch lesen und schreiben, 4 Glocken seriell mit je Lesen und Schreiben) | **Schätzung** aus dem Code, siehe M6 |

Die Bank-Schwelle von 5000 ms wird auf 390 px kalt verfehlt (Bank-Exit 1). Der schlanke Einstieg `src/ma/MaSchlank.jsx` zeigt die Reiter zwar früher, der Reiter „Anträge“ wartet aber trotzdem auf die volle App (`MaSchlank.jsx:53-57`).

## Datenfluss je Schirm (aus dem Code)

| Schirm | liest | schreibt | Egress |
|---|---|---|---|
| MA · Anträge (Liste) | `state:antraege` (eigene Zeilen, `kvEigen.js:30`) aus dem Boot-Batch, `lnanfragen` | – | Boot-Anteil ≈ 1 KB gz, dazu 1 Request |
| MA · Urlaubsformular | `state:verwaltung` → nur `urlaubVorlage` (`App.jsx:21917`, Spezifikation `20261027040100_app_state_eigen.sql:599`) | – | 1 Request |
| MA · Senden | `state:antraege` frisch (`abwesenheit/repository.js:10`), `state:notifv2` je Glocke | `file:<id>` (falls Anhang), `state:antraege` (Eigen-Schreiben, beurteilt von trg_15), `state:notifv2` ×1–4, Verlauf | Urlaub: 4 Glocken → 4× ganze `state:notifv2` lesen und schreiben (`notifications/repository.js:830-860`) |
| MA · Stunden (Urlaubskonto) | `state:antraege`, `state:buero`, `state:verwaltung.urlaubKonto` (eigene) | – | 2 zusätzliche Lesungen bei jeder Änderung von `urlaubKonto` (`App.jsx:21231-21234`) |
| Büro · Anträge | `state:antraege` (ganz oder projiziert), Plan-Wochen für die Auswirkung | `state:antraege` (Tür `entscheiden`), `state:verwaltung.urlaubKonto` (verbuchen/stornieren), `state:msgs`, Glocken, Verlauf | Genehmigen = 1 frisch lesen + 1 schreiben + `state:verwaltung` lesen und schreiben + Freigabe + Glocke |

## Befunde

### Hoch

**H1 · Der MA kann die AU nicht nachreichen.**

- Schwere: hoch
- Stelle: `src/legacy/App.jsx:22041` (Versprechen), `src/legacy/App.jsx:21540-21558` (Liste ohne Aktion), `src/modules/abwesenheit/components/AbwesenheitenView.jsx:436` (nur das Büro hat den Knopf)
- Beleg: Das Krankmeldungsformular sagt „Die AU kannst du auch später nachreichen“. Die eigene Antragsliste des MA zeigt aber nur Typ, Zeitraum und Status. „AU nachreichen“ gibt es nur in der Übersicht der Abwesenheiten im Büro. Die AU-Mahnung (`AbwesenheitWaechter`) mahnt also etwas an, was der MA in der App nicht tun kann.
- Vorschlag: In `MaAntraege` für `typ==="krank"` ohne `fileId` einen Knopf „AU nachreichen“ einbauen, der dieselbe Logik nutzt (`auNachreichenFehler`, `mitAuNachgereicht`). Serverseitig muss das MA-Schreiben auf `fileId/fname/auNachgereicht` der eigenen Zeile in trg_15 erlaubt werden.
- Aufwand: M (0,5–1 Tag inkl. Bank)

**H2 · „Sonstiges“ (und „Fortbildung“) wird bezahlt, aber nicht vom Urlaubskonto abgezogen. Der MA wählt die Art selbst.**

- Schwere: hoch
- Stelle: `src/legacy/App.jsx:22021`, `src/modules/verwaltung/logic.js:1039-1042`, `src/modules/abwesenheit/regeln.js:26`, `src/modules/lohn/nachweis.js:1177`
- Beleg: Die Liste `URLAUB_NICHT_ANGERECHNET` enthält „sonstiges“ und „fortbildung“. `urlaubUnbezahlt` kennt aber nur „unbezahlt“. Der Nachweis setzt deshalb für diese Tage das Kürzel „Urlaub“, bezahlt sie also, während das Konto sie nicht abzieht. Der Entscheider sieht die Art nur als Textanfang. Die Bestätigung sagt sogar das Gegenteil (siehe K3).
- Vorschlag: Inhaber-Entscheid einholen. Entweder „Sonstiges“ aus dem MA-Formular streichen bzw. wie Urlaub anrechnen, oder in der Entscheidungszeile ein Warnschild „bezahlt · nicht vom Konto“ zeigen.
- Aufwand: S

**H3 · Eine Krankmeldung mit AU-Foto geht im Funkloch überhaupt nicht raus.**

- Schwere: hoch
- Stelle: `src/legacy/App.jsx:19685`, `src/lib/storage.js:860`, `src/legacy/App.jsx:19765`
- Beleg: `saveFile` läuft vor dem Antrag. Eine Datei „kann nicht warten“ und wirft deshalb einen Fehler. Damit wird auch der Antrag nicht geschrieben, und der MA sieht nur `err.message` als Toast. Ohne Foto würde die Meldung dagegen in die Warteschlange gehen. Der kranke MA am Morgen ohne Netz meldet sich also nicht krank.
- Vorschlag: Scheitert die Datei offline, den Antrag ohne Datei schreiben, auf Deutsch melden „Krankmeldung gesendet — AU bitte nachreichen, sobald Netz da ist“ und auf H1 verweisen.
- Aufwand: S–M (nach H1)

### Mittel

**M1 · Der MA kann einen eigenen offenen Antrag nicht zurückziehen.**

- Schwere: mittel
- Stelle: `src/legacy/App.jsx:21540-21558`
- Beleg: Die Liste hat keine Aktion. Für „Urlaub doch nicht nötig“ bleibt nur der Anruf, und das Büro storniert oder lehnt ab.
- Vorschlag: Knopf „Zurückziehen“ für eigene Anträge mit Status `eingereicht` oder `rueckfrage`. Das setzt `storniert` über die Tür, mit Verlauf. Serverseitig das Eigen-Schreiben auf `status` nur von offen → storniert erlauben.
- Aufwand: M

**M2 · Ablehnungsgrund und Rückfrage sind beim MA in „Anträge“ nicht zu sehen.**

- Schwere: mittel
- Stelle: `src/legacy/App.jsx:21549-21556`, Versprechen `src/legacy/App.jsx:22059`
- Beleg: Gezeigt werden nur `detail` und der Status-Chip. `grund` erscheint nicht, obwohl der Hinweis sagt „Die Antwort — auch eine Ablehnung mit Begründung — liest du hier unter Anträge“. Der Grund kommt nur als Mitteilung im Chat an. Eine Rückfrage kann man in „Anträge“ weder lesen noch beantworten.
- Vorschlag: Bei `abgelehnt`, `rueckfrage` und `storniert` den `grund` unter dem Antrag zeigen. Bei `rueckfrage` zusätzlich den Knopf „Antworten“, der in den Chat-Faden zum Thema `antrag` springt.
- Aufwand: S

**M3 · Weder Resturlaub noch Tageszahl beim Beantragen und Entscheiden. Überziehen wird nicht gewarnt.**

- Schwere: mittel
- Stelle: `src/legacy/App.jsx:22018-22030` (Formular), `src/legacy/App.jsx:13501-13600` (Entscheidungszeile), `src/modules/verwaltung/repository.js:2190-2249`
- Beleg: `urlaubVerbuchen` zieht ohne Saldoprüfung ab. Der MA sieht den Saldo nur im Reiter „Stunden“, der Entscheider gar nicht.
- Vorschlag: Im Formular „X Werktage · Rest danach Y“ anzeigen (`urlaubstage` und `urlaubRestAnzeige` gibt es schon), in der Entscheidungszeile dasselbe als Warnung bei Y < 0.
- Aufwand: S

**M4 · Urlaubstage zählen fest Mo–Fr.**

- Schwere: mittel
- Stelle: `src/modules/verwaltung/logic.js:1058-1070` und `1093-1105`
- Beleg: Samstag und Sonntag gelten nie als Urlaubstag. Wer im Gleisbau planmäßig samstags oder nachts am Wochenende arbeitet, bekommt diese Schichten frei, ohne dass ein Tag abgezogen wird. Wer eine 4-Tage-Woche hat, wird zu viel belastet.
- Vorschlag: Inhaber-Entscheid. Die Arbeitstage je Vertrag (Wochentage) in den Stammdaten führen und `urlaubstageListe` damit filtern. Ersatzweise einen Hinweis in der Entscheidungszeile, wenn geplante Schichten auf Sa oder So fallen.
- Aufwand: M

**M5 · Beim Antrag „Gespräch“ klingelt nur die Verwaltung, entscheiden dürfen aber Chefin, Teamleiter und Master.**

- Schwere: mittel
- Stelle: `src/legacy/App.jsx:19742-19760` (kein Ziel für `gespraech`, deshalb `dispo:verwaltung`), `src/legacy/App.jsx:13171`, `src/legacy/App.jsx:13502`
- Beleg: Der Hinweis im Büro sagt „Vorschüsse und Gespräche bearbeitet die Chefin“, die Chefin bekommt aber keine Glocke.
- Vorschlag: `gespraech:["dispo:teamleiter","dispo:chefin"]` in `ANTRAG_ZIELE` aufnehmen.
- Aufwand: XS

**M6 · Egress beim Senden: Ein Urlaubsantrag liest und schreibt die ganze Glocken-Liste viermal hintereinander.**

- Schwere: mittel
- Stelle: `src/legacy/App.jsx:19756-19764`, `src/modules/notifications/repository.js:830-860`
- Beleg: `sende` wird je Ziel einzeln aufgerufen, und jedes `sende` macht `sGet` und `sSet` auf `state:notifv2` (bis `NOTIF_HART`). `sendeAlle` mit einem Lesen und einem Schreiben gibt es bereits.
- Vorschlag: `notificationsRepository.sendeAlle([...])` verwenden. Das spart 3 Lese-/Schreib-Zyklen je Antrag und auf 390 px ungefähr 1 s.
- Aufwand: XS
- Schätzung: Die Größe von `state:notifv2` in Prod wurde nicht gemessen (nur lesend, keine echten Daten).

### Klein

**K1 · Der Status-Chip zeigt Maschinenwörter.**

- Schwere: klein
- Stelle: `src/legacy/App.jsx:21556`, `src/i18n.js:17`
- Beleg: `tt` gibt den Text unverändert zurück. Der MA liest also „in_pruefung“, „eingereicht“, „storniert“ statt „In Prüfung“ usw.
- Vorschlag: Den Text aus `antragStatusMeldung` (`abwesenheit/logic.js:204`) oder aus `antraege/timeline.js:30` nehmen.
- Aufwand: XS

**K2 · Das „Bis“-Feld im MA-Formular hat kein `min={von}`.**

- Schwere: klein
- Stelle: `src/legacy/App.jsx:22023`, `src/legacy/App.jsx:22033`
- Beleg: Das Büroformular hat `min` (`App.jsx:13521`), das MA-Formular nicht. Der Fehler zeigt sich erst beim Senden.
- Vorschlag: `min={von}` ergänzen.
- Aufwand: XS

**K3 · Die Bestätigung sagt „Tage werden vom Urlaubskonto abgezogen“, auch bei Unbezahlt, Fortbildung und Sonstiges.**

- Schwere: klein
- Stelle: `src/legacy/App.jsx:13611-13613`
- Beleg: Der Text hängt nur an `typ==="urlaub"`, nicht an der Art (`istUrlaubAnrechenbar`).
- Vorschlag: Den Text nach `istUrlaubAnrechenbar(a.art)` verzweigen.
- Aufwand: XS

**K4 · „Formular herunterladen / drucken“ tut auf dem Telefon oft nichts, und es gibt keine Meldung.**

- Schwere: klein
- Stelle: `src/legacy/App.jsx:22017`
- Beleg: `window.open("","_blank")` gibt in WebView oder PWA `null` zurück, und dann passiert nichts (gegen die Lehre aus n°124).
- Vorschlag: Bei `!w2` als HTML-Datei herunterladen (`downloadDataUrl`) oder `setFehler(...)` aufrufen.
- Aufwand: XS

## Was in Ordnung ist (geprüft)

- Überschneidung gleicher Art wird vor dem Schreiben und noch einmal in der Tür geprüft (`App.jsx:19681-19684`, `abwesenheit/repository.js:erfassen`). Krank über Urlaub ist absichtlich erlaubt: Mit AU kommt der Tag zurück aufs Konto (`wirkung.js:103`).
- Datum mit fünfstelligem Jahr wird abgefangen, die Meldung steht im Formular (`App.jsx:21945-21947`).
- Doppeltes Senden und Rejeu: Die Antrags-ID entsteht mit dem Formular, ein Rejeu legt nichts doppelt an (`App.jsx:21929`, `19709`).
- Rechte: Krank entscheiden Einsatzleiter, Chefin, Teamleiter und Master, Urlaub entscheiden Chefin, Teamleiter, Master und Lohn (`App.jsx:13167-13171`). Den Download-Knopf für die AU muss man zuerst öffnen.
- Abgeschlossener Monat: Genehmigen oder Zurücknehmen braucht einen Grund (`App.jsx:13408`).
- Verbuchen: Feiertage werden nicht gezählt, ein Jahreswechsel wird je Jahr aufgeteilt, ein Tag wird nie doppelt gebucht (`verwaltung/repository.js:2214-2236`). Übertrag gilt bis einschließlich 31.03., Anzeige und Logik stimmen überein (`verwaltung/logic.js:1332`).
- Lesen: Der MA sieht von `state:antraege` und `state:verwaltung` nur seinen eigenen Teil (`kvEigen.js:23-30`).
- Alle Texte sind Deutsch. Ausnahme ist K1 (Maschinenwörter).
