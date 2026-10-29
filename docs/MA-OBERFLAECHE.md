# MA-Oberfläche · Bestandsaufnahme (Schritt 1)

Auftrag: Koordinator #43 6507167200 (Inhaber), Plan des Leitstands #43 6507202733.
Zweig `feat/ma-oberflaeche`, Basis `c19dd136e` (r360). Stand 29.10.2026, K4-MA-OBERFLAECHE.
Nur gelesen und gezählt; an der App ist in diesem Schritt nichts geändert.

Die Zählungen stammen aus einem Babel-Durchlauf über `src/legacy/App.jsx` (Bindungen der obersten Ebene
und der Wurzel-Funktion `App`, transitive Hülle) und aus einem statischen Importgraphen über `src/`.
Die Bundle-Zahlen stammen aus `vite build` derselben Basis (Abschnitt 6).

## 1. Umfang der MA-Ansichten in App.jsx

Der Plan rechnete mit `function MA` (Z. 19530–20078) und den Panels bis ≈ Z. 20400, also ≈ 900 Zeilen.
Die Hülle von `MA` über App.jsx-eigene Bindungen ist größer: **41 Bindungen in 37 Anweisungen,
2671 Zeilen**.

| Teil | Zeilen | Bytes | Anker | `tt(…)` | Gesten (onClick/onChange/onSubmit) |
|---|---|---|---|---|---|
| `MaGrosseWarnung` | 19510–19528 | 1,5 KB | 0 | 5 | 0 |
| `MA` (Wurzel der Ansicht, Kopf, Reiterleiste, Heute) | 19530–20078 | 44,7 KB | 7 | 28 | 5 |
| `MaUnterkunftPanel` | 20087–20178 | 5,7 KB | 1 | 10 | 1 |
| `MaFahrgemeinschaftPanel` | 20184–20337 | 12,4 KB | 1 | 33 | 4 |
| `MaFahrzeugPanel` | 20339–20489 | 10,8 KB | 0 | 21 | 10 |
| `MaPlan` | 20492–21218 | 61,4 KB | 9 | 114 | 31 |
| `MaStunden` | 21221–21379 | 13,1 KB | 2 | 29 | 1 |
| `MaChat` | 21385–21464 | 6,7 KB | 0 | 9 | 10 |
| `MaAntraege` | 21467–21559 | 7,9 KB | 5 | 17 | 10 |
| `MaProfil` | 21562–21865 | 26,2 KB | 2 | 80 | 21 |
| `FirstLogin` | 21869–21908 | 2,5 KB | 0 | 12 | 7 |
| `AntragModal` | 21911–22084 | 14,5 KB | 0 | 40 | 25 |
| `maUnbestaetigteKarten`, `maSichtbareKarten`, `MaBestZaehler` | 22497–22520 | 1,3 KB | 0 | 3 | 1 |
| **Summe MA-Block** | | **≈ 208 KB von 1739 KB (12 %)** | 27 | 401 | 126 |

Nur von der MA-Ansicht benutzt (außerhalb des Blocks 0 Verwendungen): `AntragModal`, `FirstLogin`,
`MaStunden`, `MaProfil`, `MaBestZaehler`, `maSichtbareKarten`. `MaPlan` und `MaChat` werden außerhalb
nur in Kommentaren genannt.

**App.jsx-eigene Helfer, die MA braucht und die auch Dispo benutzt** (müssen mit umziehen und von
App.jsx zurück importiert werden): `I`/`Ic` (Z. 829–862, 48 Verwendungen außerhalb), `Avatar` (937, 12),
`LogoChip` (957, 3), `Sec` (882, 174), `Empty` (922, 47), `Spark` (872, 4), `FOTO`/`fotoHolen` (936, 2),
`WeekPicker` (3402, 3), `ANTRAG_META` (13147, 4), `datumFehlerWort` (397, 3). Dazu die faulen Module
`KraftstoffBereich`, `SakraLnBereich`, `MaDokument`, `SakraMappe`, `MaChatSchichten`,
`MaAbweichungMelden`, `AssistentFrage`, `MaSonstigeAntraege`, `MaAnschlaege`, `MaterialMaBereich`
(Z. 636–739).

**Imports des MA-Blocks:** 90 Quellen, darunter Barrels mit Fachcode aller Bereiche
(`modules/fuhrpark/index.js`, `modules/unterkunft/index.js`, `modules/material/index.js`,
`modules/bestaetigung/index.js`, `modules/verwaltung/index.js`, `modules/smart/index.js`,
`modules/notifications/index.js`, `modules/ln/index.js` …) sowie `styles.js` (`C`, `FONT_STACK`).

