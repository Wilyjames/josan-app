# Audit Business 18 · Abwesenheit und Urlaubskonten

Basis: `ext/train-r363` @ `ad11ace5f` (Prod-Stand). Prüfer: K3-AUDIT-18, 30.10.2026. Nur lesend: kein Prod-Schreiben, keine Staging-Daten verändert, keine echten Namen.

Geprüfte Schirme: Verwaltung › „Urlaub“ (`urlaubverw`), „Abwesenheiten“ (`abwesenheiten`, Reiter Übersicht), Anträge (Urlaub/Krank entscheiden), Mitarbeiter › Profil (Urlaubskonto und Resturlaub).
Geprüfte Logik: `src/modules/abwesenheit/*`, `src/modules/verwaltung/logic.js` (Urlaubskonto), `verwaltung/repository.js` (Verbuchen, Storno, Verfall), `src/lib/vertrag.js`, `src/lib/roles.js`, `src/modules/notifications/logic.js`.

## Kurzfassung

Die tägliche Arbeit mit Abwesenheiten trägt. Urlaub wird beim Genehmigen automatisch abgezogen, ohne Wochenenden und Feiertage. Ein Storno bucht die Tage zurück, mit Pflichtgrund und Monatswache. Krank mit AU verdrängt Urlaub nach § 9 BUrlG. Doppelte und überlappende Anträge werden vor dem Schreiben abgewiesen. Die Freigabe durch die Einsatzleitung hat einen Rückweg.

**Der Jahreswechsel der Urlaubskonten ist nicht gelöst.** Der Übertrag wird nie aus dem Rest des Vorjahres berechnet. Ein alter, schon verfallener Übertrag lebt nach dem Jahreswechsel wieder auf (nachgerechnet: Rest 25 statt 22). Konten, deren Akte niemand öffnet, bleiben im alten Jahr. Wer Urlaub genehmigt (GF, Teamleiter, Lohn), sieht beim Genehmigen den Resturlaub nicht und bekommt keine Warnung. Die Verwaltung sieht das Konto, darf aber in der Standardrechte-Matrix nicht genehmigen.

Ladezeit: 4 bis 6 s vom Login bis zum Fachschirm. Das ist brauchbar, aber nicht schnell. Ein warmer Neustart lädt ebenso viele Daten wie ein kalter (1,7 bis 4,5 MB), weil `state:antraege` und `state:verwaltung` jedes Mal als ganze Blobs gelesen werden.

## Urteil

**mit Einschränkungen.** Der laufende Betrieb unter dem Jahr funktioniert. Zum Jahreswechsel und bei der Genehmigung gegen den Resturlaub muss das Büro heute von Hand nachrechnen, sonst stehen falsche Salden auf den Konten.

| Schwere | Anzahl |
|---|---|
| blockierend | 0 |
| hoch | 4 |
| mittel | 5 |
| klein | 5 |

## Geschwindigkeit

Gemessen am 30.10.2026 lokal: unminifizierter Build (`vite build --minify false`) mit `vite preview`, Staging-Backend, Testkonten `p-rolle-*`, nur Lesen. Die Boot-Spalte stammt aus `docs/W2-P17-BOOT-MESSUNG/boot-messung.mjs`, gemessen vom Login-Klick bis die Boot-Anzeige verschwindet.

Die Spalte „Login → Schirm“ stammt aus einem eigenen Playwright-Lauf: Login, dann Klick auf den Menüpunkt, bis der `data-anker` des Schirms steht. Davon ist eine feste Ruhezeit von 1,5 s abgezogen. „Warm“ heißt: Reload im selben Browserkontext, also mit Cache und Sitzung. Daten-Spalte: entpackte Antwortkörper von supabase.co, Boot und Schirm zusammen. Jeder Wert ist ein Einzellauf, deshalb ±0,5 s.

