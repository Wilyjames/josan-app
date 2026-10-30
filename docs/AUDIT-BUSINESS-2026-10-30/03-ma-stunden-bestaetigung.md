# Business-Audit 2026-10-30 · Bereich 03 · MA-Stunden und Bestätigung

K3-AUDIT-03 · Basis `ext/train-r363` @ `ad11ace5f` (Prod) · nur lesend, aus dem Code und einer lokalen Boot-Messung mit erfundenen Daten (boot-bank). Kein Prod- oder Staging-Zugriff.

## Kurzfassung

Ein Mitarbeiter kann in Prod seine Schichten bestätigen, ablehnen (mit Pflichtgrund) und als unsicher markieren. Er kann seine Ist-Zeiten melden und im Reiter „Stunden“ nachlesen, was die Lohnabrechnung rechnet. Die Einsatzleitung hat ihren Gegenschirm „Wer hat nicht bestätigt“: Erinnern, Erfassen in Vertretung (§3.4), WhatsApp-Rückmeldungen übernehmen, Rückgängig. Sackgassen und Knöpfe ohne Wirkung gibt es hier kaum. Bestätigungssperren sind auf der Karte erklärt („noch nicht freigegeben“, „vorbei“). Der Monatsabschluss leitet eine späte Ist-Korrektur in eine Klärung beim Lohnbüro um.

Die Schwächen liegen in **dem, was die Zahlen sagen**, und in **dem, was der Mitarbeiter sieht und liest**:

1. Der Reiter „Stunden“ zählt **bestätigte künftige Schichten als geleistete Stunden**. Das betrifft die Monatszahl, „Gesamt“, die Tagesliste und das Stundenkonto. Das Stundenkonto rechnet außerdem Soll nur für Wochen mit Einsatz.
2. Die **Ist-Meldung zeigt immer „gespeichert“**: Das Speicherergebnis wird nicht abgewartet. Auch bei einer Absage (Eintrag geprüft, Monat gesperrt, Netz) gehen ein Verlaufs-Eintrag und eine Glocke an die Einsatzleitung. Der Knopf „Zeiten erfassen“ steht auch auf einem geprüften Eintrag.
3. Laut Server-Regeln liest die Mitarbeiter-Sitzung **`state:conf2` (alle Bestätigungen samt Ablehnungsgründen) und `state:ist` (alle Ist-Zeiten) ungefiltert**. Die r35-Projektion „MA sieht nur sich selbst“ erfasst diese beiden Schlüssel nicht. Jeder Klick auf „Bestätigen“ liest und schreibt das ganze `state:conf2`.

Boot: Der Mitarbeiter ist lokal auf Desktop in ≈ 3,8 s bedienbar, auf 390 px mit CPU ×4 und 150 ms RTT in **≈ 5,3 s** (Median). Der schlanke Einstieg `ma_schlank` ist in Prod **aus**.

## Urteil

**Mit Einschränkungen.** Die tägliche Arbeit (bestätigen, Ist melden, Stunden nachlesen) ist vollständig möglich. Die Stundenzahlen im Reiter „Stunden“ sind für den Mitarbeiter aber irreführend (Zukunft zählt mit, Stundenkonto). Die Ist-Meldung kann Erfolg melden, wo nichts gespeichert wurde. Der Mitarbeiter-Boot auf dem Telefon liegt über 5 s.

## Geschwindigkeit

Lokal gemessen mit `scripts/k4/boot-messung.mjs` auf der boot-bank (erfundene Welt, nur localhost, 0 fremde Anfragen). Aufruf: `--rollen mitarbeiter,einsatzleiter --geraete desktop,390 --laeufe 2 --bloecke vor`. Je Gruppe 1 verworfener Vorlauf und 3 gezählte Läufe. Bank-Standard: 150 ms RTT, 1,5 MB/s, auf 390 px CPU ×4. Gebaut wie Prod, `ma_schlank` aus. „Boot“ heißt: ab `page.goto` bis Menü da und kein „Lädt …“ mehr.

