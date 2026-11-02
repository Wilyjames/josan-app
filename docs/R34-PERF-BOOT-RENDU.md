# R3.4 · Perf (Boot, Glocken, U6, Dokumente) — End-RENDU

Branche `fix/r33-perf-boot`, Stand siehe Commit dieses Dokuments. Kein PR, kein Deploy.
Hotfix 3.3.1 (`fix/r331-rentab-glocke`) und Hotfix 3.3.2 (`fix/r332-spiegel-inkrementell`,
Migration `20261029160500`) sind eigene Branches und hier nur der Vollständigkeit halber genannt.

## 1. Was in 3.4 ist

| Commit | Inhalt | Test (rot ohne Korrektur) |
|---|---|---|
| `be44c2700` | P2: Öffnen läutet nicht — `glocke_unveraendert_lesen` (Trockenlauf) vor `glocke_senden` | r34-glocke-unveraendert-lesen-pglite, r34-glocke-ouverture-client |
| `0b5b205da`, `dec8743ea` | Wochenplan: Bedarfsprognose nach dem ersten Zeichnen, Abwesenheit/Schulung je Person×Tag einmal | r34-bedarf-nach-dem-zeichnen, r34-p5-wochenplan-puffer |
| `f58d7e678` | Cockpit: `firmenSeaue` ordnet je Namensschlüssel einmal | r34-firmenseaue-je-mitarbeiter |
| `393ddcc0c`, `03ff03872` | Stundenlöhne: Zeilen erst nahe dem Sichtbereich (`SichtbarZeilen`) | r34-loehne-sichtbar-zeilen |
| `85fbe35b4` | P5a: `kv_tabellen_lesen_versioniert` (Tabellen-Tür mit bekannten Versionen) | r34-lesetuer-versioniert-client, -pglite |
| `6f3319e0f`, `e170fc895` | Spiegel folgt der von `dokument_setzen` geschriebenen Zeile; MA-Dokumentwache linear (2000 Dokumente, MA-Schreibung < 1 s) | r34-dokument-setzen-spiegel-nach-wache-pglite, r34-ma-dokumente-linear-pglite |
| `41057471d` | „geöffnet“ einmal je Tab (`einmalJeTab`) — kein `dokument_setzen`-Sturm beim Öffnen | r34-geoeffnet-einmal-je-tab |
| `64a8f131b` | planFolger schreibt beim Laden nur nach echter Planänderung (Autor/Zeit der Änderung), Geburt mit deterministischer ID einmal je Tab, Checklisten-Zeitraum in Kalendertagen | r34-planfolger-nur-planaenderung (4 Fälle) |
| `b6f1f57a0` | U6: veralteter Chunk nach Deploy — `preventDefault` nur bei sofortigem Neuladen; leer geliefertes Modul = Chunk-Fehler statt `undefined.default` | r34-u6-chunk-nach-deploy |
| `c4273c799` | Glocken ohne Geste: „ohne Empfänger“ in allen Modi zurückgehalten; Fehlversuch-Pause (30 s, verdoppelt bis 15 min) für alle Sender; Inventar-Wache: 12 Effekt-Sender in 10 Dateien, nur `repository.js` ruft `glocke_senden` | r34-glocke-ouverture-client ⑥, r34-glocken-ohne-geste-inventar |
| `ee7761049` | Boot: Postfach-Badge serverseitig gezählt (`dokumente_offene_pflicht_zaehlen`, Migration `20261029160600`); LN-Menüquellen nur für Profile, die sie lesen (master, chefin, teamleiter, lnb, qm); `role_permissions` einmal beim Start; App-Chunk parallel zum Profil | r34-badge-ohne-katalog, r34-ln-menue-nur-wer-braucht, r34-rechte-einmal-beim-start, r34-boot-app-vorladen, r34-dokumente-offene-pflicht-zaehlen-pglite |
| `c32b044f5` | LN-Menüzähler auf Dokumentköpfen (`dokumente_koepfe_lesen`, Migration `20261029160610`: ohne `tabellen`, `felder` nur anr/lnNr/baustelle); Migrationen auf 160600/160610 verschoben (160500–160599 = Hotfix 3.3.2) | r34-ln-menue-koepfe (Äquivalenz), r34-dokumente-koepfe-* |
| `af9fd08f6` | planFolger beim Laden pro Gerät übersprungen, wenn Regel, Plan+Stammdaten und Katalog-Version (`sKopf`) seit dem letzten sauberen Lauf ohne Schreiben unverändert sind | r34-planfolger-geraet-ueberspringt (5 Fälle) |
| `e64f79af9` | Mitarbeiter liest nur seine Dokumentketten: `dokumente_wahlkoepfe_lesen` (8 Felder je Fiche) + `dokumente_ketten_lesen(p_wurzeln)`, Migration `20261029160620`, SECURITY INVOKER, RLS unverändert; Auswahl als Obermenge dessen, was Mappe, „zur Unterschrift“ und `MaDokument` zeigen; per Link geöffnete Fiche wird mitgelesen | r34-ma-katalog (Äquivalenz je Person×Tag), r34-ma-katalog-lesen-pglite |

