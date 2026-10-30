# 22 · Datencenter: Business-Audit 30.10.2026

- **Bereich:** Datencenter (`DatencenterView`, `src/modules/datencenter/`, `src/lib/demo/datencenter.demodata.js`, `src/lib/demo/datencenterVorschlaege.demodata.js`)
- **Betroffene Rollen:** alle 15 Büro-Profile (`DISPO_ALLOW`, `src/lib/roles.js:222 ff.`). Startbildschirm ist es nur für `master` (`roles.js:618`). Die Feld-App (Mitarbeiter) hat keinen Zugang.
- **Basis:** `ad11ace5f` (Prod, `ext/train-r363`)
- **Methode:** Code gelesen (`git show`/`grep` auf `ad11ace5f`). Rollenmatrix per `node` aus `roles.js`/`logic.js` ausgewertet (eingravierte Liste, ohne `role_permissions` aus Prod). 3 Vitest-Dateien des Moduls laufen gelassen (51/51 grün). Kein Browserlauf, kein Prod- oder Staging-Zugriff.
- **nur lesend**

## Urteil

**Mit Einschränkungen.** Liste, Suche, Filter, Vorschau, Einzel-Download, Stand setzen, Prüfen und Papierkorb funktionieren in Prod für alle Rollen mit echten Daten. Es gibt aber vier Einschränkungen:
- Jedes Öffnen lädt alle 16 Quell-Blobs, auch den mehrere MB großen `state:dokumente`, und das für jede Rolle.
- Der Hauptreiter hat keinen Fehlerzustand. Eine unlesbare Quelle sieht dort aus wie „keine Dokumente“.
- Es gibt keinen Listen- oder Sammelexport.
- Das Nachweis-Paket gibt es hier nur als JSON.

## Rollen und Sicht (aus Code, eingravierte Matrix)

| Rolle | Schreibknöpfe (`darfSchreiben("dateien")`) | Kategorien „Mein Bereich“ / „Ganzes Haus“ |
|---|---|---|
| master, chefin | ja | 16 / 16 |
| teamleiter | ja | 15 / 15 (ohne Lohn) |
| einsatzleiter, kraftstoff, fuhrpark, lnb | ja | 2–3 / 13 |
| verwaltung | ja | 2 / 15 |
| lohn | ja | 1 / 14 |
| unterkunft, fahrgemeinschaft, statistiker, material, projektmanager, qm | nein (nur lesen) | 13 / 13 |

Diese Werte stammen aus der eingravierten Liste. In Prod entscheidet `role_permissions` über `schreibRechteAktuell()`. Das ist hier nicht geprüft.

## Echte Daten und Demodaten

- **Echt (Prod):**
  - Die Dokumentliste, die KPI-Kacheln (Neu / In Bearbeitung / Bearbeitet / Archiviert), die Kategorie-Chips und der Papierkorb. Sie werden aus 16 KV-Quellen aggregiert (`repository.js:155-230`), dazu der Stand aus `state:dateien_status`.
  - Die Reiter „Dossiers“ und „Zu klären“. Ihre Zeiger kommen zum größten Teil direkt aus den Quellen (`lib/dokument/leser.js:294 ff.`), der Rest aus dem Register.
  - Das Lösch-Protokoll aus `state:baustelle_delete_audit`.
