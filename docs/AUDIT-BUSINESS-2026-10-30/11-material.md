# Business-Audit 2026-10-30 · Bereich 11 · Material

Basis: `ext/train-r363` @ `ad11ace5f` (Prod-Stand). Nur lesend geprüft: Code, Rechte und eine lokale Boot-Messung (Bank-Welt, erfundene Daten). Keine echten Daten gelesen.
Betroffene Rollen: **Materialwirtschaft** (`material`, Hauptnutzer), **Einsatzleitung**, **Geschäftsführung**, **Administrator** (alle drei schreiben), **Teamleiter** (seit 24.10. nur Lesen, `roles.js:930`), **Mitarbeiter** (Tab „Material“ in der MA-App).

## Kurzfassung

Die tägliche Arbeit der Materialwirtschaft ist in Prod **vollständig abbildbar**. Der Schirm „Material“ hat sieben Reiter: Woche (bearbeiten), Verlauf, Bestand & Radar, Material-Lage mit Verbrauch, QR-Verfolgung, Lage & Analyse und Lager-Abgleich. Dazu kommen der eigene Menüpunkt „Material-QR“ und beim Mitarbeiter der Tab „Material“ (Mitnehmen, Zurückbringen mit Foto, Annahme, „Nicht erhalten“). Jede Buchung hat einen Rückweg: Storno, Löschen mit Grund oder Zurücknehmen. Die Monatssperre und die Rechte-Wache (`torWache("material")`) gelten an jeder Schreib-Tür. Funktionen, die es nur in der Demo gibt, habe ich nicht gefunden: `seedeDemoMaterial` läuft nur im Demo-Zweig.

Die Einschränkungen liegen woanders:
- **Datenfluss und Egress:** Das ganze Modul ist **ein einziger KV-Blob** (`state:material`). Er wächst ohne Grenze, wird bei jeder Lesung vollständig geladen und löst bei jeder Änderung Neuladungen in sechs Query-Familien aus, bei allen offenen Clients.
- **Logik und Bedienung:** Zwei Rechenfehler im Schirm „Bestand & Radar“. Außerdem sieht der Teamleiter Schreib-Knöpfe, die erst nach dem Dialog abgelehnt werden.
- **Geschwindigkeit:** Der Boot des Mitarbeiters auf 390 px liegt über der 5-s-Schwelle.

## Urteil

**Mit Einschränkungen.** Die Arbeit ist vollständig erledigbar. „Schnell“ gilt heute, kippt aber mit wachsender Historie (H1, H2), und zwei Zahlen auf dem Schirm „Bestand & Radar“ sind falsch oder unvollständig (M1, M2).

## Geschwindigkeit

Gemessen lokal mit `scripts/k4/boot-messung.mjs --laeufe 2 --rollen material,master,mitarbeiter --geraete desktop,390 --bloecke vor` (Bank: RTT 150 ms, 1,5 MB/s, 390 px = CPU ×4, Schwelle 5000 ms; 0,05 fremde Kerne, kein Lauf unter Last).
**Kalt** = Vorlauf (erster Lauf je Rolle und Gerät, verworfen). **Warm** = Median der gezählten Läufe. Die Spalte „Erste Interaktion Material“ ist eine **Schätzung (S)** aus dem Code, nicht gemessen.

| Rolle | Gerät | Boot kalt (ms) | Boot warm, Median (ms) | Spanne warm | JS gz (KB) | SB-Anfragen | Erste Interaktion Material (S) |
|---|---|---:|---:|---|---:|---:|---|
| Materialwirtschaft | Desktop | 4035 | 3846 | 3846–3960 | 1967 | 23 | +0,3–0,8 s (ein `sGet state:material`; Reiter „Woche“ ist im Hauptbundle) |
| Materialwirtschaft | 390 px | 5535 | 4126 | 4126–5087 | 1964 | 21 | +0,5–1,5 s; QR-Verfolgung und Lage laden ihren Chunk erst beim Öffnen (`App.jsx:722-731`) |
| Administrator | Desktop | 3930 | 4208 | 4208–4363 | 1964 | 20 | wie Materialwirtschaft |
| Administrator | 390 px | 4307 | 4457 | 4457–4466 | 1964 | 20 | wie Materialwirtschaft |
| Mitarbeiter | Desktop | 3804 | 3759 | 3759–3835 | 2044 | 37 | +0,3–0,8 s (Chunk `MaterialMaBereich`, `App.jsx:739`, plus Blob-Lesung) |
| Mitarbeiter | 390 px | 5216 | **5472** | 5472–5909 | 2044 | 37 | +0,6–1,5 s → **über 5 s** bis zur ersten Material-Geste |