## 2. Boot vorher/nachher je Profil

Boot-Bank (lokale Kopie von `scripts/r33/boot-bank/bank.mjs` mit **15-s-Ruhefenster** und zweitem Start
auf demselben Gerät; nicht eingecheckt). Gebaute App, PGlite mit allen Migrationen, RTT 250 ms, 2 MB/s,
6 Verbindungen, Welt 8,3 MB `app_state` (`state:dokumente` 8,2 MB). **vorher** = `e170fc895`,
**nachher** = `af9fd08f6`; ¹ = mit `e64f79af9` (MA-Ketten) nachgemessen; ² = mit der Köpfe/planFolger-Korrektur (Abschnitt 5) nachgemessen.
Je Zelle: **Menü s / Ruhe s / MB bis Ruhe**. 0 Schreibungen ohne Geste bei allen Dispo-Profilen (vorher wie nachher).

| Profil | vorher 1. Start | nachher 1. Start | vorher 2. Start | nachher 2. Start |
|---|---|---|---|---|
| master ² | 2.6 / 8.0 / 8.4 | 2.6 / 10.0 / 8.4 | 2.4 / 7.8 / 8.5 | 2.4 / 9.2 / 8.2 |
| chefin | 2.6 / 8.0 / 8.4 | 2.7 / 11.3 / 16.2 | 2.3 / 7.7 / 8.5 | 2.5 / 8.5 / 8.2 |
| teamleiter | 2.5 / 7.9 / 8.4 | 3.0 / 11.1 / 16.2 | 2.2 / 7.6 / 8.5 | 2.4 / 8.6 / 8.2 |
| einsatzleiter | 2.6 / 8.0 / 8.4 | 2.8 / 10.3 / 8.4 | 2.3 / 7.7 / 8.5 | 2.4 / 4.7 / 0.4 |
| statistiker | 2.6 / 8.0 / 8.4 | 2.9 / 5.3 / 0.4 | 2.4 / 7.7 / 8.5 | 2.4 / 4.6 / 0.4 |
| kraftstoff | 2.6 / 7.9 / 8.4 | 2.9 / 10.2 / 8.4 | 2.2 / 7.6 / 8.5 | 2.4 / 4.5 / 0.4 |
| fuhrpark | 2.5 / 7.9 / 8.4 | 2.9 / 10.2 / 8.4 | 2.2 / 7.6 / 8.5 | 2.6 / 4.9 / 0.4 |
| verwaltung | 2.6 / 8.0 / 8.4 | 2.7 / 10.0 / 8.4 | 2.2 / 7.6 / 8.5 | 2.4 / 4.5 / 0.4 |
| lohn | 2.4 / 7.8 / 8.4 | 2.7 / 10.0 / 8.4 | 2.3 / 7.7 / 8.5 | 2.4 / 4.6 / 0.4 |
| material | 2.6 / 8.0 / 8.4 | 2.9 / 5.3 / 0.4 | 2.6 / 8.0 / 8.5 | 2.3 / 4.4 / 0.4 |
| lnb ² | 2.9 / 8.6 / 8.4 | 2.8 / 10.1 / 8.4 | 2.4 / 7.8 / 8.5 | 2.4 / 9.0 / 8.2 |
| projektmanager | 2.6 / 8.0 / 8.4 | 3.0 / 5.1 / 0.4 | 2.3 / 7.6 / 8.5 | 2.4 / 4.5 / 0.4 |
| unterkunft | 2.6 / 8.0 / 8.4 | 2.6 / 4.9 / 0.4 | 2.5 / 7.9 / 8.5 | 2.2 / 4.4 / 0.4 |
| fahrgemeinschaft | 2.8 / 8.2 / 8.4 | 2.6 / 4.7 / 0.4 | 2.6 / 7.9 / 8.5 | 2.4 / 4.5 / 0.4 |
| qm ² | 2.7 / 8.1 / 8.4 | 2.8 / 9.6 / 8.4 | 2.5 / 7.9 / 8.5 | 2.4 / 9.1 / 8.4 |
| mitarbeiter ¹ | 2.6 / 14.2 / 8.3 | 2.4 / 14.1 / 0.4 | 2.5 / 7.1 / 8.4 | 2.4 / 3.8 / 0.4 |