## 2. Was aus der App-Wurzel kommt (`shared`, Z. 1032–3300; Weiche Z. 3292)

`MA` bekommt 38 Props. Aus der Wurzel: `data` (Welt: Wochen und Stammdaten), `wi`/`setWi`, `updateWeek`,
`antraege`/`setAntraege`, `hinweise`, `conf`/`setConf`, `msgs`/`setMsgs`, `lohn`, `setStammdaten`,
`toast`, `onTutorial`, `qualis`/`setQualis`, `lnState`/`setLnState`, `ist`/`setIst`, `psaq`/`setPsaq`,
`anwesen`/`setAnwesen`/`mutiereAnwesen`, `verf`/`setVerf`, `ui`/`setUi`/`setUiWieImHaus`, `waState`,
`durchfuehrung`, `conf2`, `befund`; dazu `name`, `kontoId`, `onHome`, `onProfilwahl`, `viewAs`.

Die Schreiber sind keine einfachen Setter. Jeder läuft über die Schreibmaschine der Wurzel
(`frischerWert` auf dem Ref `frisch`, `spiegelSchreiben` mit Kollisions-, Projektions- und
Verweigerungs-Zweig, `frischLesen` als Relese-Griff, Debounce der Wochen, Schreibfolge der Stammdaten):

| Prop | Zeile | Schlüssel / Weg |
|---|---|---|
| `setAntraege` | 1949 | `state:antraege` (über `frischerWert`, Spiegel) |
| `setConf` | 1959 | `state:conf` (`confAnwenden`, Bestätigungs-Tor) |
| `setMsgs` | 1965 | `state:msgs` |
| `setQualis` | 1984 | `state:qualis` (nie „nicht gelesen“ schreiben, B3) |
| `setLnState` | 1988 | `state:ln` |
| `setIst` | 2050 | `state:ist` (mit `opt`, Klärung beim Lohn) |
| `setVerf` | 2061 | `state:verf` |
| `setPsaq` | 2082 | `state:psaq` |
| `setAnwesen` / `mutiereAnwesen` | 2086 / 2142 | `state:anwesen`, `anwesenAuftrag` (Zeit-Kanal) |
| `setUi` / `setUiWieImHaus` | 2232 / 2238 | nur lokal (`lokaleAnzeigeSchreiben`/`…Loeschen`) |
| `updateWeek` | 2409 | `saveWeekDebounced` → `planungRepository.writeWeek` |
| `setStammdaten` | 2433 | `stammdatenFolge` (CAS-Folge, `stammdatenSchreiben`) |
| `befund` | 2487 | gerechnet: `befundKarte({anwesen, ist, durchfuehrung, antraege, conf2, zeitbefunde})` |

**Kopplung der Wurzel.** Die transitive Hülle dieser Props in der Funktion `App` umfasst
**108 von 157 Anweisungen, ≈ 800 von 1526 Zeilen**, und **alle 16 Effekte**: Routing des Kontos
(Z. 1241), Rechte-Relese, Diagnose, Ablauf-Meldung, Tutorial-Rolle, Demo-Seeds, die Ladewelle mit
`bootVorab`/`wochenLesen`/`sGetViele` (Z. 1498–1657), Echtzeit, Abgleich und Relese-Zyklus
(Z. 1659–1828), Wochenfenster (Z. 2393). Die Hülle nennt ≈ 150 Bindungen der obersten Ebene
(fast alle Imports; App.jsx-eigen nur `toastText`, `TOAST_MS`, `ablaufAmBootMelden`, `applyUi`).
Nicht gebraucht werden nur die Dispo-Teile (`setFin`, `setBrett`, `addWeek`, `copyWeek`, `loadFile`,
`dispoSchreiben`, `importSharePoint`, `mitarbeiterUmbenennen`, Import-Vorschau …).

Dazu kommt der **Rahmen** um `MA` (Z. 3110–3300): `<style>{css}</style>` aus `styles.js`,
Demo-Band, `OfflineLeiste`, `FrageHost`, `TutorialHost`, Toasts, die Schirme „Kein
Mitarbeiter-Datensatz“ (`maOhneAkte`) und „Lädt …“.

Folge: Eine „schlanke MA-Wurzel nur mit den nötigen Zuständen und Lesungen“ braucht 23 der ≈ 30
Zustände der Wurzel, ihre 14 Schreiber samt Kollisionslogik, die ganze Ladewelle und die Echtzeit.
Nachgebaut wäre das ein zweiter Schreibweg für dieselben Schlüssel. Ohne zweiten Weg geht es nur,
wenn die Wurzel-Maschine selbst aus App.jsx herausgelöst wird.

