# Business-Audit 17 · Lohnsätze und Monatsabschluss

Basis: `ext/train-r363` @ `ad11ace5f` (Prod). Nur lesend. Keine echten Daten, keine Namen.
Rollen: Lohnbuchhaltung (`lohn`), Geschäftsführung (`chefin`), Administrator (`master`); Recht `abschluss` laut `src/lib/roles.js:1142`.

## Kurzfassung

Mit den Rollen `lohn` und `chefin` lassen sich Stundensätze pflegen und ein Monat schließen und wieder öffnen. Es gibt keine Sackgasse: Ein geschlossener Monat ohne Foto hat seine Rücktür, die Sperre wird in über 30 Modulen gelesen, Reopen verlangt einen Grund und legt vorher eine Sicherung an. Das Boot liegt für beide Rollen auf Desktop und 390 px unter 5 s (lokale Bank).

Drei Punkte schränken den Arbeitsalltag ein:

1. Die alte Stundenlohn-Tabelle schreibt Sätze ohne Gültig-ab und ohne Monatssperre. Eine Änderung wirkt rückwirkend auch auf geschlossene Monate.
2. Das Schließen ist langsam und still. Der Monat wird in 17 Abteilungsbücher archiviert, nacheinander. Fehler dabei sieht der Nutzer nicht.
3. Mehrere Dialogtexte versprechen etwas, das der Code nicht tut: dass nur die Geschäftsführung wieder öffnen kann und dass der Mitarbeiter benachrichtigt wird. Außerdem verlangt „Trotzdem schließen“ keinen Grund.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit ist möglich. Bei Sätzen kann aber die Abrechnung eines schon gezahlten Monats unbemerkt kippen (Befund H1). Das Schließen dauert auf dem Handy geschätzt 10–30 s, ohne Fortschritt und ohne Fehlerbericht.

## Geschwindigkeit

Gemessen mit `scripts/k4/boot-messung.mjs` **nur lokal** (Bank-Welt, erfundene Daten): RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4. Je Rolle und Gerät: 1 Vorlauf (kalt) und 2 gezählte Läufe (warm, Median). Block „vor“, keine Fremdlast.

| Rolle | Gerät | Kalt (Vorlauf) ms | Warm (Median) ms | Spanne warm | JS KB gz | SB-Req | Wellen |
|---|---|---:|---:|---|---:|---:|---:|
| lohn | Desktop | 3847 | 3544 | 3544–4186 | 1967 | 22 | 6 |
| chefin | Desktop | 3741 | 4189 | 4189–4239 | 1964 | 20 | 5 |
| lohn | 390 px | 5240 | 3999 | 3999–4191 | 1964 | 21 | 5 |
| chefin | 390 px | 4044 | 4099 | 4099–4799 | 1964 | 20 | 6 |

Erste Interaktion auf diesen Schirmen wurde nicht gemessen; die Werte sind **Schätzungen aus dem Code**:

| Schritt | Schätzung | Grund |
|---|---|---|
| „Stundenlöhne“ öffnen | < 0,5 s nach Boot | Stammdaten sind beim Boot schon geladen; `useKonditionenVorladen` lädt die Gültig-ab-Liste dazu |
| Panel Monatsabschluss öffnen | 0,2–0,5 s | 2 Lesungen von `state:monatsabschluss` (`fuerMonat`, `list`); Panel rendert bis dahin **nichts** (`MonatsAbschluss.jsx:241`) |
| „Monat schließen“ bis Toast | **Desktop 5–15 s, 390 px 10–30 s** | nacheinander: KV lesen und schreiben, Verlauf, Exportliste und Verlauf lesen, 2 Glocken, dann 17 Abteilungen je zusammenstellen und 1–2 Mal archivieren (`dokumentation/repository.js:1210-1223`) |
| „Wieder öffnen“ bis Toast | 2–6 s | Vollsicherung vorher (`monatOeffnenSicherung`), dann KV, Verlauf und 2 Glocken |