| Rolle | Gerät | Maske | Login → bedienbar | Boot kalt (Median, min–max) | Boot warm | JS gz | Supabase-Anfragen / KB gz | Lange Tasks |
|---|---|---|---|---|---|---|---|---|
| Mitarbeiter | Desktop 1280 | 1,1 s | 2,5 s | **3,8 s** (3,8–4,0) | ≈ 2,5 s *(Schätzung)* | 2044 KB | 37 / 54 KB, 7 Wellen | 78 ms |
| Mitarbeiter | 390 px, CPU ×4 | 1,3 s | 3,6 s | **5,3 s** (5,3–5,6) 🔴 | ≈ 4,0 s *(Schätzung)* | 2044 KB | 37 / 54 KB, 9 Wellen | 1,4 s |
| Einsatzleiter | Desktop 1280 | 1,1 s | 1,6 s | **4,0 s** (4,0–4,1) | ≈ 2,7 s *(Schätzung)* | 1967 KB | 23 / 77 KB, 5 Wellen | 440 ms |
| Einsatzleiter | 390 px, CPU ×4 | 1,8 s | 2,3 s | **5,2 s** (5,2–5,5) 🔴 | ≈ 3,9 s *(Schätzung)* | 1964 KB | 21 / 76 KB, 5 Wellen | 1,7 s |

**Warm** misst die Bank nicht (sie startet jeden Lauf mit leerem Kontext, ohne Cache und ohne Service Worker). Die Schätzung zieht von der kalten Zeit die Übertragung der ≈ 2 MB statischen JS ab (≈ 1,3 s bei 1,5 MB/s). Rechenzeit und Supabase-Wellen bleiben. Das ist **geschätzt, nicht gemessen**.

**Erste Interaktion** (aus dem Code geschätzt, nicht gemessen):
- Reiter „Stunden“ öffnen: Die Stunden kommen aus `data` im Speicher und erscheinen sofort. Der Urlaubsblock liest zwei KV-Schlüssel nach (`state:antraege`, `state:buero`), ≈ 1–2 RTT, also ≈ 0,2–0,4 s.
- „Bestätigen“: Die Marke erscheint sofort (r34-b4, optimistische Antwort). Das Speichern selbst kostet `sGet state:conf` + `sGet state:conf2` + `sSet state:conf2`, ≈ 2–3 RTT plus ganzes Objekt, siehe Befund H3.
- „Zeiten erfassen → speichern“: `abschlussRepository.istGeschlossen`, danach eine Zeitbefund-Schreibung, ≈ 2 RTT. Der Erfolgs-Toast kommt aber vorher, siehe Befund H2.

Der schlanke MA-Einstieg (`src/ma/MaSchlank.jsx`, Schalter `ma_schlank`) ist laut `src/lib/maSchlank.js:3` in **Prod AUS**. Die Messung oben ist also der Prod-Weg.

## Befunde

**blockierend 0 · hoch 3 · mittel 4 · klein 5.** Aufwand: S ≤ ½ Tag, M ≤ 2 Tage, L mehr.

### H1 · hoch · „Stunden“ zählt künftige Schichten als geleistet
- **Ort:** `src/legacy/App.jsx:21239` (`all`), dazu `:21245` (Monat), `:21253` (Tag-Liste), `:21347` (Stundenkonto).
- **Beleg:** `all` filtert nur `e.date && e.wirk.zaehlt`, ohne „Datum ≤ heute“. Eine bestätigte Schicht am 28. des Monats steht am 5. also schon in „NETTO-ARBEITSSTUNDEN · <Monat>“, in „Gesamt“ und im Stundenkonto. Die Tag-Liste sortiert absteigend und schneidet bei 21 ab: Künftige Tage stehen oben und schieben die geleisteten Tage hinaus. Der Untertitel sagt aber „Deine Ist-Zeiten, wie die Lohnabrechnung sie rechnet“.
- **Vorschlag:** Geleistet = bis gestern bzw. bis Schichtende. Künftige Stunden getrennt als „geplant“ zeigen (eigene Zeile oder graue Chips). Stundenkonto nur über vergangene Wochen. Eine Bank mit einer bestätigten Schicht in der Zukunft.
- **Aufwand:** S.

