# Business-Audit 06 · Dispo-Kasten und Baustellen

Basis `ext/train-r363` @ `ad11ace5f` (Prod). Nur lesend, keine echten Daten. Rollen: Einsatzleiter (Dispo, schreibt `plan`), Administrator/Geschäftsführung (master/chefin), Teamleiter (seit 24.10. nur lesend), Mitarbeiter (liest die Hinweise des Kastens).

## Kurzfassung

Der Kasten ist vollständig bedienbar: anlegen, benennen, Adresse, Hinweise, Maßnahme (Josan/Fremdfirma), Rechnungs-Nr., Duplizieren, Zeile löschen, Baustelle überall löschen, Postfach, Zwilling, Zuklappen. Es gibt keine Demo-Knöpfe und keine Sackgasse ohne Rückweg. Die Sperre bei abgeschlossenem Monat greift auf Name, Adresse und Maßnahme. Der Boot bleibt in allen gemessenen Rollen unter 5 s.

Die Schwächen liegen in der **Datenhaltung der Baustelle**:
- Das Umbenennen verschiebt bei **jedem Tastendruck** die Baustellen-Adresse in den Stammdaten und schreibt eine Verlaufszeile.
- Die „Besonderen Anforderungen“ hängen an einer **Positionsnummer der Woche** (`wi`). Diese verschiebt sich, sobald Archivwochen nachladen. Sie werden außerdem bei jedem Tastendruck als ganze KV-Map geschrieben.
- Das globale Löschen übergeht die Rollen-Prüfung der Kaskade.
- Das Löschen bricht ohne angebotenen Ausweg ab, wenn spätere Kästen LN tragen.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit ist vollständig und schnell möglich. Zwei Befunde (H1, H2) können Daten still der falschen Baustelle oder Woche zuordnen und sollten vor der nächsten Planungswelle behoben werden.

Zählung: blockierend 0 · hoch 2 · mittel 4 · klein 3

## Geschwindigkeit

Gemessen lokal mit `scripts/k4/boot-messung.mjs --laeufe 2 --rollen einsatzleiter,teamleiter,chefin --geraete desktop,390 --bloecke vor --neu-bauen` gegen die Bank-Welt (erfundene Daten). Drosselung: RTT 150 ms, 1,5 MB/s, 390 px mit CPU ×4. „Kalt“ ist der verworfene Vorlauf je Rolle und Gerät, „warm“ der Median der gezählten Läufe. Die Spanne steht in Klammern.

| Rolle | Gerät | kalt (Vorlauf) | warm (Median) | Schwelle 5 s |
|---|---|---|---|---|
| Einsatzleiter | Desktop | 3924 ms | 3988 ms (3988–4088) | grün |
| Teamleiter | Desktop | 4062 ms | 3852 ms (3852–3966) | grün |
| Geschäftsführung | Desktop | 3907 ms | 3966 ms (3966–4037) | grün |
| Einsatzleiter | 390 px | 4184 ms | 4319 ms (4319–4484) | grün |
| Teamleiter | 390 px | 4350 ms | 4176 ms (4176–4456) | grün |
| Geschäftsführung | 390 px | 4224 ms | 4167 ms (4167–5182) | grün, Ausreißer über 5 s |

Die **erste Interaktion im Kasten** ist eine **Schätzung aus dem Code, nicht gemessen**:
- **Kasten öffnen:** `renderKasten` läuft synchron auf der Woche, die schon im Speicher liegt (App.jsx:12183), ohne Netz. Schätzung unter 100 ms Desktop, 200–400 ms bei 390 px/CPU ×4.
- **Postfach (🗂):** lädt einen eigenen Chunk nach (App.jsx:668, `faul`) und liest dessen Speicher. Schätzung 0,5–1,5 s beim ersten Öffnen, danach warm.
- **„Baustelle überall löschen“:** liest vor dem Dialog `listWeeks` und **alle Archivwochen außerhalb des Fensters** sowie die Vorschau der Kaskade (baustelleCascade.js:179-208). Schätzung mehrere Sekunden bei vielen Archivwochen, ohne Fortschrittsanzeige bis zur Frage.