## Datenfluss und Egress je Schirm (aus dem Code)

| Schirm | Liest | Schreibt | Egress-Hinweis |
|---|---|---|---|
| Stundenlöhne (`LohnSaetze`, `App.jsx:13943`) | `app:stammdaten`, `state:lohnsaetze` (bzw. `lohn_stundensaetze` bei `read_from=tables`) | ganzer Blob über `stammdatenFolge` (`App.jsx:2433`) ⇒ `stammdatenSchreiben`; bei Tabellen-Backend RPC `lohnsatz_schreiben` | Schreibt beim Tippen (onChange), zusammengefasst nur über „letzte Schreibfolge“, also 1–3 volle Blob-Schreibungen je Feld |
| Konditionen Gültig-ab (`KonditionenGueltigAb.jsx`) | Konditionen-Liste | datierte Version und Verlauf | klein |
| Monatsabschluss (`MonatsAbschluss.jsx`) | `state:monatsabschluss` (ganzes Objekt aller Monate, 2×) | dieselbe Zeile ganz, `eventlog`, Notifications ×2, Dokumentationsarchiv ×17–34 | Der Blob wächst je Monat um ein Foto mit Zeilen je Mitarbeiter; Beträge werden serverseitig für Rollen ohne `lohn.betraege_lesen` herausgeschnitten (`20261027040400_app_state_lohn_betraege.sql:370-382`) |
| Sperr-Prüfung in ~30 Modulen | `abschlussRepository.istGeschlossen` ⇒ `sGet("state:monatsabschluss")` | – | Jede Prüfung liest den ganzen Blob, außer wenn die Versionsprüfung trifft (`storage.js:447`). Schleifen über mehrere Monate (`lnMonatSperre.js:43/67`, `LagerAbgleich.jsx:66`) fragen je Monat |

## Befunde

### Hoch

**H1 · Stundenlohn ohne Gültig-ab ändert geschlossene Monate rückwirkend**
- Datei: `src/legacy/App.jsx:14004` (`setLohnSatz`), Beleg im Kommentar `App.jsx:14253-14262`.
- Beleg: Die Tabelle „Stundenlöhne“ schreibt `sd.loehne` direkt und fragt weder `istGeschlossen` noch ein Datum ab. Gilt kein Gültig-ab davor, rechnet `sdZumTag` (`src/lib/lohn.js:1149`) auch vergangene und geschlossene Monate mit dem neuen Satz.
- Folge: Der Abschluss zeigt danach rot „Der Monat hat sich seit dem Abschluss verändert“. Lohn-Monat, CSV und DATEV eines bereits gezahlten Monats liefern aber den neuen Betrag.
- Vorschlag: Änderung von `std`, `fest` und `zusaetze` in der alten Tabelle nur noch als datierte Kondition anlegen, mit Vorgabe = heute. Alternativ das Feld sperren, sobald ein Monat geschlossen ist, und auf „Konditionen mit Gültig-ab“ verweisen.
- Aufwand: M (1–2 Tage plus Bank).

**H2 · Schließen archiviert 17 Abteilungen nacheinander und verschweigt Fehler**
- Datei: `src/modules/abschluss/repository.js:288-294`, `src/modules/dokumentation/repository.js:1210-1223`, `src/modules/abschluss/components/MonatsAbschluss.jsx:198`.
- Beleg: `schliessen` wartet auf `monatArchivieren` (17 Abteilungen, je zusammenstellen und 1–2 Mal archivieren). Das Ergebnis `dokumentationen.fehler` wird vom Schirm nicht gelesen; der Toast sagt immer „geschlossen“.
- Folge: Auf 390 px geschätzt 10–30 s „busy“ ohne Fortschritt. Fehlende Monatsbücher fallen erst bei der Ablage auf.
- Vorschlag: Archivierung nach dem Schreiben des Abschlusses im Hintergrund starten, oder parallel mit Grenze 3. Fehlerzahl im Toast bzw. als Hinweis im Panel nennen.
- Aufwand: S–M (0,5–1 Tag).

