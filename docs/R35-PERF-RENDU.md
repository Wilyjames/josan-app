# R3.5 · Perf — RENDU

Branche `fix/r35-perf` (von `origin/integration/r34` @ `ef828f07d`). Kein PR, kein Deploy.

## (1) planFolger nur mit Plan-Schreibrecht · planFolger und LN-Menü auf Köpfen

| Commit | Inhalt | Test (rot ohne Korrektur) |
|---|---|---|
| `bd0aa6167` + Korrektur `698f84af8` | planFolger läuft nur, wenn das Profil `plan.write` hat (Tabelle `role_permissions`); ohne Recht weder Lauf noch Katalog-Lesung, und die Menü-Köpfe erfahren „springt“. Rechte noch nicht gelesen oder Profil unbekannt: wie bisher. **Korrektur:** `bd0aa6167` fragte `hatRecht` ohne Profil, das Profil-Standardwert von `rechte.js` wird von der App nie gesetzt (alle Profile hätten nicht mehr abgeleitet); das Profil kommt jetzt aus `wer` (`drole|konto`, App.jsx) | r35-planfolger-ohne-planrecht (①, ⑥) |
| `698f84af8` | planFolger vergleicht auf den **Köpfen** (`koepfeAbgleich`): `nachfuehrenLetzte` und `letzterStand` lesen nur Kopffelder; die Abkürzung „Inhalt gleich“ (`pruefe`, liest `felder`/`tabellen`) ist abgeschaltet, die R3.4-Regel entscheidet (Plan nicht geändert → nichts geschrieben; geändert → die Tür `nachfuehren` mit Relecture/CAS wie bisher). Die erste Köpfe-Lesung des Menüs teilt die Lesung des planFolgers (eine RPC statt Köpfe + Katalog) | r35-planfolger-auf-koepfen (die 4 Fälle von r34-planfolger-nur-planaenderung auf Köpfen: gleiche Schreibungen, Autoren, Zeiten, IDs), r34-koepfe-teilen-mit-planfolger ① (eine RPC) |

Ohne `plan.write` (Tabelle 20260912140000): statistiker, verwaltung, lohn, projektmanager, unterkunft, fahrgemeinschaft, qm (und mitarbeiter).

### Bank (15-s-Ruhefenster, 1. und 2. Start; Menü s / Ruhe s / MB bis Ruhe; vorher = `e170fc895`)

| Profil | vorher 1. Start | nachher 1. Start | vorher 2. Start | nachher 2. Start |
|---|---|---|---|---|
| master | 2.6 / 8.0 / 8.4 | 2.7 / 10.3 / 8.2 | 2.4 / 7.8 / 8.5 | 2.3 / 9.0 / 8.2 |
| chefin | 2.6 / 8.0 / 8.4 | – | 2.3 / 7.7 / 8.5 | – |
| teamleiter | 2.5 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| einsatzleiter | 2.6 / 8.0 / 8.4 | 2.7 / 10.0 / 8.2 | 2.3 / 7.7 / 8.5 | 2.3 / 4.5 / 0.4 |
| statistiker | 2.6 / 8.0 / 8.4 | – | 2.4 / 7.7 / 8.5 | – |
| kraftstoff | 2.6 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| fuhrpark | 2.5 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| verwaltung | 2.6 / 8.0 / 8.4 | 2.6 / 4.9 / 0.4 | 2.2 / 7.6 / 8.5 | 2.2 / 4.5 / 0.4 |
| lohn | 2.4 / 7.8 / 8.4 | – | 2.3 / 7.7 / 8.5 | – |
| material | 2.6 / 8.0 / 8.4 | – | 2.6 / 8.0 / 8.5 | – |
| lnb | 2.9 / 8.6 / 8.4 | 2.7 / 10.0 / 8.2 | 2.4 / 7.8 / 8.5 | 2.3 / 9.0 / 8.2 |
| projektmanager | 2.6 / 8.0 / 8.4 | – | 2.3 / 7.6 / 8.5 | – |
| unterkunft | 2.6 / 8.0 / 8.4 | – | 2.5 / 7.9 / 8.5 | – |
| fahrgemeinschaft | 2.8 / 8.2 / 8.4 | – | 2.6 / 7.9 / 8.5 | – |
| qm | 2.7 / 8.1 / 8.4 | 2.7 / 9.1 / 8.2 | 2.5 / 7.9 / 8.5 | 2.4 / 8.8 / 8.2 |
| mitarbeiter | 2.6 / 14.2 / 8.3 | – | 2.5 / 7.1 / 8.4 | – |