Einsatzleitung, Geschäftsführung und Teamleiter habe ich nicht gemessen. Bei gleichem Bundle erwarte ich Werte im Bereich der Administrator-Zeilen (Schätzung).
Die Schätzung der ersten Interaktion setzt einen Blob von 100–500 KB voraus. Wächst er (H1), wächst diese Zeit linear mit.

## Datenfluss je Schirm (aus dem Code)

| Schirm | Liest | Schreibt | Egress-Bemerkung |
|---|---|---|---|
| Material › Woche (bearbeiten) | Wochen (`week.blocks[].mat`), `state:material` | Wochenplan über `updateWeek` (Monatssperre `zentralerMonatsStopp`) | Blob vollständig |
| Material › Verlauf | alle `data.weeks` + Blob (`materialDokumentVerlauf`) | – | Anzeige auf 400 Treffer begrenzt, die Rechnung nicht |
| Material › Bestand & Radar | Blob | `inventarSpeichern`, `inventarFeld`, `inventarLoeschen`, `verbrauchsartSetzen` | jede Schreibung schreibt den ganzen Blob |
| Material › Verbrauch | Blob (`verbrauch[]`), Woche | `verbrauchBuchen` / `verbrauchZuruecknehmen` | Blob |
| QR-Verfolgung / Material-QR | Blob, Wochen, Mitarbeiter | `bewegungBuchen`, `transferBuchen`, Storno, `bewegungLoeschen`, `rueckgabeEntscheiden` | Blob + Glocke (`notificationsRepository`) |
| Lage & Analyse, Lager-Abgleich | Blob, Wochen | Abgleich: Plan-Menge über `updateWeek` | Blob |
| MA › Material | Blob (`meinMaterial`) | Mitnehmen, Zurückbringen mit Foto, Annahme, Nicht erhalten | Blob + Foto-Datei |
| GF-Cockpit, Suche, MA-Suche, Postfach, Machbarkeit, Phase C | Blob (`useMaterial`, 15 Aufrufer) | – | jede Seite mit einem Aufrufer lädt den ganzen Blob |

Tabellen gibt es für Material keine: `repository.js:17-18` sagt ausdrücklich, dass `tables` fehlt, solange keine Migration existiert.

## Befunde

Zählung: blockierend 0 · hoch 2 · mittel 5 · klein 3.

### H1 · hoch · Ein unbegrenzter KV-Blob für das ganze Modul, ohne Versionsprüfung
- **Ort:** `src/modules/material/repository.js:124` (`LEER`: inventar, bewegungen, rueckgaben, verbrauch, nichtErhalten, audit …); `src/lib/storage.js:424` (`VERSIONS_GEPRUEFT` ohne `state:material`)
- **Beleg:** Jede Schreib-Tür hängt an `bewegungen`/`audit` an und schreibt den ganzen Blob (z. B. `repository.js:1006-1013`). Gekappt oder archiviert wird nie; `audit` leert nur der Backup-Purge (`backup.js:1418`). Jede `uebersicht()` liest den Blob vollständig, weil der Schlüssel nicht in `VERSIONS_GEPRUEFT` steht.
- **Vorschlag:** (a) sofort `state:material` in `VERSIONS_GEPRUEFT` aufnehmen, dann geht bei unveränderter Version nur der Kopf über die Leitung, wie bei `state:fuhrpark`; (b) `audit` und die abgeschlossenen `bewegungen` geschlossener Monate in einen Archiv-Schlüssel auslagern; (c) mittelfristig eine Tabelle `material_bewegungen`.
- **Aufwand:** (a) 0,5 T mit Bank-Prüfung · (b) 2 T · (c) 5–8 T