**Lesart**

- **Menü ≤ 3 s**: erreicht bei allen 16 Profilen (2,2–3,0 s), vorher wie nachher. Ein frischer Login auf Staging
  dauert 12,5–13,6 s (Écran-Test 6), und die Bank bildet das nicht nach. Den Login-Wasserfall auf Staging liefere ich nach.
- **Boot (Ruhe) ≤ 5 s**:
  - statistiker, material, projektmanager, unterkunft und fahrgemeinschaft schaffen es schon beim ersten Start
    (4,7–5,3 s, 0,4 MB statt 8,4 MB).
  - einsatzleiter, kraftstoff, fuhrpark, verwaltung und lohn schaffen es ab dem zweiten Start auf dem Gerät
    (4,5–4,9 s, 0,4 MB). Beim ersten Start läuft der planFolger einmal über den ganzen Katalog (8,4 MB, Ruhe ≈ 10 s,
    später als vorher, weil der Katalog nicht mehr vom Menü vorgeladen wird).
  - mitarbeiter: 8,3 MB → 0,4 MB; der zweite Start kommt in 3,8 s zur Ruhe (vorher 7,1 s). Beim ersten Start
    hält die Ruhe noch bis 14 s an, wegen der späten Schreibungen ohne Geste (sentinelle, eventlog), die
    ohne-Geste auf seiner Branche behebt.
- **LN-Profile (master, chefin, teamleiter, lnb, qm): Boot-Ziel 5 s NICHT erreicht; der 1. Start lädt nicht mehr als vorher.**
  - Nach der Korrektur (Abschnitt 5) leiten sich die Menü-Köpfe beim 1. Start aus dem Katalog ab, den der planFolger
    ohnehin liest: **8,4 MB wie vorher** (zuvor 16,2 MB, gemessen: master, lnb, qm). chefin und teamleiter sind nicht
    nachgemessen; sie laufen über denselben Weg.
  - Ab dem 2. Start kommen die Köpfe per RPC. In der Bank sparen sie nichts (8,2 MB), weil die synthetischen
    Dokumente keine `tabellen` haben; die Ruhe kommt ≈ 0,7 s später (die Köpfe warten auf die planFolger-Entscheidung).
  - Auf Staging sind die Köpfe 4,52 statt 10,70 M Zeichen (−58 %, Messung des Deploy-Agenten). Für Prod erwartet:
    1. Start 4,4 MB wie vorher, ab dem 2. Start ≈ 1,9 MB statt 4,4 MB.
  - qm: Sein planFolger-Lauf wird nie gemerkt (vermutlich Refus ohne Schreibrecht) und läuft bei jedem Start; damit
    bleibt qm bei Katalog-Größe, so viel wie vorher.

## 3. Was in 3.5 geht (nicht fertig)