| Rolle | Schirm | Breite | Boot kalt | Login → Schirm kalt | Reload → Schirm warm | Daten kalt / warm |
|---|---|---|---|---|---|---|
| Verwaltung | Urlaub | Desktop 1600 | 4,8 s | ≈ 6,2 s | ≈ 4,3 s | 2,5 MB / 4,5 MB |
| Verwaltung | Abwesenheiten | Desktop 1600 | 4,8 s | ≈ 4,3 s | ≈ 3,8 s | 1,7 MB / 2,6 MB |
| Lohn | Abwesenheiten | Desktop 1600 | 4,6 s | ≈ 5,0 s | ≈ 4,0 s | 1,9 MB / 1,7 MB |
| Einsatzleiter | Abwesenheiten | Desktop 1600 | 4,0 s | *Schätzung* ≈ 4,5 s | *Schätzung* ≈ 3,5 s | REST-Boot 1,2 MB |
| Einsatzleiter | Abwesenheiten | 390 px | — | *nicht gemessen* (Menü hinter dem Burger, Skript fand den Eintrag nicht), Schätzung wie Desktop + 0,3 s | — | — |
| Mitarbeiter | Profil › Urlaubskonto | 400 px | 6,1 s | *Schätzung* ≈ 6,4 s (Konto ist nach dem Boot schon geladen, nur der Reiterwechsel kommt dazu) | — | REST-Boot 0,12 MB |

Beim Boot laufen 22 bis 24 Anfragen. Die REST-Last der Dispo-Rollen liegt bei 1,2 bis 1,25 MB (`boot-messung` `groesse.rest`).

## Befunde

### H1 · hoch · Jahreswechsel: Übertrag wird nicht berechnet, verfallener Übertrag lebt wieder auf
- **Datei:Zeile:** `src/modules/verwaltung/logic.js:1309` (`jahresUebergang`) und `:1334` (`uebertragGueltig`); `src/modules/verwaltung/repository.js:2510` (`uebertragVerfallBuchen` setzt nur eine Marke).
- **Beleg:** Nachgerechnet mit vitest gegen die echte Funktion. Das Konto hat `{jahr:2026, anspruch:24, genommen:10, uebertrag:3, genommenJahre:{2027:2}}`. Nach `jahresUebergang(k, 2027)` steht dort `jahr:2027, uebertrag:3`, und am 01.02.2027 ergibt das einen Rest von **25**. Der Übertrag aus 2025 war schon am 01.04.2026 verfallen und gilt nun bis zum 31.03.2027. Die 14 Resttage aus 2026 fehlen ganz. Vor dem Öffnen der Akte zeigt dieselbe Liste **22**, also zwei Wahrheiten für ein Konto.
- **Vorschlag:** `jahresUebergang` setzt `uebertrag = max(0, urlaubRest(Vorjahr))` und legt den alten Übertrag im Verlauf ab. `uebertragVerfallBuchen` setzt das Feld auf 0 statt nur eine Marke zu setzen. Dazu ein Banc für die Fälle mit und ohne Tasche `genommenJahre`.
- **Aufwand:** M (1–2 PT inklusive Banc und Rückweg).

### H2 · hoch · Genehmigen ohne Resturlaub: keine Anzeige, keine Warnung, falsche Rollen
- **Datei:Zeile:** `src/legacy/App.jsx:13167` (`darfEntscheiden`: Urlaub = chefin, teamleiter, master, lohn) und `:13612` (Rückfrage nennt nur „Tage werden abgezogen“); `src/lib/roles.js:269` und `:354` (teamleiter und lohn haben kein `urlaubverw`).
- **Beleg:** `urlaubRestAnzeige` wird nur im MA-Profil (`App.jsx:21346`) und in der Verwaltung gerufen. Die Antragskarte zeigt dem Entscheider weder Rest noch Überziehung. Die Verwaltung sieht den Saldo, darf aber Urlaub laut Standardrechte-Matrix nicht genehmigen.
- **Vorschlag:** Auf der Antragskarte „Rest vorher → nachher“ mit `urlaubRestAnzeige` zeigen. Ein Antrag, der das Konto ins Minus bringt, bekommt eine gelbe Rückfrage. Optional `sonder.antrag_urlaub` für die Verwaltung freischalten.
- **Aufwand:** S–M (0,5–1 PT).