- Kein Profil liest beim Start mehr den ganzen Katalog (`state:dokumente` 8,2 MB): beim 1. Start eine geteilte Köpfe-Lesung (planFolger + Menü), ohne planFolger nur die Köpfe des Menüs (LN-Profile) oder nichts.
- Die Bank-Welt hat synthetische Dokumente **ohne `tabellen`**: dort sind Köpfe ≈ Katalog (8,0 statt 8,2 MB), der Gewinn zeigt sich erst in einer Welt in Prod-Größe — das ist Punkt (2). Staging (Deploy): Köpfe 4,52 statt 10,70 M Zeichen (−58 %) → Prod erwartet ≈ 1,9 statt 4,4 MB für master, chefin, teamleiter, lnb, qm, einsatzleiter, kraftstoff, fuhrpark, material beim 1. Start, und 0,4 MB ab dem 2. Start für alle ohne LN-Menü.
- verwaltung (und die übrigen ohne `plan.write`): 0,4 MB, Ruhe 4,9 s schon beim 1. Start.
- 0 Schreibungen ohne Geste bei allen gemessenen Profilen.

## (2) Bank-Welt in Prod-Größe · Archiv des Journals nur auf Abruf

Welt (lokale Bank-Kopie `--prodwelt`, nicht eingecheckt): `state:dokumente` auf **222 Dokumente / 4,41 MB** gekürzt,
davon ≈ 58 % `tabellen` (Anteil wie Staging), plus **3 Tage `state:eventlog_archiv_tag_*` à 5 MB**. RTT 250 ms,
2 MB/s, 15-s-Ruhefenster, 1. und 2. Start. **vorher** = `e170fc895` (vor 3.4), **nachher** = `fix/r35-perf` (1)
(`698f84af8`). Je Zelle: **Menü s / Ruhe s / MB bis Ruhe**.

| Profil | vorher 1. Start | nachher 1. Start | vorher 2. Start | nachher 2. Start |
|---|---|---|---|---|
| master | 2.6 / 6.2 / 5.1 | 2.7 / 6.8 / 2.2 | 2.2 / 5.8 / 5.2 | 2.4 / 6.1 / 2.2 |
| chefin | 2.5 / 6.1 / 5.1 | 2.6 / 6.8 / 2.2 | 2.2 / 5.8 / 5.2 | 2.4 / 6.1 / 2.2 |
| teamleiter | 2.5 / 6.2 / 5.1 | 2.7 / 6.7 / 2.2 | 2.1 / 5.8 / 5.2 | 2.3 / 5.8 / 2.2 |
| einsatzleiter | 2.6 / 6.3 / 5.1 | 2.7 / 6.5 / 2.2 | 2.3 / 5.9 / 5.2 | 2.3 / 4.5 / 0.4 |
| statistiker | 2.6 / 6.2 / 5.1 | 2.7 / 5.0 / 0.4 | 2.3 / 5.9 / 5.2 | 2.4 / 4.5 / 0.4 |
| kraftstoff | 2.6 / 6.2 / 5.1 | 2.6 / 6.4 / 2.2 | 2.2 / 5.8 / 5.2 | 2.3 / 4.5 / 0.4 |
| fuhrpark | 2.5 / 6.1 / 5.1 | 2.7 / 6.4 / 2.2 | 2.2 / 5.9 / 5.2 | 2.3 / 4.5 / 0.4 |
| verwaltung | 2.5 / 6.2 / 5.1 | 2.7 / 5.0 / 0.4 | 2.2 / 5.8 / 5.2 | 2.3 / 4.5 / 0.4 |
| lohn | 2.5 / 6.2 / 5.1 | 2.6 / 4.8 / 0.4 | 2.2 / 5.8 / 5.2 | 2.3 / 4.5 / 0.4 |
| material | 2.6 / 6.2 / 5.1 | 2.6 / 4.9 / 0.4 | 2.3 / 5.9 / 5.2 | 2.3 / 4.5 / 0.4 |
| lnb | 2.6 / 6.3 / 5.1 | 2.7 / 6.5 / 2.2 | 2.3 / 5.9 / 5.2 | 2.4 / 5.9 / 2.2 |
| projektmanager | 2.6 / 6.2 / 5.1 | 2.7 / 5.0 / 0.4 | 2.3 / 5.8 / 5.2 | 2.3 / 4.5 / 0.4 |
| unterkunft | 2.6 / 6.2 / 5.1 | 2.6 / 4.9 / 0.4 | 2.2 / 5.8 / 5.2 | 2.3 / 4.6 / 0.4 |
| fahrgemeinschaft | 2.5 / 6.2 / 5.1 | 2.6 / 4.8 / 0.4 | 2.3 / 5.9 / 5.2 | 2.3 / 4.5 / 0.4 |
| qm | 2.6 / 6.2 / 5.1 | 2.7 / 5.8 / 2.2 | 2.2 / 5.8 / 5.2 | 2.4 / 5.5 / 2.2 |
| mitarbeiter | 2.4 / 14.1 / 5.0 | 2.4 / 14.1 / 0.3 | 2.3 / 5.1 / 5.2 | 2.2 / 3.3 / 0.3 |