| Punkt | Stand | Nächster Schritt |
|---|---|---|
| MA: Server-RLS von `state:dokumente` auf eigene Ketten einengen | Client liest nur eigene Ketten (`e64f79af9`); RLS bewusst unverändert (Koordination) | D/3.5 (A4/A8) |
| LN-Profile: erster Start liest Köpfe + Katalog (Bank 16 MB); Budget Dispo ≤ 3 MB | Badge und LN-Menü lesen nicht mehr den Katalog; planFolger nur noch beim ersten Start je Gerät/Planstand | planFolger auf Köpfe + gezielte Volllesung der betroffenen Akten; danach Lesepfad auf `ausgangsdokumente` (Spiegel) |
| planFolger ohne Plan-Schreibrecht (qm): läuft bei jedem Start und liest den Katalog | gemessen (Bank), nicht behoben | planFolger nur mit Schreibrecht starten, sonst weder Lauf noch Katalog-Lesung; zusammen mit „planFolger/LN auf Köpfe“ |
| `eventlog_archiv_tag_*` nie beim Boot | nicht in der Bank-Welt (kein Archiv-Seed) → nicht gemessen | Welt um 3 Tage Archiv à 5 MB erweitern, Lesestelle auf Abruf (Verlauf, je Tag) |
| Dokumente nur über `dokument_setzen` (kein PATCH des ganzen `state:dokumente`) | Hotfix 3.3.2 macht den Spiegel inkrementell (550 Dokumente/4,5 MB: 161 → 72 ms) | verbleibende PATCH-Wege inventarisieren und umstellen |
| lnb öffnet LNW-Vorbereitung → 10 Schreibungen (Staging 3.3.1) | nicht untersucht | Fall in die Bank (`--rundgang`, Ansicht LNW-Vorbereitung), Ziel 0 Nicht-GET |
| Köpfe auf Staging-Größen | Bank-Welt hat synthetische Dokumente ohne `tabellen` → Köpfe sparen dort nichts | Größenabfrage über Deploy (bestellt) |
| Glocken-Zahlen Staging 3.3.1 (7–9× beim Start) | Korrektur `c4273c799` in 3.4; Staging-Bestätigung steht aus | Écran-Test nach Deploy von 3.4 |

## 4. Hotfix 3.3.2 — Test robust (Auftrag Koordination 01:23Z)

`fix/r332-spiegel-inkrementell` @ `e09015bb1`: Die „0 geändert“-Zeit kommt jetzt aus **einer** Messreihe
(Aufwärmlauf + 7 abwechselnde Paare mit/ohne Spiegel); vorher stammten mit/ohne aus zwei getrennten Reihen.
Die Grenze bleibt **< 20 ms**. Ergebnis: allein 4–5 ms; mit 3 parallelen Läufen plus laufender Bank 0–8 ms.
Offen gemeldet: Bei dieser künstlichen Dreifachlast lag in einem Lauf „1 geändert“ bei 109 ms (Grenze 100 ms).
Das war in der Suite nicht rot, und ich habe die Grenze nicht verändert.

## 5. Korrektur Köpfe/planFolger (Auftrag Koordination 01:29Z)

`planFolgerEntscheid.js`: `planFolgenAufGeraet` meldet einmal je Sitzung, ob er läuft (er liest dann den Katalog)
oder springt. Die **erste** Köpfe-Lesung der Sitzung wartet auf diese Meldung (höchstens 6 s). Läuft der planFolger,
werden die Köpfe aus dem Katalog abgeleitet; dieselbe Lesung teilt sich der planFolger über den Lesepuffer. Sonst
(Sprung, keine Meldung, spätere Lesungen) kommen sie per RPC.
Test r34-koepfe-teilen-mit-planfolger (5 Fälle; ①③④ rot ohne die Korrektur).


## 6. Login: role_permissions in parallelen Seiten (Auftrag Koordination, Staging-Login)

„role_permissions doppelt geladen“ ist keine doppelte Lesung, sondern die Seitenteilung: die Tabelle hat > 1000 Zeilen,
PostgREST liefert höchstens 1000 je Anfrage, also 2 Anfragen — bisher **nacheinander** (Seite 2 wartete auf Seite 1,
auf Staging ≈ 2 × RTT vor dem Menü). Jetzt gehen die Seiten **paarweise parallel** (`rechteLaden`, src/lib/rechte.js);
gleiches Ergebnis, gleiche Reihenfolge, Fehler einer Seite bricht ab wie vorher. Nur Client, keine Migration.
Tests: r34-rechte-seiten-parallel (3 Fälle; ①② rot ohne die Korrektur), r34-rechte-einmal-beim-start (Zählung je Ladung
statt je Seite, datiert). Kette, Build grün.

Der Rest des Login-Auftrags (Datenlesungen vor den Chunks, Menü wartet nicht auf große app_state-Schlüssel,
Chunk-Gruppen, direkte app_state-GETs in kv_tabellen_lesen) geht über fix/r35-perf in 3.5.