### H2 · hoch · Jede Material-Änderung löst eine Neuladekaskade aus
- **Ort:** `src/modules/material/hooks.js:28-31`; `src/lib/echtzeitKarte.js:97`
- **Beleg:** Nach jeder lokalen Aktion werden `material`, `notifications`, `dateien`, `ln`, `statistik` und `eingang` invalidiert. Jede Echtzeit-Änderung von `state:material` invalidiert bei **allen** offenen Clients `abschluss`, `chat-unread`, `durchfuehrung`, `kraftstoff`, `material` und `verwaltung`. Ein Scan am Lager lädt so bei allen Disponenten sechs Familien neu.
- **Vorschlag:** In der Echtzeit-Karte nur `["material"]` behalten, sofern keine der anderen Familien den Blob tatsächlich liest (je Familie mit `grep` belegen). In `refresh()` `ln`, `statistik` und `dateien` nur bei Türen invalidieren, die diese wirklich berühren (Verbrauch → `ln`, Foto → `dateien`).
- **Aufwand:** 1 T plus Egress-Messung

### M1 · mittel · „Rückgabe-Radar — DRAUSSEN: €“ rechnet den Stückpreis, nicht den Wert draußen
- **Ort:** `src/legacy/App.jsx:15505` (Anzeige `App.jsx:15912`)
- **Beleg:** `radarW` summiert `a.preis` einmal je Artikel, der eine überfällige Position hat. Die Menge `r.menge` fehlt, und mehrere Baustellen desselben Artikels zählen nur einmal: 40 Baken à 12 € überfällig ergeben „12 €“.
- **Vorschlag:** `radar.reduce((s,r)=>s+r.menge*(inventar.find(a=>a.id===r.artikelId)?.preis||0),0)`, gerundet wie `wertBestand`; dazu ein Banc mit zwei Baustellen und Menge > 1.
- **Aufwand:** 0,25 T

### M2 · mittel · Das Radar unter „Bestand & Radar“ (und im Postfach) kennt die Rückgaben in Prüfung nicht
- **Ort:** `src/legacy/App.jsx:15496`; `src/modules/dateien/components/BaustellenPostfach.jsx:772`
- **Beleg:** Beide rufen `offeneRueckgaben(...)` **ohne** das fünfte Argument `rueckgaben` auf. QR-Verfolgung, GF-Cockpit und Wächter übergeben es (`MaterialVerfolgung.jsx:307`, `GfCockpit.jsx:286`, `MaterialWaechter.jsx:47`). Folge: `inPruefung` ist hier immer 0, und dieselbe Position steht auf zwei Schirmen verschieden da. Das ist dieselbe Fehlerfamilie wie n°419.
- **Vorschlag:** `mat.rueckgaben` bzw. `matHook.rueckgaben` übergeben und die Memo-Abhängigkeiten ergänzen.
- **Aufwand:** 0,25 T

### M3 · mittel · Der Teamleiter sieht „+ Artikel“, ✎ und 🗑, und die Ablehnung kommt erst nach dem Pflicht-Dialog
- **Ort:** `src/legacy/App.jsx:15831` (+ Artikel), `src/legacy/App.jsx:15898` (✎ 🗑); Regel `src/lib/roles.js:930`
- **Beleg:** Die Knöpfe hängen nicht an `kannMaterial`. Der Teamleiter (seit 24.10. nur Lesen) kann das Formular ausfüllen oder den Lösch-Dialog mit Pflicht-Grund durchlaufen. Erst danach lehnt `torWache` mit einem Toast ab. Daten nimmt dabei keinen Schaden, aber die Arbeit endet in einer Sackgasse.
- **Vorschlag:** `{kannMaterial&&…}` wie in Reiter „Woche“ (`App.jsx:15698`), oder die Knöpfe ausgegraut mit Sperrwort wie `MaterialVerbrauchsart`.
- **Aufwand:** 0,25 T

### M4 · mittel · Mitarbeiter auf 390 px: Boot über 5 s, bevor der Material-Tab überhaupt lädt
- **Ort:** Messung oben; `src/legacy/App.jsx:739` (Lazy-Chunk `MaterialMaBereich`)
- **Beleg:** Der warme Median liegt bei 5472 ms (5472–5909), der kalte bei 5216 ms, mit 37 SB-Anfragen statt 20–23 bei den Büro-Rollen. Erst danach folgen der Chunk und der ganze Blob. Wer am Lager steht und mitnimmt, wartet geschätzt 6–7 s.
- **Vorschlag:** Wird über K4-32/K4-34 (Ladewelle) bearbeitet. Für Material speziell: für die MA-Ansicht eine schmale Lesung, nur `meinMaterial` des eigenen Namens statt des ganzen Blobs (hängt an H1 c).
- **Aufwand:** über K4-34; schmale Lesung 2 T