- **Budgets erreicht**: Dispo ≤ 3 MB → höchstens **2,2 MB** (vorher 5,1); MA ≤ 1 MB → **0,3 MB** (vorher 5,0;
  `dokumente_ketten_lesen` 63 KB).
- **Archiv**: kein Profil liest `eventlog_archiv*` bis zur Ruhe — **schon vorher nicht**. Neu ist die Wache
  `r35-archiv-nur-auf-abruf` (`31980c67c`): geschlossenes Inventar der Archiv-Leser (Verlauf-Ansicht,
  Dokumentation, Erfahrungs-Karte, Richtigstellungs-Marke), App.jsx importiert keinen. Kein Code geändert,
  darum keine „rot ohne Korrektur“-Probe; der Test hält das Gemessene fest.
- **Ruhe ≤ 5 s**: erreicht für alle Profile ohne LN-Menü ab dem 2. Start (4,5 s), ohne planFolger schon beim
  1. Start (4,8–5,0 s); MA 2. Start 3,3 s. **Nicht erreicht**: LN-Profile (master, chefin, teamleiter, lnb, qm)
  5,5–6,8 s und planFolger-Profile beim 1. Start (6,4–6,5 s): die Köpfe (1,8 MB ≈ 1,3 s) starten erst nach der
  planFolger-Entscheidung (≈ 4,5 s; planFolger läuft 2 s nach dem Plan). Nächster Hebel: Entscheidung früher
  (ohne 2-s-Pause beim Boot) oder Köpfe ohne Warten, wenn die Gerät-Signatur schon „springt“ sagt.
- **MA 1. Start: Ruhe 14,1 s** wegen 3 Schreibungen ohne Geste (msgs, eventlog, eventlog_stand) — Sache von
  ohne-Geste (Sentinelle dort behoben; diese drei stehen noch in dieser Messung).
- 0 Schreibungen ohne Geste bei allen 15 Dispo-Profilen.

## (3) lnb öffnet LNW-Vorbereitung → 0 Schreibungen

Écran-Test auf Staging **3.3.1**: Öffnen der LNW-Vorbereitung (lnb) ändert „geändert am/von (00:19 · p-rolle-lnb)“,
10 Schreibungen ohne Geste.

- **Bank** (lokale Kopie mit `--klick "Leistungsnachweise>LNW-Vorbereitung"`: Ansicht öffnen, dann den Reiter;
  Schreibungen je Schritt, 3 s Ruhe): **0 Schreibungen** beim Boot, beim Öffnen der Ansicht und beim Reiter, für lnb
  und master, auf der Standard-Welt und auf der Prod-Welt, auf `fix/r35-perf` — und auch auf dem Stand **vor 3.4**
  (`e170fc895`). Die Komponenten (`LnManagementView`, `LnwTab`, `LnwVorbereitung`) haben keinen schreibenden Effekt.