### Mittel

**M1 · Dialog sagt „nur die Geschäftsführung kann wieder öffnen“, der Code lässt auch die Lohnbuchhaltung**
- Datei: `MonatsAbschluss.jsx:184` gegen `:422` und `repository.js:63-67` (`darfSchreiben("abschluss")`, Standard master/chefin/lohn).
- Beleg: Die Rücktür wird mit demselben Recht wie das Schließen gezeigt.
- Folge: Die Warnung täuscht über die Endgültigkeit, und „endgültig“ und „wieder öffnen“ widersprechen sich.
- Vorschlag: Text aus `schreibRollen("abschluss")` erzeugen, z. B. „Wieder öffnen können: …“, oder ein eigenes Recht `abschluss_oeffnen` einführen.
- Aufwand: S.

**M2 · Reopen-Dialog verspricht „der Mitarbeiter wird benachrichtigt“**
- Datei: `MonatsAbschluss.jsx:225` gegen `repository.js:379-387`.
- Beleg: Benachrichtigt werden nur `dispo:chefin` und `dispo:lohn`, kein Mitarbeiter.
- Vorschlag: Text korrigieren („Geschäftsführung und Lohnbuchhaltung werden benachrichtigt“) oder die Benachrichtigung wirklich senden.
- Aufwand: S.

**M3 · „Trotzdem schließen“ ohne Grund**
- Datei: `MonatsAbschluss.jsx:174-197`.
- Beleg: Beim erzwungenen Schließen gibt der Schirm kein `notiz` mit. `repository.js` speichert `notiz: null`, obwohl die Anzeige `:389` einen Grund vorsieht.
- Folge: Ein Monat mit offenen Punkten wird ohne Begründung festgeschrieben; die Spur nennt nur „erzwungen“.
- Vorschlag: Bei `erzwungen` ein Pflichtfeld „Warum trotz offener Punkte?“ in `frage` verlangen, so wie beim Öffnen.
- Aufwand: S.

**M4 · Sperre öffnet sich bei Lesefehler (fail-open), uneinheitlich**
- Datei: `src/modules/verwaltung/repository.js:310`, `src/modules/fuhrpark/repository.js:1351`, `src/legacy/App.jsx:21077`, `durchfuehrung/repository.js:168`, `zeitbefund/repository.js:153`, `kraftstoff/repository.js:350`; dagegen fail-closed in `material/components/LagerAbgleich.jsx:66`.
- Beleg: Wirft `istGeschlossen` (kein Netzfehler, sondern z. B. 401 oder Zeitlimit), gilt der Monat als offen und die Änderung geht durch. Bei Offline greift der letzte bekannte Stand (`storage.js` catch), dort ist es unkritisch.
- Vorschlag: Eine gemeinsame Regel in `abschlussRepository`, z. B. `sperrStand()` → `"zu"`, `"offen"` oder `"unbekannt"`. Bei „unbekannt“ schreibende Gesten im Lohnbereich ablehnen und eine Meldung zeigen.
- Aufwand: M.

**M5 · Panel ohne Lade- und Fehlerzustand**
- Datei: `MonatsAbschluss.jsx:128`, `:241`, `:131`.
- Beleg: Beim Laden rendert das Panel `null`. Bei Lesefehler ist `q.data` leer und ein geschlossener Monat erscheint als **offen**, samt Knopf „Monat schließen“; der Klick endet dann in einem Fehler-Toast.
- Vorschlag: `q.isError` mit „Abschluss-Stand nicht lesbar — erneut versuchen“ zeigen, beim Laden ein Skelett.
- Aufwand: S.