### H2 · hoch · Ist-Meldung meldet Erfolg vor dem Ergebnis und alarmiert auch bei Absage
- **Ort:** `src/legacy/App.jsx:20613` (`setIst(...)` ohne `await`), `:20614–20625` (Verlauf und Glocke), `:20626` (Toast), `:21101` („Zeiten erfassen“ ohne Prüfung auf `geprueft`). Die Tür: `src/modules/zeitbefund/maRecht.js` (`ZEIT_MA_GEPRUEFT`).
- **Beleg:** `setIst` gibt eine Zusage zurück (`App.jsx:2058`: `true/false`, bei Absage `zbFehlschlag` mit Fehler-Toast). `saveIst` wartet sie nicht ab. Sofort folgen „Ist-Zeit gespeichert“, eine Verlaufszeile `ist_gemeldet` und bei Abweichung eine Glocke `ist_abweichung` an `dispo:einsatzleiter`. Das passiert auch, wenn die Tür danach ablehnt: vom Lohn-Manager geprüfte Zelle, fremde Zelle, Monatssperre am Server, Netz. Auf einem geprüften Eintrag ist „Zeiten erfassen“ trotzdem klickbar. Der Mitarbeiter sieht dann erst Grün, dann Rot, und die Einsatzleitung hat eine Glocke für eine Meldung, die es nicht gibt.
- **Vorschlag:** `const ok = await setIst(...)`. Verlauf, Glocke und Erfolgs-Toast nur bei `ok`. Auf einer Zelle mit `geprueft` den Knopf durch den Satz `ZEIT_MA_GEPRUEFT` ersetzen (Lesemodus mit Grund, wie W3 bei der Bestätigung).
- **Aufwand:** S.

### H3 · hoch · Mitarbeiter liest alle Bestätigungen; jeder Klick bewegt das ganze `state:conf2`
- **Ort:** `src/modules/bestaetigung/repository.js:172` (lesen `state:conf` + `state:conf2`) und `:198` (`sSet(CONF2_KEY, { ...conf2, … })`). Serverseitig: `supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql` (`app_state_lesbar` endet auf `else true`), `20261029180600_r35_ma_nur_eigene_zeilen.sql:900–945` (Projektoren nur für plan:week, msgs, material, anwesen, ln, psaq, fahrgemeinschaften, antraege, stammdaten, fuhrpark) und `20261027080000_w4_kv_spiegel_bestaetigungen_material.sql:66` (Tabellen-Policy = `app_state_lesbar(quelle)`).
- **Beleg:** Für `state:conf2` gibt es weder eine Zeile in der Lesematrix noch eine `ma`-Projektion. Die MA-Sitzung bekommt also alle Einträge `<woche>_<name>` mit Status, Ablehnungsgrund und Vertretungsgrund aller Kollegen. Die Boot-Messung zeigt `state:conf2` in der gebündelten Lesung des MA-Boots. Dazu schreibt jede Antwort das ganze Objekt zurück: Egress und Kollisionsrisiko wachsen mit Belegschaft × Wochen. Die Schreibregel `endet:_{name}` sichert nur das Schreiben. *Nur aus dem Code, nicht auf Staging nachgemessen. Bitte mit Bereich 38 (RLS) abgleichen.*
- **Vorschlag:** Einen r35-Projektor `conf2` (eigene Schlüssel `*_<eigener Name>`, für den Sakra ggf. sein Team nur mit `st`) nach dem Muster `antraege`. Mittelfristig eine Zeile je Antwort (RPC `schicht_bestaetigen` liegt schon da, `repository.js:306`) statt Gesamtobjekt.
- **Aufwand:** M.

### M1 · mittel · Stundenkonto: Soll nur für Wochen mit Einsatz, Abwesenheit ohne Gutschrift
- **Ort:** `src/modules/lohn/vertragsWochen.js:57` (`tags` = Wochen der Einsätze), `src/legacy/App.jsx:21347–21349`.
- **Beleg:** Das Soll summiert Vertragsstunden nur über Wochen, in denen der Mitarbeiter mindestens einen Einsatz hat. Eine Woche Urlaub oder Krank fällt ganz heraus. Eine Woche mit einem Urlaubstag und vier Schichten zählt 40 h Soll gegen 32 h Ist, und das Konto zeigt −8 h. Urlaub, Krank und Feiertag werden nicht gutgeschrieben. Dazu kommt H1 (Zukunft).
- **Vorschlag:** Soll je Arbeitstag im Zeitraum, mit Gutschrift für genehmigte Abwesenheit und Feiertage aus derselben Quelle wie der Nachweis (`belegteTageAusFakten`). Zeitraum ausschreiben (z. B. „seit 01.01.“). Bis dahin klar als „Schätzung“ kennzeichnen.
- **Aufwand:** M.