- **Deutung**: Das Staging-Muster (Autor = wer schaut, Zeit = Öffnen, eine Version je Dokument) ist das des planFolgers
  beim Laden (2 s nach dem Plan) vor 3.4: Er legte eine Version an, sobald die Ableitung vom gespeicherten Dokument
  abwich, im Namen der schauenden Person. Die Bank-Dokumente weichen nicht ab, darum dort 0 auch vor 3.4.
  Behoben in 3.4 (`64a8f131b`: nur nach echter Planänderung, Autor/Zeit der Änderung; „geöffnet“ einmal je Tab
  `41057471d`), gehalten von r34-planfolger-nur-planaenderung ① (3 Öffnungen bei abweichender Ableitung: 0
  Schreibungen, rot ohne Korrektur) und in 3.5 auf Köpfen von r35-planfolger-auf-koepfen ①.
- **Offen**: Bestätigung auf Staging nach Deploy von 3.4 (Écran-Test: lnb öffnet LNW-Vorbereitung → 0 Nicht-GET).
  Kein neuer Code in (3).

## Zusatz (Koordination 02:36Z): Menü-Köpfe ohne Warten, planFolger beim Start ohne Pause

- **Geteilte Lesung ohne Warten** (`koepfe.js`): Jede Köpfe-Lesung wird gemerkt (`TEILEN_MS` = 5 s, gelöscht durch jede
  Schreibung von `state:dokumente` auf diesem Gerät). Der planFolger übernimmt eine frische Lesung, und das Menü
  übernimmt bei seiner **ersten** Lesung die des planFolgers. Seine weiteren Lesungen (Echtzeit, Invalidierung) lesen
  neu. Die Wartelogik der Entscheidung (`planFolgerEntscheid.js`, fc84600a2 / (1)) ist entfernt.
- **planFolger beim Start ohne 2-s-Pause** (App.jsx, zeilenneutral): `},planFolgerSigRef.current===null?0:2000);`.
  Nach dem ersten Lauf bleibt die 2-s-Entprellung für Plan-Schreibungen.
- **Restrisiko, benannt:** Ein planFolger-Lauf innerhalb von 5 s nach einer Menü-Lesung vergleicht auf einem Stand,
  den ein **anderes** Gerät inzwischen geändert haben kann. Das schadet nicht, weil Schreibungen über `nachfuehren`
  laufen (Relecture, CAS) und Geburten deterministische IDs haben.
- **Tests:**
  - r34-koepfe-teilen-mit-planfolger (neu gefasst, 7 Fälle; ① und ⑦ rot ohne Korrektur).
  - r34-planfolger-geraet-ueberspringt: Jede Öffnung setzt die geteilte Lesung zurück, wie ein Seitenaufruf
    (datierter Kommentar).
  - 466 verwandte Dateien grün; Kette und Build grün.

Bank in Prod-Größe; je Zelle Menü s / Ruhe s / MB. „vorher“ = (1) `698f84af8`, „nachher“ = dieser Commit.

| Profil | vorher 1. Start | nachher 1. Start | vorher 2. Start | nachher 2. Start |
|---|---|---|---|---|
| master | 2.7 / 6.8 / 2.2 | 2.6 / 5.6 / 2.2 | 2.4 / 6.1 / 2.2 | 2.4 / 5.0 / 2.2 |
| chefin | 2.6 / 6.8 / 2.2 | 2.6 / 5.7 / 2.2 | 2.4 / 6.1 / 2.2 | 2.4 / 5.0 / 2.2 |
| teamleiter | 2.7 / 6.7 / 2.2 | 2.6 / 5.7 / 2.2 | 2.3 / 5.8 / 2.2 | 2.3 / 4.8 / 2.2 |
| einsatzleiter | 2.7 / 6.5 / 2.2 | 2.6 / 5.6 / 2.2 | 2.3 / 4.5 / 0.4 | 2.2 / 4.5 / 0.4 |
| lnb | 2.7 / 6.5 / 2.2 | 2.6 / 5.6 / 2.2 | 2.4 / 5.9 / 2.2 | 2.4 / 5.0 / 2.2 |
| qm | 2.7 / 5.8 / 2.2 | 2.6 / 5.4 / 2.2 | 2.4 / 5.5 / 2.2 | 2.4 / 5.2 / 2.2 |