**M6 · Egress: Stundenlohn-Feld schreibt beim Tippen den ganzen Blob**
- Datei: `App.jsx:14004` (onChange) und `App.jsx:2433-2436`.
- Beleg: Jede Eingabe ruft `setStammdaten`. Die Schreibfolge fasst nur zusammen, was während eines laufenden Schreibens ankommt, also 1–3 Voll-Schreibungen von `app:stammdaten`/`state:lohnsaetze` je Feld, dazu Realtime-Echo an alle Clients.
- Vorschlag: Beim Blur schreiben (wie die Journal-Spur `spur()` schon misst), oder mit 600 ms Entprellung.
- Aufwand: S.

### Klein

**K1 · Fußzeile „Werksreset ausgeführt: Monat geschlossen → offen“ steht immer da** (`MonatsAbschluss.jsx:518-521`). Sie liest sich wie eine Meldung über ein Ereignis, auch wenn nie ein Reset lief. Vorschlag: als Regel formulieren („Bei einem Werksreset werden geschlossene Monate wieder offen …“), sofern der Wörterbuchschlüssel neu angelegt werden darf, oder nur nach einem Reset zeigen. Aufwand: S.

**K2 · Laufender Monat schließbar** (`repository.js:86-93`). Am 30. ist der Monat noch nicht vorbei; Schichten am Monatsende werden danach gesperrt. Das ist eine Entscheidung des Inhabers (Q15) und kein Fehler. Vorschlag: Hinweis im Bestätigungsdialog, wenn `monat === laufenderMonat()`. Aufwand: S.

**K3 · `zusammenstellen` läuft mit `drole: "master"`** (`dokumentation/repository.js:1213`). Das Monatsbuch wird mit der Sicht des Administrators gebaut, auch wenn `lohn` schließt. Der Server (RLS) begrenzt die Lesungen weiterhin, der Inhalt kann aber je Rolle anders ausfallen. Vorschlag: die echte Rolle durchreichen oder das Verhalten dokumentieren. Aufwand: S.

**K4 · Jede Sperrprüfung liest das ganze Abschluss-Objekt** (`repository.js:186-189`, `:395-398`). Mit wachsender Monatszahl und Fotos je Mitarbeiter wächst auch jede Prüfung. Der Spiegel `monatsabschluss_kv_eintraege` (Migration `20261031091000`) erlaubt später Lesen je Monat. Vorschlag: `istGeschlossen` auf die Lesequelle `kvs:monatsabschluss` umstellen, sobald `read_from` umgeschaltet ist. Aufwand: S (nach Schalter).

**K5 · Schreibweise im Rechte-Toast**: Der Fehler-Toast bei Rechteverweigerung nennt Rollen in der Form „Nur … schliessen einen Monat“ (`repository.js:66`, mit „ss“). Vorschlag: „schließen“. Aufwand: S.

## Was gut funktioniert

- Ein geschlossener Monat ohne Foto hat weiterhin die Rücktür (`MonatsAbschluss.jsx:358-424`).
- Beim Öffnen sind ein Grund, eine Sicherung vorher, eine Spur im Verlauf und eine Glocke für chefin und lohn Pflicht (`repository.js:308-390`).
- Die Abweichung seit dem Abschluss (Brutto und Auszahlung getrennt) wird rot angezeigt (`MonatsAbschluss.jsx:395-417`).
- Der Prüfassistent führt aus dem Panel per Link zu den offenen Punkten (`MonatsAbschluss.jsx:39-70`, `:297-301`).
- Die Rolle ist im Repository Pflicht und wird an der Tür gegen die Matrix geprüft (`repository.js:63-67`, `:404-407`).
- Beträge im Foto sind serverseitig nach Recht gefiltert.
- Datierte Konditionen sind an alle Berechnungen angeschlossen (`konditionen.js:567`, `KONDITION_WIRKUNG = "verdrahtet"`).

## Zählung

Blockierend 0 · Hoch 2 · Mittel 6 · Klein 5