## 3. Reiter, Gesten, Texte, Anker

Reiter (IDs, Namen und Anker wie heute, `nav.tabbar[data-anker=ma-tabbar]`, je Knopf
`ma-tab-<id>`): `heute`, `plan`, `stunden`, `chat`, `material`, `antr`, `profil`. Kopf: `ma-gruss`,
`ma-tutorial`, Suche (🔎, Strg/Cmd+K → `MaSearch`), Glocke (`NotificationBell` mit
Bestätigen/Ablehnen über `bestaetigungRepository.antwort`), Avatar, Ausgang (`maAnsichtAustritt`).
Überall: `JosanBand`, `JosanKnopf`, `SitzungsWache`, Geburtstagsband, `FirstLogin`, `AntragModal`
(Einreichen über `abwesenheitTor.erfassen`, `logEreignis`, `notificationsRepository.sende`).
`nurLesen` (Vue empruntée) aus `maAnsichtSchreibrecht(viewAs)`, kein Recht im Code.

| Reiter | Inhalt | Anker | Schreibwege |
|---|---|---|---|
| heute | `LageMitarbeiter`, `SakraMappe` (faul), `AssistentFrage` (faul), `MaAbweichungMelden` (faul), `MaDokument` (faul), `MaGrosseWarnung` | `lage-ma.tor`, `heute.abweichung.tor`, `ma-dokument-tor` | Material „nicht erhalten“ (`useMaterial`), Abweichung, Dokument-Signatur (Module) |
| plan | `MaGrosseWarnung`, `MaPlan` (Woche, Bestätigung, Ist-Zeit, Anwesenheit, PSA, LN, Notfall, Push) | `ma-plan-naechste`, `ma-plan.push`, `ma-sakra-zeit`, `mitarbeiter-ist-zeit`, `mitarbeiter-notfall`, `mitarbeiter-psa`, `ma-anwesenheit-<s>`, `ma-ist-abgerechnet`, `ma-ln-monat-zu` | `setConf`, `setIst`, `setAnwesen`/`mutiereAnwesen`, `setPsaq`, `setLnState`, `setMsgs`, Repos (Bestätigung, Durchführung, Zeitbefund, LN-Anfrage, Klärung) |
| stunden | `MaStunden` (Spiegel `spiegelFuer`, Befund) | `ma-stunden-kopf`, `mitarbeiter-stunden` | keine |
| chat | `MaChat`, `MaChatSchichten` (faul) | — | `setMsgs` |
| material | `MaterialMaBereich` (faul) | (im Modul) | `updateWeek`, Material-Repos |
| antr | `MaAntraege`, `MaStellungnahme`, `MaNkErklaerungen`, `MaSonstigeAntraege`/`KraftstoffBereich` (faul) | `ma-antrag-kraftstoff`, `ma-antrag-urlaub`, `mitarbeiter-gespraech`, `mitarbeiter-sonstige`, `mitarbeiter-tausch` | `setModal` → `AntragModal`, `setLnState`, Repos |
| profil | `MaProfil`, `MaFahrzeugPanel` (immer gemountet, QR `?fz=`), `MaUnterkunftPanel`, `MaFahrgemeinschaftPanel` | `ma-profilwahl`, `ma-verfuegbarkeit`, `ma-unterkunft-problem`, `ma-fg-abgesprungen` | `setStammdaten`, `setQualis`, `setVerf`, `setUi`, Repos (Fuhrpark, Unterkunft, FG) |

Deep-Links: `/ma/<reiter>` (`maAdresseLesen`/`maAdresseBauen`, `popstate`), `?mat=`/`?unit=` →
Material, `?fz=` → Profil/Fahrzeug, Glocke `ziel` → Reiter, Bereich, Woche, Schicht.

## 4. Chunks heute

`AuthGate` lädt `legacy/App.jsx` faul (Chunk `App-*.js`); App.jsx zieht statisch die Gruppe `geteilt`
(`vite.config.js`: `src` geteilt von ≥ 2 Chunks). Die faulen MA-Module (`MaterialMaBereich`,
`SakraMappe` …) sind eigene kleine Chunks. Mit `ma_schlank` AN rendert `src/ma/MaSchlank.jsx` die
Reiterleiste aus dem Start-Chunk und lädt danach dieselbe App.