### M5 · mittel · iPhone: kein Scan in der App; der QR öffnet Safari statt die installierte App (Schätzung)
- **Ort:** `src/modules/material/components/MaterialScan.jsx:2-6, 23`
- **Beleg:** Der Scanner in der App hängt an `BarcodeDetector`, und das gibt es in iOS-Safari nicht. Laut Kommentar übernimmt dort die native Kamera und öffnet `?mat=<id>`. Auf iOS landet ein Link aus der Kamera in Safari, nicht in der Home-Screen-PWA, und dort gibt es eine eigene Sitzung. Folge: erneute Anmeldung oder Abtippen des Codes. Nicht auf einem Gerät geprüft.
- **Vorschlag:** einen JS-Decoder (z. B. jsQR, ca. 45 KB, nur im Scan-Chunk) als Rückfall für `BarcodeDetector`; auf einem iPhone mit installierter PWA prüfen.
- **Aufwand:** 1 T

### K1 · klein · QR-Verfolgung prüft das Schreibrecht ohne die Stammdaten-Überschreibung
- **Ort:** `src/modules/material/components/MaterialVerfolgung.jsx:95`
- **Beleg:** `darfSchreiben("material", drole)` ohne `schreibRechteAktuell()`, während `darfStorno` die Überschreibung mitbekommt (`App.jsx:15760`). Das wirkt nur, wenn `role_permissions` nicht geladen ist (`roles.js:1806`); dann zeigt der Schirm etwas anderes, als die Tür erlaubt.
- **Vorschlag:** `darfSchreiben("material", drole, schreibRechteAktuell())`
- **Aufwand:** 0,1 T

### K2 · klein · Sieben Reiter auf 390 px
- **Ort:** `src/legacy/App.jsx:15614-15629`; `src/styles.js:1833-1834`
- **Beleg:** `.seg2` bricht auf dem Handy um (`flex-wrap`, `nowrap` je Knopf). Sieben Reiter mit langen Wörtern („Material-Lage mit Verbrauch“) ergeben drei bis vier Zeilen Reiter über dem Inhalt (Schätzung aus dem CSS, nicht abgebildet).
- **Vorschlag:** wie bei `.seg2.wrap.ln-reiter` (`styles.js:2918`) waagerecht scrollen lassen.
- **Aufwand:** 0,25 T

### K3 · klein · Verlauf rechnet über alle Wochen, auch wenn nur 400 Treffer angezeigt werden
- **Ort:** `src/legacy/App.jsx:15483-15486`
- **Beleg:** `materialDokumentVerlauf(data.weeks, …)` läuft bei jeder Änderung von Blob oder Wochen über die gesamte Historie, die Anzeige kappt erst danach auf 400 Treffer. Das kostet Rechenzeit auf dem Handy, keinen Egress.
- **Vorschlag:** den Verlauf erst rechnen, wenn der Reiter „Verlauf“ offen ist (`seg==="verlauf"` als Bedingung im Memo).
- **Aufwand:** 0,1 T

## Ohne Befund geprüft

- **Rückwege:** Jede Tür hat ihr Gegenstück (`@rueckweg` in `repository.js:2726-2751`). Löschen verlangt einen Grund und prüft die Monatssperre (`repository.js:874-885`, `1168`).
- **Rechte:** Alle Schreib-Türen laufen durch `torWache("material")` (`repository.js:2801`). Die Lesung schreibt nicht mehr (R33, `repository.js:303`).
- **Doppelklick, F5 und Wiederholung:** `clientRequestId` bei „Artikel speichern“ (`App.jsx:15546-15548`); Serialisierung über `seriellesRepository`.
- **Offline:** Schreibungen laufen über `sSet` und dessen Warteschlange; was noch aussteht, wird beim Lesen wieder gezeigt (`storage.js:465-466`). Ein Fotoupload ohne Netz bei „Zurückbringen“ ist nicht geprüft.
- **Texte:** Alle sichtbaren Wörter sind deutsch und laufen über `tt()`; Fehlermeldungen der Türen sind deutsch („Grund der Löschung ist Pflicht“, „Nur die Materialverwaltung darf …“).
- **Demo gegen Prod:** `seedeDemoMaterial` läuft nur in den Demo-Zweigen (`App.jsx:1472`, `3008`); eine Funktion, die nur in der Demo existiert, habe ich nicht gefunden.