### H3 · hoch · Glocke „Krank im Urlaub — Urlaubskonto prüfen“ führt die Lohn-Rolle ins Leere
- **Datei:Zeile:** `src/modules/abwesenheit/wirkung.js:116` (`ziel: { view: "urlaubverw" }` an `dispo:lohn`); `src/modules/notifications/logic.js:149` (`zielErreichbar`) und `:143` (Fallback auf Finanzen/Monat); `src/lib/roles.js:354`.
- **Beleg:** Lohn bekommt die Aufgabe, das Urlaubskonto zu prüfen, hat den Schirm „Urlaub“ aber nicht. Der Klick landet auf dem Fallback-Schirm. Lohn braucht den Resturlaub außerdem für Urlaubsentgelt und Abgeltung bei Austritt, kann ihn aber nirgends lesen.
- **Vorschlag:** Lohn bekommt eine Leseansicht von `urlaubverw` (Rechtschlüssel `urlaub.select` gibt es schon, `rechteModulKarte.js:100`), oder die Glocke für Lohn zeigt auf `abwesenheiten` mit einer Saldo-Spalte.
- **Aufwand:** S (0,5 PT).

### H4 · hoch · Kein automatischer Jahreswechsel: Konten bleiben im Vorjahr stehen
- **Datei:Zeile:** `src/legacy/App.jsx:21333` (`yr = kontoRoh.jahr`, solange keine Tasche umgeklappt wird); `src/modules/verwaltung/logic.js:977` (`urlaubKontoAnzeige` klappt nur um, wenn `genommenJahre[jahr] > 0`).
- **Beleg:** Nachgerechnet: Ein Konto `{jahr:2026, anspruch:24, genommen:10, uebertrag:3}` ohne Tasche zeigt am 01.02.2027 „Rest 14“. Der Mitarbeiter liest „Urlaubsanspruch 2026“, bis die Verwaltung die Akte öffnet oder das Jahr von Hand ändert. Der neue Anspruch 2027 entsteht nie automatisch.
- **Vorschlag:** Einmaliger Jahreslauf im Januar, als Knopf „Jahreswechsel für alle buchen“ in `urlaubverw`, mit Vorschau und Verlauf. Er setzt H1 voraus.
- **Aufwand:** M (1 PT).

### M1 · mittel · Teilzeit: 12 Tage Standard bei Zählung Montag bis Freitag
- **Datei:Zeile:** `src/lib/vertrag.js:52`; `src/modules/verwaltung/logic.js:1058` und `:1093` (`urlaubstage` zählt immer Mo–Fr).
- **Beleg:** Es gibt kein Feld „Arbeitstage pro Woche“. Eine Teilzeitkraft mit 5 Tagen in der Woche bekommt 12 Tage. Der gesetzliche Mindesturlaub liegt bei 20 Arbeitstagen (BUrlG). Eine Kraft mit 3 Tagen in der Woche wird für eine Urlaubswoche mit 5 Tagen belastet.
- **Vorschlag:** `arbeitstageProWoche` im Vertrag führen. Der Anspruch wird daraus abgeleitet, und `urlaubstage` zählt nur Soll-Arbeitstage. Die Regel n°64 sollte der Inhaber bestätigen.
- **Aufwand:** M (1–2 PT).

### M2 · mittel · Kein anteiliger Anspruch bei Eintritt oder Austritt
- **Datei:Zeile:** `src/lib/vertrag.js:52`.
- **Beleg:** Die Suche nach „anteilig“, „Zwölftel“ oder „eintritt“ im Urlaubscode ergibt keinen Treffer. Bei Eintritt im Juli stehen volle 24 Tage auf dem Konto.
- **Vorschlag:** `urlaubsAnspruchStandard` mit Eintritts- und Austrittsdatum zwölfteln (§ 5 BUrlG). Der Wert erscheint im Grau als „aus Vertrag, anteilig“.
- **Aufwand:** S (0,5 PT).