## Datenfluss und Egress je Geste (aus dem Code)

| Geste | Liest | Schreibt | Bemerkung |
|---|---|---|---|
| Kasten öffnen | nichts (Woche im Speicher) | nichts | – |
| Name tippen | – | Woche über `saveWeekDebounced` (gebündelt), **je Taste** `app:stammdaten` (über `stammdatenFolge`) + `logEreignis` | siehe H1 |
| Adresse, Rechnungs-Nr., Firma | – | Woche beim Übernehmen (`GeduldigesFeld`) + Strecken-Invalidierung | in Ordnung |
| Besondere Anforderungen tippen | – | **je Taste** ganze Map `state:hinweise` (`sSet`, ohne Entprellung) → Spiegel `baustellen_kv_hinweise` | siehe H2, M2 |
| Maßnahme | – | Woche + Verlaufszeile | in Ordnung |
| Duplizieren | 1 + 5 Pipe-Speicher + Schicht-Speicher | Neuindizierung dieser Speicher | in Ordnung |
| Zeile/Baustelle löschen | `listWeeks`, Archivwochen, rund 50 Speicher, RPC-Vorprüfung | Kaskade, Papierkorb, Benachrichtigungen | siehe M1, M3, M4 |

## Befunde

### H1 · hoch — Umbenennen verschiebt die Adresse bei jedem Tastendruck und nur für diese Woche
- **Datei:** `src/legacy/App.jsx:9892-9894` (`onChange={e=>setTitle(bi,…)}`) und `src/legacy/App.jsx:8741-8752` (`setTitle`: `delete adrBuch[altTitel]; adrBuch[neuTitel]=alteAdr; setStammdaten(…); logEreignis(…baustellen_adresse_verschoben…)`).
- **Beleg:** `setTitle` läuft je Zeichen. Das Umbenennen von „Bahnhof Nord“ in „Bahnhof Süd“ schreibt die Stammdaten für jeden Zwischenstand neu („Bahnhof Nor“, „Bahnhof No“ …) und legt je Zeichen eine Verlaufszeile an. Trifft ein Zwischenstand den Namen einer anderen Baustelle mit Adresse (z. B. „Bahnhof“), stoppt das Verschieben (`!clean(adrBuch[neuTitel])`), und die Adresse bleibt verwaist unter einem Zwischennamen. Da `baustellenAdr` global nach Namen geführt wird, der Name aber nur in dieser Woche wechselt, verlieren die anderen Wochen mit dem alten Namen ihre Adresse.
- **Folgen:** Kilometer-, Kraftstoff- und Unterkunftsrechnung („OHNE STARTADRESSE“) sowie Egress (`app:stammdaten` ist groß).
- **Vorschlag:** Das Verschieben der Adresse auf `titelSitzt` (Blur) mit dem Fokus-Namen aus `namensWache` legen, einmal je Namenswechsel. Die Adresse nur verschieben, wenn keine andere Woche den alten Namen noch trägt, sonst kopieren.
- **Aufwand:** S (½ Tag inkl. Bank).