### M2 · mittel · MA-Boot auf dem Telefon über 5 s, schlanker Einstieg in Prod aus
- **Ort:** `src/lib/maSchlank.js:3` (Prod AUS), `src/ma/MaSchlank.jsx`.
- **Beleg:** 390 px / CPU ×4 / 150 ms RTT: Median 5,3 s (5,3–5,6), 2044 KB JS gz, 1,4 s lange Tasks. Der Mitarbeiter lädt dieselben ≈ 2 MB wie die Disposition. EXT-52 hat auf Slow 4G 14,4 s kalt gemessen (`MaSchlank.jsx:6–8`).
- **Vorschlag:** `ma_schlank` nach dem Staging-Lauf in Prod einschalten (Inhaber-Entscheid, Schalter, kein Code). Danach den Stunden-Reiter als eigenen kleinen Chunk prüfen.
- **Aufwand:** S (Schalter) / M (Chunk).

### M3 · mittel · „Genommen“ beim Mitarbeiter ohne Büro-Tage, n°235 greift nicht
- **Ort:** `src/legacy/App.jsx:21233` (`sGet("state:buero",[])`), Server `app_state_ist_lohn` (`20260813120000_app_state_lohn_rollen.sql:76–82`, weiter gültig in `app_state_lesbar`).
- **Beleg:** `state:buero` ist ein Lohn-Schlüssel und für die MA-Sitzung ohne `lohn.select` nicht lesbar. Der Mitarbeiter bekommt also `[]`. Ein Urlaubstag, den ein Bürotag verdrängt hat, zählt bei ihm weiter als genommen, im Nachweis nicht. Genau das sollte n°235 schließen („die gleichen Quellen wie der Nachweis“). Zusätzlich eine abgelehnte Lesung je Öffnen.
- **Vorschlag:** Eine kleine Projektion „eigene Bürotage (nur Datum und Art)“ für die MA-Sitzung, oder den belegten Wert serverseitig ins eigene `urlaubKonto` schreiben. Lesung von `state:buero` im MA-Pfad entfernen.
- **Aufwand:** S–M.

### M4 · mittel · „Gesamt“ und Wochenliste haben keinen festen Zeitraum
- **Ort:** `src/legacy/App.jsx:1517` (`wochenFenster`, −240/+420 Tage), `:1723` (volles Index-Nachladen), `:21242` (`qNet`).
- **Beleg:** „Gesamt“, die Wochenliste und das Stundenkonto summieren, was gerade in `data.weeks` liegt. Beim Start ist das das Fenster von −240 bis +420 Tagen. Nach einem vollen Nachladen (z. B. bei `visibilitychange`) sind es alle Wochen. Die Zahl kann also ohne neue Arbeit springen, und ein Zeitraum steht nirgends.
- **Vorschlag:** Festen Bezug setzen (laufendes Jahr oder letzte 12 Wochen) und ihn im Titel nennen.
- **Aufwand:** S.

### K1 · klein · Ist-Eingabe öffnet auf dem Telefon die Buchstaben-Tastatur
- **Ort:** `src/legacy/App.jsx:21107–21108`.
- **Beleg:** `<input className="inp cell w-zeit num">` hat weder `inputMode` noch `type="time"`. Auf 390 px kommt die Volltastatur für „07:00“, und Fehleingaben enden in „Zeiten im Format HH:MM“.
- **Vorschlag:** `inputMode="numeric"` plus Doppelpunkt-Hilfe, oder `type="time"`.
- **Aufwand:** S.

### K2 · klein · „Noch unsicher“ ist hinter „Ablehnen“ versteckt
- **Ort:** `src/modules/bestaetigung/components/SchichtBestaetigung.jsx:145` und `:167`.
- **Beleg:** Der dritte Zustand (`pendeln`) wird erst sichtbar, wenn man „✕ Ablehnen“ öffnet. Wer unsicher ist, muss also erst den Ablehnen-Weg nehmen.
- **Vorschlag:** „⏳ Noch unsicher“ als eigenen, leisen Knopf in die Zeile neben Bestätigen und Ablehnen setzen.
- **Aufwand:** S.

### K3 · klein · Der Stunden-Reiter hat keinen Weg zur Korrektur
- **Ort:** `src/legacy/App.jsx:21267` (Abschnitt VERLAUF), Erfassung nur im Plan (`:21101`).
- **Beleg:** Wer in „Stunden“ eine falsche Zahl sieht, muss selbst zu „Plan“, zur richtigen Woche und zur richtigen Schicht finden, um „Zeiten erfassen“ zu öffnen. Die Zeilen sind nicht klickbar.
- **Vorschlag:** Tageszeile klickbar machen und mit `setSchichtZiel` in den Plan springen (dieselbe Tür wie bei Glocke und Mappe).
- **Aufwand:** S.

