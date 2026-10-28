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

(Messung läuft — folgt im nächsten Commit.)

## 3. Was in 3.5 geht (nicht fertig)

| Punkt | Stand | Nächster Schritt |
|---|---|---|
| MA: Server-RLS von `state:dokumente` auf eigene Ketten einengen | Client liest nur eigene Ketten (`e64f79af9`); RLS bewusst unverändert (Koordination) | D/3.5 (A4/A8) |
| `state:dokumente` für die Disposition beim Boot partiell (Budget Dispo ≤ 3 MB) | Badge und LN-Menü lesen nicht mehr den Katalog; planFolger nur noch beim ersten Start je Gerät/Planstand | planFolger auf Köpfe + gezielte Volllesung der betroffenen Akten; danach Lesepfad auf `ausgangsdokumente` (Spiegel) |
| `eventlog_archiv_tag_*` nie beim Boot | nicht in der Bank-Welt (kein Archiv-Seed) → nicht gemessen | Welt um 3 Tage Archiv à 5 MB erweitern, Lesestelle auf Abruf (Verlauf, je Tag) |
| Dokumente nur über `dokument_setzen` (kein PATCH des ganzen `state:dokumente`) | Hotfix 3.3.2 macht den Spiegel inkrementell (550 Dokumente/4,5 MB: 161 → 72 ms) | verbleibende PATCH-Wege inventarisieren und umstellen |
| lnb öffnet LNW-Vorbereitung → 10 Schreibungen (Staging 3.3.1) | nicht untersucht | Fall in die Bank (`--rundgang`, Ansicht LNW-Vorbereitung), Ziel 0 Nicht-GET |
| Köpfe auf Staging-Größen | Bank-Welt hat synthetische Dokumente ohne `tabellen` → Köpfe sparen dort nichts | Größenabfrage über Deploy (bestellt) |
| Glocken-Zahlen Staging 3.3.1 (7–9× beim Start) | Korrektur `c4273c799` in 3.4; Staging-Bestätigung steht aus | Écran-Test nach Deploy von 3.4 |