Statischer Importgraph (Quellbytes mit Kommentaren, nicht Bundle-Bytes; nur zum Verhältnis):

| Menge | Module | Quellbytes |
|---|---|---|
| Start (`main.jsx` statisch) | 56 | 945 KB |
| App.jsx-Hülle ohne Start, ohne App.jsx | 688 | 14 566 KB |
| MA-Block + Wurzel-Maschine, Hülle ohne Start | 500 | 12 377 KB |
| nur App (vom MA-Weg nicht gebraucht) | 188 | 2 189 KB |

Der MA-Weg braucht also ≈ 85 % der Quellbytes, die App.jsx heute nachzieht; die großen Brocken
(`styles.js` 1,4 MB Quelle, Repositories und Logik aller Fachbereiche über die Barrels) bleiben.
Was wegfällt, ist vor allem App.jsx selbst (≈ 88 % davon Dispo) und ≈ 15 % von `geteilt`.
Ob Rolldown durch die Barrels hindurch Module fallen lässt, zeigt erst der Build (Abschnitt 6).

## 5. Bänke und Register, die an App.jsx hängen

- 339 Bankdateien lesen `App.jsx` als Text; 10 nennen MA-Komponenten beim Namen
  (`w4/r35-view-as-ma-gleich-ma-sitzung`, `ext11.ma-mobil-390`, `sim5-a16-der-mitarbeiter-zaehlt-…` …).
  Ein Umzug des MA-Blocks macht jede Bank rot, die einen Satz aus dem Block in App.jsx sucht; das zeigt
  erst der Lauf.
- Register mit Zeilenbezug in den MA-Block: `scripts/v10/lauf4/kontrollen.mjs`, die Rezepte
  `scripts/v10/lauf4/ecran/rezepte/tor-*.json` (Bestätigung, Fuhrpark, Zeitbefund, Durchführung,
  Sonstige Anträge), Leser-Anker (`leser-anker*.mjs`, `ANKER-LECTEUR-V3-*.json`), LIENS. Alle nur über
  ihre Generatoren nachzuziehen.

## 6. Build der Basis

`vite build --sourcemap` an `c19dd136e`, Ausgabe außerhalb des Repos; gz mit Stufe 9 gemessen.
Lokal, kein Prod-Wert.

| Chunk | roh | gz |
|---|---|---|
| `geteilt-*.js` | 4520 KB | 1221 KB |
| `App-*.js` | 1306 KB | 393 KB |
| `index-*.js` (Start) | 729 KB | 240 KB |
| 96 Chunks insgesamt | | |

Zuordnung von `geteilt` über die Source-Map: von 4498 KB gemapptem Code liegen **3822 KB (85 %)** in
Modulen der statischen Hülle des MA-Wegs (MA-Block plus Wurzel-Maschine). Die größten Teile, die der
MA-Weg nicht braucht, sind klein (`baustelleCascade.js` 39 KB, `LnPostfach.jsx` 38 KB,
`pflichten/deckung.js` 27 KB …).

Schätzung des Gewinns bei reinem Herauslösen (ohne Diät an den Barrels): Der MA-Weg spart den
App-Chunk ohne MA-Block und Wurzel (≈ 80 % von 393 KB gz, ≈ 1,0 MB roh) und ≈ 15 % von `geteilt`
(≈ 180 KB gz, ≈ 0,7 MB roh), zusammen ≈ 500 KB gz von heute ≈ 2124 KB gz bis bedienbar. Unter dem
Netzmodell der Bank (1,5 MB/s) sind das ≈ 0,3 s Übertragung, dazu weniger Parse und Eval bei CPU ×4.
Die 37 Supabase-Anfragen in 8 Wellen (Dispo-Rollen 20–23 in 5) bleiben, denn die Ladewelle ist
dieselbe.

## 7. Bewertung

Die Kopplung ist deutlich größer als im Plan angenommen: dreimal so viele Zeilen im MA-Block, und die
MA-Ansicht hängt nicht an einer Handvoll Zustände, sondern an der ganzen Lade- und Schreibmaschine der
Wurzel. Der Weg ohne zweiten Schreibweg ist: (1) MA-Block und Atome nach `src/ma/oberflaeche/`,
App.jsx importiert zurück; (2) die Wurzel-Maschine als Hook aus `App` lösen, den `App` und die neue
MA-Wurzel gleich benutzen; (3) Rahmen als geteilte Komponente; (4) Schalter und Chunk-Gruppe.
Kosten und Stufen: siehe Zwischenstand an den Leitstand.