- **Nur Demo:**
  - Der Vollbestand des Dokumentregisters (`state:dokumentregister` + `_zeiger`) wird nur durch `datencenter.demodata.js:58` (`registerSaen`) gesät.
  - Die Vorschläge kommen nur aus `datencenterVorschlaege.demodata.js:28`.
  - In Prod schreibt die Register-Nachführung nur die Domäne **Tankbelege** fort (`domaenen.js:41`, als einzige `nachfuehren: true`). Sie läuft dort mit `weeks: []` und `von: null` (`src/main.jsx:164`).
  - Folge: In Prod ist das Register dünner als in der Demo. Automatische Vorschläge kennen keine Kästen. Manuell geht es über „✦ Vorschläge suchen“ (`DatencenterSituationen.jsx:76`, mit echten Wochen).

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/modules/datencenter/hooks.js:141` / `repository.js:155-230` / `src/data/queryClient.js:13` | Jedes Öffnen lädt 16 Quellen ohne `nur`, für jede Rolle und mit vollem `state:dokumente` (laut Code-Kommentar „plusieurs Mo“, `hooks.js` W2-P13-Kommentar). Nach 30 s `staleTime` geschieht das beim nächsten Öffnen erneut. Nur 4 der Schlüssel haben einen Versionsabgleich (`storage.js:424`). | Quellen je Rolle bzw. „Mein Bereich“ mit `nur` laden (`quellenFuerKategorie` existiert). `state:dokumente` nur als Köpfe laden. `staleTime` für `QUELLEN_QK` erhöhen, denn der Echtzeit-Abgleich hält die Daten ohnehin frisch. | M, 6 h |
| 2 | hoch | `components/DatencenterView.jsx:607-620` | Der Standardreiter „Dokumente“ zeigt `_stand.fehlendeQuellen` nirgends; nur „Dossiers“ und „Zu klären“ nennen sie. Fallen Quellen aus (offline ohne Spiegel, verweigerte Lesung), steht dort „Noch keine Dokumente vorhanden.“. | Den Hinweis „Nicht gelesene Quellen: …“ (in Klartext) auch über der Liste zeigen. Bei vollständigem Ausfall einen eigenen Fehlerzustand mit „Erneut laden“ anbieten. | S, 2 h |
| 3 | mittel | `hooks.js:147` / `DatencenterView.jsx:654-660` | Schlägt das Lesen von `state:dateien_status` fehl, zeigen alle Zeilen „Neu“ und die KPI-Kacheln zählen falsch. Es gibt keinen Hinweis (`statusQ.isError` wird nicht ausgewertet). | `statusQ.isError` als Hinweis zeigen und die Stand-Spalte als „nicht gelesen“ kennzeichnen. | S, 1 h |
| 4 | mittel | `logic.js:927-931` / `repository.js:171-229` | Der Vertraulichkeitsschleier (AU, MA-Dokumente, Lohn) wirkt nur im Client. Jede Rolle lädt `state:lohn`, `state:lohnexporte`, `state:antraege`, `state:verwaltung` + `state:personalakte` herunter. Für `state:lohn`/`state:lohnexporte` habe ich in den Migrationen keine Zeile in der Lesematrix gefunden. Das kostet Egress ohne Nutzen und verletzt die Datenminimierung. | Vertrauliche Quellen nur für Rollen mit `sichtbareKategorien` laden (`nur`). Serverseitig die Lesematrix prüfen (siehe „Unsicher“). | M, 4 h |
| 5 | mittel | `components/DatencenterNachweisPaket.jsx:53` / `lib/dokument/geraet.js:260` | Das Nachweis-Paket im Datencenter liefert nur das JSON-Manifest. Das lesbare PDF (`nachweisPaketPdfHerunterladen`) gibt es nur in der Akte (`AkteAnsicht.jsx:498`). Jeder Klick liest außerdem alle 16 Quellen neu (`nachweisPaketVorbereiten.js:69`). | Den PDF-Download auch hier anbieten. Die bereits geladenen `quellen` aus dem Hook übergeben. | S, 2 h |
| 6 | mittel | `components/DatencenterView.jsx:180, 837` | Es gibt keinen Export der gefilterten Liste (CSV/PDF) und keinen Sammel-Download (ZIP). Herunterladen geht nur einzeln aus der Vorschau-Modal. | Einen CSV-Export der sichtbaren Zeilen (`dz.sichtbar`) einbauen. Optional einen ZIP-Download für die gewählte Kategorie. | M, 4 h |
| 7 | mittel | `src/main.jsx:164` / `domaenen.js:41` | Die Register-Nachführung läuft in Prod nur für Tankbelege und mit `weeks: []` und `von: null`. Automatische Vorschläge können deshalb keine Kästen zuordnen und tragen keinen Akteur. Jede Schreibung von `state:fuelreq` löst in jedem Client 5 KV-Lesungen aus, bei neuen Belegen zusätzlich alle 16 Quellen (`registerNachfuehrung.js:72-83`). | `weeksLesen` an die geladenen Wochen binden und `von` an die Sitzungsperson. Die Nachführung nur in Rollen mit Schreibrecht `dateien` starten. | S, 2 h |
| 8 | mittel | `components/DatencenterView.jsx:641` | Die Tabelle rendert alle Zeilen, ohne Paginierung und ohne Virtualisierung. Bei 390 px stand das erste Dokument zuletzt bei 805 px (frühere lokale Messung, Demo, `docs/AUTOPILOT/REDESIGN-311/datencenter/MESURES.md`). | Seitenweise laden (z. B. 50 Zeilen + „Mehr“). Die Filterleisten am Telefon einklappen. | M, 3 h |
| 9 | klein | `components/DatencenterSituationen.jsx:95` / `DatencenterDossiers.jsx:47` | Die UI zeigt rohe Schlüsselnamen („state:lohn, state:qualis“) statt Fachwörtern. | Schlüssel auf deutsche Quellnamen abbilden. | S, 1 h |
| 10 | klein | `components/DatencenterView.jsx:578-620` | Eine aktive Kategorie bleibt nach dem Wechsel auf „Mein Bereich“ gesetzt, ihr Chip verschwindet aber, und der Leerzustand sagt „Kein Dokument passt zur Suche.“ bei leerer Suche. Kategorie, Suche, Bereich und „Nur unerledigte“ werden nicht gespeichert. | Die Kategorie beim Bereichswechsel zurücksetzen oder den Chip mit (0) zeigen. Eigene Leermeldung „Kein Dokument in dieser Kategorie.“ | S, 1 h |
| 11 | klein | `logic.js:854-861` | Die einfache Suche durchsucht nur Name, Zuordnung, Von und Kategorie. Filter für Zeitraum, Baustelle, Person oder Stand fehlen (außer „Nur unerledigte“). Die Volltext-Suche ist optional und liest Text nur auf dem Gerät. | Datumsbereich und Stand-Filter einbauen. | M, 3 h |
| 12 | klein | `hooks.js:263` / `src/legacy/App.jsx:3458` | `datencenterBadge` wird berechnet, aber nirgends angezeigt. Das Menü zeigt keine offenen Dokumente an. | Den Badge im Menü anzeigen oder den Code entfernen. Ein Badge im Menü bräuchte aber eine günstige Quelle (siehe Nr. 1). | S, 1 h |
| 13 | klein | `components/DatencenterView.jsx:164, 178, 298` | `e.message` wird roh an den Toast weitergereicht. Browser- oder Netzwerkfehler können so auf Englisch erscheinen („Failed to fetch“). | Feste deutsche Texte verwenden und den Fehler nur loggen. | S, 0,5 h |
| 14 | klein | `components/DatencenterView.jsx:97` | Das Lösch-Protokoll (`state:baustelle_delete_audit`) wird bei jedem Öffnen ohne Cache gelesen. Ein Lesefehler wird nicht gemeldet. | Über `useQuery` laden. | S, 0,5 h |

**Zählung:** blockierend 0 · hoch 2 · mittel 6 · klein 6

## Fehlende Bildschirme und Funktionen (vollständig für diesen Bereich)

1. Listen-Export (CSV/PDF) der gefilterten Dokumente (Nr. 6)
2. Sammel-Download / ZIP einer Auswahl oder Kategorie (Nr. 6)
3. Nachweis-Paket als PDF im Datencenter, heute nur JSON (Nr. 5)
4. Fehlerzustand und „Erneut laden“ im Hauptreiter „Dokumente“ (Nr. 2)
5. Filter für Zeitraum, Baustelle und Stand (Nr. 11)
6. Mehrfachauswahl / Sammelaktion für Stand setzen oder Archivieren: nur einzeln je Zeile möglich
7. Menü-Badge für offene Dokumente: berechnet, nicht angezeigt (Nr. 12)
8. Register-Saat / Nachführung für die Domänen außer Tankbelege: in Prod ohne UI, nur Demo-Saat oder `?saat=1` (Nr. 7)

Bestehende Wege, geprüft und vorhanden:
- Vorschau (Ansehen) mit Herunterladen.
- Details-Fiche.
- Dokument-Ansicht, nur für Ausgangsdokumente.
- Prüfen mit Notiz und Anforderung.
- Bearbeiten (Name/Kategorie).
- Papierkorb mit Wiederherstellen.
- Stand entfernen.
- Deep-Link `/datencenter/dc-dok-…`: wartet 6 s, dann kommt die Meldung „nicht mehr vorhanden“.
- Leserollen sehen keine Schreibknöpfe (R3.3).
- Sortierwahl wirkt auch ohne Schreibrecht, wird dann aber nicht gespeichert.

## Funktionieren die Filter?

Ja, nach Code und Tests (`logic.test.js`, `r33-sortieren-ohne-schreibrecht.test.js`, `w2-p02-p13-nur-die-noetigen-quellen.test.js`: 51/51 grün, lokal gemessen). Diese Filter wirken wie erwartet:
- „Mein Bereich“ / „Ganzes Haus“: der Schleier hält auf beiden Seiten.
- „Nur unerledigte“, Kategorie-Chips mit Zählern, Textsuche, Volltext-Suche und Sortierung (Datum/Name/Kategorie/Zuordnung, auf/ab).

Einschränkungen: siehe Nr. 10 und Nr. 11.

## Funktionieren Exporte und Downloads?

- **Einzel-Download:** ja. `getFile` → `downloadDataUrl`. „Datei nicht gefunden.“ und „Zu diesem Eintrag ist keine Datei hinterlegt.“ werden gemeldet.
- **Nachweis-Paket:** ja, aber nur als JSON.
  - Es ist gesperrt, bis Kasten und Zeitraum gewählt sind.
  - Fehler werden angezeigt.
  - Der Kasten lässt sich nur aus den geladenen Wochen wählen (`data.weeks`).
- **Listen- oder Sammelexport:** fehlt.

## Egress beim Öffnen (aus Code, keine Prod-Messung)

Kaltes Öffnen liest **22 KV-Schlüssel** aus `app_state`. In Prod kann ein `read_from["kvs:…"]` einzelne davon auf Lesetabellen umlenken. Die Prod-Werte sind hier nicht geprüft.

- **Einstellungen:** `state:datencenter`
- **16 Quellen:**
  - `state:ln`, `state:fuelreq`*, `state:fuhrpark`*, `state:verwaltung`* + `state:personalakte`
  - `state:antraege`, `state:qualis`, `state:lohn`, `state:baustellenfotos`, `state:rechnungzuordnung`
  - `app:stammdaten`, `state:anschlaege`, `state:koordination`*, `state:lohnexporte`
  - `state:dateien_archiv`, `state:dokumentationen`, `state:dokumente`
- **Stand:** `state:dateien_status`
- **Register:** `state:dokumentregister`, `state:dokumentregister_zeiger`
- **Lösch-Protokoll:** `state:baustelle_delete_audit`
- **Wochenplan:** `data.weeks` ist schon von der App geladen.

\* = Versionsabgleich: Beim warmen Öffnen genügt eine Kopfabfrage (`storage.js:424`).

Beim warmen Öffnen innerhalb von 30 s kommt alles aus dem Cache. Nach 30 s werden alle Schlüssel ohne Versionsabgleich voll neu gelesen. Eine Schreibung auf eine Quelle liest seit W2-P13 nur diese eine Quelle nach (`hooks.js:76-100`).

Klicks mit vollem Neulesen aller 16 Quellen: „Nachweis-Paket vorbereiten“ und „✦ Vorschläge suchen“.

Die Byte-Größen sind nicht gemessen.

## Messungen

- Vitest, 3 Dateien des Moduls: 51/51 grün. Lokal gemessen, kein Prod-Wert.
- Layout: aus der früheren Messung (`docs/AUTOPILOT/REDESIGN-311/datencenter/MESURES.md`, 01.10.2026, Demo). Bei 375 px stand das erste Dokument bei 805 px, am Desktop bei 401 px. Lokal gemessen, kein Prod-Wert. Kein eigener Browserlauf in diesem Audit.

## Nicht geprüft / unsicher

- Prod-Werte von `app_config.read_from["kvs:*"]` und der tatsächliche Schalter `scharf` der `app_state_lesematrix`: Damit ist offen, welche Quellen eine Rolle in Prod wirklich bekommt. Eine verweigerte Lesung liefert laut Migration **null Zeilen und keinen Fehler**. Sie erschiene also nicht einmal in `fehlendeQuellen`, sondern als leere Quelle.
- Ob `state:lohn`/`state:lohnexporte` serverseitig projiziert werden: Ich habe keine Zeile in der Lesematrix gefunden. Die Lohn-Dateien (`file:`) sind laut `20261027040400` geschützt.
- `role_permissions` in Prod: Die Spalte „Schreibknöpfe“ oben beruht auf der eingravierten Liste.
- Byte-Größen der Blobs, insbesondere `state:dokumente`, und Bootzeiten je Rolle (kalt/warm, 390 px/Desktop): Kein Browserlauf, um den gemeinsamen Lock zu schonen.
- Ob die Feld-App `state:fuelreq` schreibt und damit die Register-Nachführung auf Mobilgeräten auslöst (Nr. 7).
- Offline-Verhalten: Laut Code liefert `sGet` den letzten Spiegelstand. Ohne Spiegel siehe Nr. 2. Nicht im Browser geprüft.