### M3 · mittel · Übersicht Abwesenheiten ohne Filter, Kalender und Export
- **Datei:Zeile:** `src/modules/abwesenheit/components/AbwesenheitenView.jsx:500` bis `:506`.
- **Beleg:** Die Seite ist eine Liste je Familie mit nur einem Schalter „nur aktuelle & kommende“. Es gibt keinen Filter nach Mitarbeiter, Monat oder Baustelle, keine Jahres- oder Monatsansicht und keinen CSV- oder PDF-Export. Mit dem Schalter aus wird die ganze Historie ungeteilt gerendert.
- **Vorschlag:** Filter nach Mitarbeiter und Monat sowie ein Monatsraster (MA × Tage). Für den Export die vorhandene Druckklasse `no-print` nutzen.
- **Aufwand:** M (1–2 PT).

### M4 · mittel · Egress: ganze Blobs für Abwesenheit und Konto
- **Datei:Zeile:** `src/modules/abwesenheit/repository.js:57` (`state:antraege` als eine Liste); `src/modules/verwaltung/repository.js:2193` und `:2239` (`urlaubVerbuchen` liest und schreibt ganz `state:verwaltung`).
- **Beleg:** Jede Krankmeldung schreibt die ganze Antragsliste. Jede Genehmigung schreibt den ganzen Verwaltungs-Blob mit Schulungen, Kosten und allen Konten. Gemessen: Reload plus Schirm „Urlaub“ warm 4,5 MB, also mehr als kalt.
- **Vorschlag:** Die Spiegeltabellen gibt es schon (`antraege_kv_eintraege`, `urlaub_konto`, Migrationen `20261027020700`, `20261026231400`). Mittelfristig sollte Lesen und Schreiben je Zeile darüber laufen. Kurzfristig `state:antraege` nach Jahr archivieren.
- **Aufwand:** L (3+ PT, gehört zu Bereich 33).

### M5 · mittel · „Genommen“ von Hand änderbar neben dem automatischen Register
- **Datei:Zeile:** `src/modules/verwaltung/components/VerwaltungBereich.jsx:2097`.
- **Beleg:** Das Feld „Genommen“ lässt sich frei überschreiben, während `gebuchteAntraege` weiter zählt. Ein späterer Storno rechnet dann gegen einen Zähler, der nicht mehr zum Register passt. `urlaubGenommenEffektiv` deckelt den Fehler nur.
- **Vorschlag:** Statt eines freien Feldes eine „Korrekturbuchung ± Tage mit Grund“ als eigenen Registereintrag.
- **Aufwand:** S–M (1 PT).

### K1 · klein · Spalte „Übertrag verfällt“ ist beim Bearbeiten ein Jahresfeld
- **Datei:Zeile:** `src/modules/verwaltung/components/VerwaltungBereich.jsx:2100`.
- **Beleg:** Die Spaltenüberschrift sagt „Übertrag verfällt“, das Eingabefeld ist aber `entwurf.jahr`. Wer hier ein Datum oder „31.03“ erwartet, ändert stattdessen das Kontojahr.
- **Vorschlag:** Das Feld „Kontojahr“ nennen und im Lesemodus das Verfallsdatum daneben zeigen.
- **Aufwand:** XS.

### K2 · klein · Liste „Urlaub (genehmigt)“ zeigt keine Tage
- **Datei:Zeile:** `src/modules/abwesenheit/components/AbwesenheitenView.jsx:500`; `logic.js:83` (`mach` liefert kein `tage`).
- **Beleg:** `mitQuelle` ersetzt die Spalte „Tage“ durch „Quelle“. Wie viele Urlaubstage ein Eintrag hat, sieht man nicht.
- **Vorschlag:** Die Tage (Arbeitstage nach `urlaubstage`) als Zusatz in der Von/Bis-Zelle zeigen.
- **Aufwand:** XS.