### K4 · klein · Ist-Meldung ohne Datum und ohne Plausibilität
- **Ort:** `src/legacy/App.jsx:20584` (`netMinutes(von,bis)` ohne `datum`).
- **Beleg:** Ohne Datum rechnet `netMinutes` (`src/lib/lohn.js:927`) eine Nachtschicht bei der Zeitumstellung um 60 min falsch, und die Toleranz gegen `e.net` kippt. „00:00–00:00“ (0 h) und 20-h-Spannen werden ohne Rückfrage angenommen.
- **Vorschlag:** `netMinutes(von,bis,dd)`. Bei 0 h oder mehr als 13 h nachfragen.
- **Aufwand:** S.

### K5 · klein · Offline sagt der Toast „bestätigt“ bzw. „gespeichert“
- **Ort:** `src/legacy/App.jsx:20716` (Bestätigen), `:20626` (Ist).
- **Beleg:** Ohne Netz landet die Schreibung in der Warteschlange (storage `ausstand`), und der Toast sagt trotzdem „Schicht bestätigt ✓“. Die `OfflineLeiste` (`App.jsx:3150`) zeigt den Ausstand zwar, aber oben und getrennt.
- **Vorschlag:** Bei ausstehender Schreibung „Gespeichert, wird gesendet, sobald Netz da ist“.
- **Aufwand:** S.

## Datenfluss je Schirm (aus dem Code)

| Schirm | Liest | Schreibt | Egress je Öffnen bzw. Geste |
|---|---|---|---|
| MA · Stunden (`MaStunden`) | `data.weeks` (schon geladen), Zeitbefund (`befund`), `useVerwaltung` → `state:verwaltung` (eigene Projektion), `state:antraege` (eigene Projektion), `state:buero` (abgelehnt, siehe M3) | nichts | 2 KV-Lesungen je Öffnen und bei Änderung von `urlaubKonto`, klein |
| MA · Plan, Schichtkarte (`SchichtBestaetigung`) | `state:conf` + `state:conf2` ganz (H3) | `state:conf2` ganz, bei Ablehnung zusätzlich `state:msgs` (Liste); Verlauf | wächst mit Belegschaft × Wochen |
| MA · Plan, Ganze Woche (`GanzeWocheLeiste`) | wie oben | `state:conf2` einmal für alle fälligen | wie oben |
| MA · Plan, Ist-Zeit (`saveIst`) | `abschlussRepository.istGeschlossen` | Zeitbefund-Tür `istDurchZeitbefund` (eine Zelle; sonst ganzes `state:ist`), Verlauf, Glocke | klein, außer im Rückfall ganzes `state:ist` |
| Einsatzleitung · Wer hat nicht bestätigt (`UnbestaetigtBoard`) | `state:conf2`, `state:warueck`, `state:planungsfaelle`, `state:erinner` | `state:conf2` (Vertretung), `state:erinner`, `state:warueck` | ganze Schlüssel je Geste |

Das Backend der Bestätigung ist fest `kv` (`repository.js:94–101`). Der Tabellen-Weg (RPC `schicht_bestaetigen`, `woche_bestaetigen`) ist vorhanden, aber nicht verdrahtet.

## Geprüft ohne Befund

- Bestätigungssperren sind auf der Karte erklärt (`SPERRE.plan`, `SPERRE.vorbei`), und die Tür prüft dieselbe Regel (`antworte`, `wocheOk`: `wocheFreigegeben`).
- Ablehnen nur mit Grund, in der Karte und im Glocken-Dialog. Doppelklick-Sperre (n°118) für Einzel- und Wochenbestätigung.
- Nachträgliche Bestätigung nur durch die Einsatzleitung (§3.4, `selbstAntwortErlaubt`, `rueckwirkendeFaellige`), auf der Karte sichtbar mit Name und Grund („in Vertretung“).
- „Uhrzeit geändert“ bleibt stehen, bis „Verstanden“ geklickt ist (EXT-02b).
- Monat abgeschlossen → die Ist-Korrektur wird zur Klärung beim Lohnbüro mit Pflichtgrund und Glocke an `dispo:lohn`.
- Nur-Ansicht (`viewAs`): alle Gesten gesperrt, mit Satz.
- Übertrag „gilt bis 31.03.“ stimmt mit der Logik überein (`uebertragVerfaelltAm` = 01.04., Entscheid R3.2).
- Leere Zustände in „Stunden“ haben Texte („Noch keine Einsätze.“, „Noch keine Wochen geplant.“). Alle sichtbaren Texte sind Deutsch.