- Die Köpfe-Lesung beginnt jetzt bei ≈ 2,6–2,9 s statt ≈ 4,5–5 s.
- 2. Start der LN-Profile: 4,8–5,2 s, also **am Ziel (≤ 5 s ± 0,2)**. 1. Start: **5,4–5,7 s, Ziel knapp verfehlt.**
  Die Köpfe-Lesung (1,8 MB) dauert in der Bank ≈ 2,4 s: 0,9 s Bandbreite, der Rest ist Serverzeit plus die
  gleichzeitigen Boot-Anfragen.
- Nächster Hebel: Köpfe aus dem Spiegel `ausgangsdokumente` statt aus dem jsonb von `app_state` lesen. Das kommt mit
  der Lese-Umstellung auf Tabellen (Deploy/EXT).
- 0 Schreibungen ohne Geste.


## (4a) Login-Wasserfall: Chunk-Gruppen

Staging: Menü nach 7–9 s, Bank 2,5 s. Die Bank lud die statischen Dateien ohne Netzmodell; mit Netzmodell
(250 ms RTT, 2 Mo/s, 6 Verbindungen, gzip) lädt der Standard-Build **134 Chunks vor dem Menü** (177 bis Ruhe,
4,0 Mo gz) — Menü 8,7–9,6 s, also genau die Staging-Lücke. `vite.config.js` gruppiert jetzt (rolldown
`codeSplitting.groups`): `start` ($initial) / `vendor` (node_modules, ≥ 2 Nutzer) / `geteilt` (src, ≥ 2 Nutzer).

| Build (master, Netzmodell) | statische Anfragen | statisch gz | Login-Formular | Menü |
|---|---|---|---|---|
| Standard | 177 | 4,0 Mo | 0,99 s | 8,7–9,6 s |
| Gruppen | 13 | 4,0 Mo | 0,99–1,1 s | 2,6 s |

Bildschirme bleiben auf Abruf; `chunkFehler.js` hängt an keinem Dateinamen. `geteilt` lädt während des Logins im
Hintergrund (AuthGate lädt App ohnehin vor). Test r35-chunk-gruppen (① rot ohne). Volle Suite: 2 Rote, beide schon auf
der Basis (modelle-im-journal: flacher Klon; s01-quellen-register ②: notifications/repository.js).

## (4a) Direkte app_state-Lesungen über die Tür, gebündelt

Die neun Schlüssel erinner, warueck, projekte, ketten, conf2, fuelreq, personalakte, dokumentregister_zeiger,
dossiers lesen über `kv_tabellen_lesen` (`IMMER_UEBER_TUER`, src/data/kvTabellenLesen.js) statt je ein GET
app_state. Die Tür liest jeden Schlüssel (Domäne leer → app_state, unter app_state_lesbar, Part inklusive) — nur
Client, keine Migration. Im selben Tick gelesene Schlüssel gehen in **einem** Aufruf; der Part (MA) kommt in derselben
Antwort statt als zweite RPC. Tür fehlt → app_state wie vorher. **Nie ein Umlauf mehr:** in einem Lot, das ohnehin
auf app_state geht (getViele), bleiben sie dort — die erste Fassung holte conf2 aus dem Lot und verlängerte das
Menü in Serie (Bank 2,5 → 3,3 s); verworfen. praefix_lesen bleibt eigene Lesung.

Bank (Netzmodell, gruppierter Build, je 1 Lauf, A/B gleicher Befehl):

| Rolle | Anfragen der 9 Schlüssel | fertig bei | Anfragen bis Ruhe | Menü |
|---|---|---|---|---|
| master vorher | 11 (9 GET + 2 Part-RPC) | 4,79 s | 73 | 2,54 s |
| master nachher | 2 | 4,28 s | 64 | 2,68 s (Rauschen; Menü hängt nicht daran) |
| mitarbeiter vorher | 5 | 4,06 s | 54 | 2,71 s |
| mitarbeiter nachher | 2 | 4,11 s | 51 | 2,74 s |

Tests: r35-direkte-lesungen-gebuendelt (① rot ohne). Angepasst (datiert): w4-kv-eigen-adapter (Welt ohne Tür:
Türversuch ausgeklammert, höchstens 1), _pglite-rest (text[]-Parameter als Array wie PostgREST).
Nebenbefund (nicht meins, schon vorher): mitarbeiter schreibt ohne Geste PATCH state:msgs beim Start und
state:eventlog/eventlog_stand nach ~14 s.