### H2 · hoch (bedingt) — „Besondere Anforderungen“ hängen an der Positionsnummer der Woche
- **Datei:** `src/legacy/App.jsx:9886` und `:9995` (`hk=\`${wi}_${bi}\``), `src/legacy/App.jsx:20892` (MA-Ansicht liest `hinweise[\`${wi}_${e.block}\`]`), `src/lib/baustelleCascade.js:551` (Kommentar bestätigt: „l'index de SEMAINE, pas son tag“).
- **Beleg:** `wi` ist die Position in `data.weeks`. Diese Liste verschiebt sich:
  - wenn Archivwochen nach dem Boot vorne eingefügt werden (`App.jsx:1642-1655`, `ordneNachIndex` und `wocheNeuVerankern` verankern nur die Ansicht, nicht die Hinweis-Schlüssel);
  - wenn beim Neuladen des Index alles gelesen wird (`App.jsx:1722-1737`);
  - wenn eine frühere Woche angelegt wird (`App.jsx:2606`, `sort`).
  Ein Hinweis wie „Sehtest · Zufahrt Tor 3“ erscheint dann an der Baustelle mit gleicher Nummer in einer **anderen** Woche, auch beim Mitarbeiter, oder er verschwindet.
- **Bedingung:** Es gibt Planwochen, die älter als 240 Tage sind (`wochenFenster`, ladeplan.js:29), oder es wird eine frühere Woche angelegt. Die Zahl der Prod-Wochen wurde nicht gelesen (nur lesend, keine Daten).
- **Vorschlag:** Die Schlüssel auf `${week.tag}|${bi}` umstellen (wie `state:dokumente`) und einmal migrieren, mit `wi`→Tag aus dem vollständigen Index. `remapHinweise` und `nachDuplikationReindexieren` entsprechend anpassen.
- **Aufwand:** M (1–2 Tage inkl. Migration und Bank).

### M1 · mittel — Globales Löschen übergeht die Rollen-Prüfung der Kaskade
- **Datei:** `src/legacy/App.jsx:8699` (`baustelleSidecarsLoeschen(plan,{wer,grund})` ohne `drole`) und `src/lib/baustelleCascade.js:99-101` (`darfKaskade(null)` → `ok:true, grund:"rolle_nicht_erklaert"`).
- **Beleg:** Die Prüfung „Nur die Administration darf Baustellendaten vollständig löschen.“ (`KASKADE_SPERRWORT`) wird vom Kasten nie erreicht. Der Einsatzleiter (schreibt `plan`, ist kein `istAdmin`) sieht und benutzt „× Baustelle überall löschen“. Nur die Server-Vorprüfung fremder Daten (`kaskadeVorpruefung`) bremst.
- **Vorschlag:** Inhaber-Entscheid einholen. Entweder `drole` übergeben und den Knopf für Nicht-Admins ausblenden (mit Hinweis), oder `darfKaskade` bewusst auf `plan`-Schreiber erweitern. Die beiden Regeln widersprechen sich heute.
- **Aufwand:** XS (Entscheid + 1 Zeile + Bank).

### M2 · mittel — Hinweis-Feld schreibt je Taste die ganze Map und ist nicht monatsgesperrt
- **Datei:** `src/legacy/App.jsx:9994-9995` (`StabilesFeld … readOnly={nurLesen} onChange={…setHinweise({...hinweise,[hk]:…})}`) und `src/legacy/App.jsx:1952` (`spiegelSchreiben("state:hinweise",v)`).
- **Beleg:** Jedes Zeichen schickt die vollständige Hinweis-Map aller Wochen an den Server (`sSet` ohne Entprellung, storage.js:769). Tippen zwei Disponenten gleichzeitig, entstehen Kollisionen mit „Ein anderes Gerät war schneller …“. Anders als Name, Adresse und Maßnahme prüft das Feld `kastenUrteil` nicht: Im abgeschlossenen Monat bleibt es beschreibbar.
- **Vorschlag:** `GeduldigesFeld` mit `onCommit` und `pruefen={()=>kastenUrteil(bi)}` wie beim Adressfeld (App.jsx:9998).
- **Aufwand:** XS.

### M3 · mittel — Löschen bricht wegen späterer LN ab, ohne Ausweg
- **Datei:** `src/lib/baustelleCascade.js:991-997` und `src/modules/ln/kastenNummern.js:80`.
- **Beleg:** Trägt ein **nachfolgender** Kasten derselben Woche einen LN oder eine Checkliste mit Stand, endet jedes Löschen eines früheren Kastens mit „Löschen abgebrochen … Es wurde nichts gelöscht.“ Die Meldung nennt keinen Weg (anders als `duplikatZiel`, das ans Ende ausweicht). Ein irrtümlich angelegter Kasten mitten in der Woche bleibt stehen.
- **Vorschlag:** Den Kasten statt zu entfernen **leeren und als „entfällt“ markieren**, damit die Nummern bleiben. Alternativ die Dokumente vorher per Tag umhängen. Mindestens die Meldung um „Kasten leeren statt löschen“ ergänzen.
- **Aufwand:** S (Text) bis M (Leeren-Geste).

### M4 · mittel — „Baustelle überall löschen“ arbeitet nach Namen und zeigt nur eine Zahl
- **Datei:** `src/legacy/App.jsx:8647-8650` (`baustellenLoeschplanAlle(…,{baustelle:originalTitel})`, Dialog `${plan.refs.length} Baustellenkasten · …`) und `src/lib/baustelleCascade.js:179-208`.
- **Beleg:** Alle Kästen mit gleichem Namen in **allen** Wochen fallen, auch ein gleichnamiger Auftrag Monate später. Der Dialog nennt nur die Anzahl, nicht die Wochen. Vor der Frage werden alle Archivwochen gelesen (Wartezeit und Egress, siehe Tabelle).
- **Vorschlag:** Die betroffenen KW im Dialog auflisten (`plan.refs` → `weekLabel`), optional mit Häkchen je Woche. Den Toast „wird geprüft …“ schon vor dem Lesen zeigen.
- **Aufwand:** S.

### K1 · klein — „×“ (alles löschen) direkt neben „✕ Zuklappen“
- **Datei:** `src/legacy/App.jsx:9989-9992`.
- **Beleg:** Die folgenreichste Geste des Kastens trägt nur das Zeichen „×“, gleich neben „✕ Zuklappen“. Bei 390 px brechen beide in dieselbe Zeile. Das getippte „LÖSCHEN“ verhindert den Schaden, nicht die Verwechslung.
- **Vorschlag:** Beschriftung „🗑 Baustelle“ analog zu „🗑 Zeile“.
- **Aufwand:** XS.

### K2 · klein — Maßnahme „gilt für alle Tage dieser Baustelle“, gespeichert aber je Kasten und Woche
- **Datei:** `src/modules/einsatzsteuerung/components/BaustelleEigentum.jsx:72` (Titel) und `src/legacy/App.jsx:9274` (`w.blocks[bi].eigentum`).
- **Beleg:** Die Angabe gilt nur für diesen Kasten dieser Woche. Ob Folgewochen sie übernehmen, ist ungeprüft (`copyWeek`, App.jsx:2666). Der Text verspricht die ganze Baustelle.
- **Vorschlag:** Text auf „Gilt für alle Tage dieses Kastens“ ändern oder die Maßnahme nach Namen über die Wochen führen.
- **Aufwand:** XS (Text).

### K3 · klein — Teamleiter sieht den Kasten nur lesend, ohne Hinweis warum
- **Datei:** `src/lib/roles.js:922` (`DISPO_PLAN_SCHREIBT` ohne Teamleiter, seit 24.10.) und `src/legacy/App.jsx:9893` (`readOnly={nurLesen||…}`; `title` nur bei Monatssperre).
- **Beleg:** Beim Teamleiter fehlen alle Schreib-Knöpfe kommentarlos, die Felder sind stumm `readOnly`. Ein Grund wie „Nur lesen — Einsatztabelle schreibt die Disposition“ steht nicht am Kasten.
- **Vorschlag:** Bei `nurLesen` eine Zeile im Kasten-Kopf und `title` an den Feldern setzen.
- **Aufwand:** XS.

## Geprüft ohne Befund
- Doppelklick-Sperre beim Anlegen (App.jsx:8139-8143).
- Lösch-Verrou je Kasten mit Recalage von `openBi` und `postfachBi` (App.jsx:8628-8722).
- Bestätigungsfrage vor dem Duplizieren, Ausweichen ans Ende bei LN (kastenNummern.js:91).
- Adresse mit Strecken-Invalidierung (App.jsx:8773).
- Postfach mit Rückweg (`onClose`, App.jsx:12196).
- Tap-Größen der Kopf-Knöpfe auf Mobilgeräten (styles.js:7119, 19948).
- Texte im Kasten durchgehend Deutsch.
- Fehlermeldungen der Kaskade als Sätze statt Schlüsselnamen (`schreibFehlerText`).
- Offline-Rejeu nicht vertieft (Bereich 35).