### K3 · klein · AU nachreichen speichert die Datei vor der Prüfung
- **Datei:Zeile:** `src/modules/abwesenheit/components/AbwesenheitenView.jsx:355` (`saveFile`) vor `:361` (`auNachreichenFehler`).
- **Beleg:** Lehnt die Prüfung ab, etwa weil die AU schon da ist, bleibt eine verwaiste Datei im Speicher.
- **Vorschlag:** Erst prüfen, dann speichern.
- **Aufwand:** XS.

### K4 · klein · Übertragsverfall wird nur beim Öffnen des Schirms „Urlaub“ verbucht
- **Datei:Zeile:** `src/modules/verwaltung/repository.js:2510`.
- **Beleg:** Die Verfallsmarke und der Verlaufseintrag entstehen nur, wenn eine berechtigte Person den Schirm öffnet. Das Feld `uebertrag` bleibt stehen (siehe H1). Die Anzeige ist bis dahin über `uebertragGueltig` richtig.
- **Vorschlag:** Zusammen mit H1 und H4 lösen.
- **Aufwand:** mit H1.

### K5 · klein · Veraltete Kommentare zum Verfallstag
- **Datei:Zeile:** `src/legacy/App.jsx:21356`ff. (Kommentar „30.03“); `src/modules/verwaltung/logic.js:1329` (Kommentar „LE 30 MARS“).
- **Beleg:** Code und UI-Text sagen einheitlich „gilt bis 31.03.“ (`uebertragVerfaelltAm` → `-04-01`). Nur die Kommentare widersprechen noch. Der Text für den Nutzer ist richtig und deutsch.
- **Vorschlag:** Die Kommentare beim nächsten Durchgang angleichen.
- **Aufwand:** XS.

## Was gut läuft (geprüft, kein Befund)

- Verbuchen ist idempotent (`gebuchteAntraege`), zählt nur Werktage und keine Feiertage, schneidet am 31.12. ab und rechnet „Unbezahlt frei“ und Fortbildung nicht an (`repository.js:2190`ff., `logic.js:1045`).
- Ein Storno verlangt einen Grund, beachtet die Monatswache an beiden Rändern und gibt Tage nicht doppelt zurück (`repository.js:2725`ff.).
- Überlappende Anträge, Datumsformen und Doppelklicks werden vor dem Schreiben abgefangen (`abwesenheit/repository.js` `erfassen` und `entscheiden`).
- Krank mit AU gibt Urlaubstage zurück, ohne AU bleiben sie Urlaub. Verwaltung und Lohn werden benachrichtigt (`wirkung.js:103`).
- Gleichzeitiges Schreiben ist über die Versionsprüfung in `storage.js` und `seriellesRepository` geschützt.
- Gesundheitsdaten: Rollen ohne Gesundheitsrecht bekommen Krank als „Abwesend (ohne Grund)“ vom Server (W4), und die AU-Liste erscheint bei ihnen nicht.
- Texte für den Nutzer sind deutsch und gehen über `tt()`. Fehlermeldungen nennen die Ursache („Bitte eine Zahl eingeben — Dezimalpunkt statt Komma“, Überschneidung mit Zeitraum).

## Nicht geprüft oder nur geschätzt

- 390 px für Einsatzleiter und Verwaltung: das Skript kann keinen Burger-Menüeintrag anklicken, die Werte sind geschätzt.
- Offline: Das Schreiben über die KV-Warteschlange ist aus dem Code plausibel. Ob die Wirkung (Verbuchen, Glocke) offline nachgeholt wird, ist nicht nachgemessen.
- Prod-Daten: nicht angesehen, alle Zahlen stammen aus Staging-Testkonten und aus nachgerechneten Beispielen.