## Nachtrag (Koordination 04:34Z–05:58Z)

**Merge.** origin/integration/r34 @ 2168e92e2 (3.4 eingefroren, mit ohne-Geste) in fix/r35-perf gemergt
(630c96cfe; Konflikte nur in erzeugten Dateien, per Kette neu erzeugt). Klon nicht mehr flach.

**Chunk-Gruppen — alter Tab nach dem Deploy.** Alle Chunk-Namen bleiben gehasht (`<name>-<hash>.js`, z. B.
`geteilt-COUY2Vhn.js`, `App-CDHATOyL.js`); ein alter offener Tab fordert seine alten Namen an. Behält der Deploy
die alten Assets (Aussage Deploy), lädt er sie ohne MIME-/404-Fehler; fehlt einer doch, greift `chunkFehler.js`
(namensunabhängig, Test r35-chunk-gruppen ②). Größen je Gruppe (Build 28.10., roh / gzip -9):

| Chunk | roh | gz | wann |
|---|---|---|---|
| index (Einstieg + Gruppe `start`/$initial) | 701 KB | 235 KB | Login-Seite |
| vendor | 65 KB | 24 KB | Login-Seite |
| rolldown-runtime | 1 KB | 1 KB | Login-Seite |
| geteilt | 5 107 KB | 1 461 KB | im Hintergrund während des Logins (AuthGate lädt App vor) |
| App | 1 336 KB | 396 KB | nach Login |
| 89 Bildschirme auf Abruf | 9 289 KB | 1 944 KB | beim Öffnen |
| alle JS | 16 498 KB | 4 061 KB | |

**9 GETs über die Tür — Parität je Rolle, kein Schreiben.** Bank r35-tuer-paritaet-9-pglite (SQL echt): je Rolle
und Schlüssel liefert kv_tabellen_lesen dieselben Bytes und dieselbe Version wie der GET (Zeile sichtbar), die
Bytes von app_state_eigen_lesen (Part) oder da = falsch (verweigert, wie ein leerer GET); die versionierte Tür
gibt bei bekannter Version `unveraendert` ohne Wert. app_state und kv_lese_abweichungen unverändert.
master 9 Zeile · lohn 8 Zeile + 1 verweigert · MA 6 Zeile + 1 Part + 2 verweigert.

**Volle Suite nach dem Merge: 41 434 grün, 0 rot.**

**MA-Start nach dem Merge.** Bank (je 2 Läufe, mitarbeiter + master, Netzmodell): **0 Schreibungen**, keine
Schleife (vorher auf dem Stand ohne 3.4-Fixe: PATCH state:msgs beim Start — der Geburtstagsgruß, 989055f6).

**app:ui mit der Startwelle** (vorher wegen der Schleife verworfen, jetzt gebaut): `bootVorab` liest app:ui mit
(gleicher Ausdruck `mitLokalerAnzeige(await sGet("app:ui",null))`), erwartet an seiner Stelle vor `setLoaded`.
App.jsx zeilenneutral. Bank A/B (je 2 Läufe): Menü master 2,66–2,78 → 2,28–2,37 s, MA 2,63–2,67 → 2,42–2,50 s;
0 Schreibungen. Test r35-app-ui-mit-vorab (①② rot ohne).

**r332-spiegel-inkrementell-pglite ② fest gemacht** (Auftrag 05:10Z): die Aussage „inkrementell statt ganz“
wird deterministisch geprüft (1 geänderte Fiche → 1 umgeschriebene Spiegelzeile per xmin, 0 → 0) und relativ
(Auslöser < 0,6 × alte Vergleichsfunktion im selben Lauf, Median aus 5 Paaren); absolute Schranke nur < 1 s.
Sabotage geprüft: voller Neuaufbau (delete + alles neu) → rot (550 statt 1 Zeile); alte Vergleichsfunktion →
rot (Verhältnis). Unter Last gemessen: Verhältnis 0,43.

**Köpfe aus ausgangsdokumente**: nicht gebaut (≈ 35 ms Serverzeit, gleiche Bytes); Entwurf und Zahlen in
docs/R35-KOEPFE-AUS-TABELLE-NOTIZ.md für die Zeit nach der dokumente-Umschaltung.
