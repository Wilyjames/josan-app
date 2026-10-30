# 05 · Disposition und Wochenplan — Business-Audit 30.10.2026

Basis: `ext/train-r363` @ `ad11ace5f` (Prod). Nur lesend: Code, Migrationen und eine lokale Boot-Messung mit erfundenen Daten (boot-bank). Kein Prod- oder Staging-Zugriff.
Betroffene Rollen: Einsatzleiter, Geschäftsführung (chefin) und Administrator (master) **schreiben** den Plan (`DISPO_PLAN_SCHREIBT`, `src/lib/roles.js:922`). Der Teamleiter und elf weitere Profile **lesen** ihn nur.

## Kurzfassung

Die tägliche Disposition ist vollständig in der App möglich: Woche anlegen und kopieren, Kästen, Schichten und Mitarbeiter setzen, Ersatzkette, Konflikte, Präsenz „wer plant gerade“ und „Plan an alle senden“.
- Die Einplan-Prüfung (`darfEingeplantWerden`) deckt Abwesenheit, Schulung, Verfügbarkeit und Dokumente ab. Sie greift auch beim Kopieren einer Woche, am Zieltag.
- Der Ruhezeit-Radar (unter 11 h) warnt.
- Nur-Lese-Rollen sehen den Plan gesperrt. Offline-Eingaben gehen in die Outbox.

Es gibt keinen fehlenden Schirm und keine Sackgasse im Kernablauf. Die Schwächen liegen woanders:
1. **„Woche anlegen“ und „Woche kopieren“ schreiben alle geladenen Wochen neu.** Jeder Aufruf erhöht serverseitig die Version, auch ohne Änderung. Jeder offene Browser liest dann alles nach. Das kostet Zeit, verursacht viel Egress und kann zu Kollisionsmeldungen über fremde Wochen führen.
2. **Der Boot auf 390 px liegt kalt bei 6,1–6,4 s**, über dem Ziel von 5 s. Lange Tasks dauern 2,3–2,6 s. Kein Dispo-Profil landet direkt im Wochenplan.
3. **Die Doppelbuchungs-Warnung und die Ersatz-Vorschläge zählen nur „gemeldet“, nicht „abgerechnet als“.** Ein bereits eingesetzter Ersatzmann gilt dadurch als frei.

## Urteil

**Mit Einschränkungen.** Ein Einsatzleiter kann seine Woche vollständig planen und versenden. Schnell ist das auf dem Telefon nicht (Boot über 6 s). Das Anlegen und Kopieren von Wochen skaliert schlecht mit der Zahl der geladenen Wochen. Und ein Randfall (Ersatz über „abgerechnet als“) kann zu einer Doppelbuchung führen, die bis in den Lohn reicht.

## Geschwindigkeit

Gemessen mit `scripts/k4/boot-messung.mjs --laeufe 2 --bloecke vor`, lokal. Netzmodell: RTT 150 ms, 1,5 MB/s, 6 Verbindungen; 390 px mit CPU ×4. Welt der boot-bank mit 17 Wochen. **Kalt** heißt: neuer Kontext, kein Cache, kein Service Worker. Angegeben ist der Median der gezählten Läufe, der erste Lauf je Rolle und Gerät ist verworfen. Fremdlast lag unter 0,25 Kernen.

| Rolle | Gerät | Maske ms | Login→ ms | Boot bis bedienbar (Median, Spanne) | JS gz KB | Supabase-Req / KB | Lange Tasks ms | Warm (Schätzung*) |
|---|---|---|---|---|---|---|---|---|
| master | Desktop | 1137 | 1653 | **4095** (4095–4118) | 1967 | 22 / 77 | 626 | ~1,5–2 s |
| einsatzleiter | Desktop | 1126 | 1635 | **4243** (4243–4553) | 1967 | 23 / 77 | 597 | ~1,5–2 s |
| teamleiter | Desktop | 1140 | 1665 | **4224** (4224–4255) | 1967 | 23 / 77 | 671 | ~1,5–2 s |
| chefin | Desktop | 1133 | 1661 | **4155** (4155–4384) | 1964 | 20 / 76 | 723 | ~1,5–2 s |
| master | 390 px | 1851 | 2910 | **6103** (6103–6422) | 1964 | 20 / 76 | 2344 | ~3–3,5 s |
| einsatzleiter | 390 px | 1399 | 2883 | **6412** (6412–6417) | 1964 | 21 / 76 | 2262 | ~3–3,5 s |
| teamleiter | 390 px | 1930 | 2860 | **6307** (6307–6417) | 1964 | 21 / 76 | 2407 | ~3–3,5 s |
| chefin | 390 px | 1807 | 2895 | **6445** (6445–6734) | 1964 | 20 / 76 | 2638 | ~3–3,5 s |

\* **Warm ist nicht gemessen.** `boot-zeit.mjs` misst nur kalt. Die Schätzung geht davon aus, dass der Service Worker bzw. der HTTP-Cache die JS-Last von rund 1,96 MB gz trägt. Übrig bleiben dann etwa 77 KB Supabase in 5 Wellen à 150 ms RTT, plus Parsen und Ausführen. Auf 390 px dominieren die langen Tasks (CPU ×4), deshalb bleibt die Schätzung dort bei rund 3 s.

**Erste Interaktion „Wochenplan öffnen“ (Schätzung, nicht gemessen):** `boot-zeit --ansichten` kennt nur `lohnmonat` und `kraftstoff`. `PlanEdit` liegt im App-Chunk (bereits geladen). Nachgeladen wird `PlanungsPanel` mit 12 KB gz, also ein Roundtrip. Dazu kommen das Rendern der Woche und der erste Präsenz-Takt (2 KV-Zugriffe). Geschätzt sind das ≤ 0,5 s auf dem Desktop und etwa 1–1,5 s auf 390 px.

**Landeplatz:** Der Einsatzleiter landet im `cockpit`, der Teamleiter in `koord`, die GF in `gfcockpit` und der Admin in `datencenter` (`src/lib/roles.js:617`). Zum Wochenplan braucht es also immer einen Klick mehr.

## Befunde

Zählung: **blockierend 0 · hoch 2 · mittel 4 · klein 3**

### H1 · hoch — „Woche anlegen“ und „Woche kopieren“ schreiben ALLE geladenen Wochen neu und erhöhen jede Version

- **Ort:** `src/legacy/App.jsx:2284-2294` (`persistAll`), aufgerufen von `addWeek` (`App.jsx:2614`) und `copyWeek` (`App.jsx:2713`). Ebenso aus dem Quartal (`App.jsx:5732`). Server: `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:463-473`.
- **Beleg:** `persistAll` ruft `planungRepository.writeWeek` für jede Woche in `d.weeks` auf. Das Startfenster reicht von −240 bis +420 Tagen, nachgeladene Archive kommen hinzu. Danach folgen `writeIndex` und `stammdatenSchreiben`.
  - Im Tabellenmodus läuft jeder Aufruf über die RPC `plan_woche_schreiben`. Sie setzt `version = version + 1` ohne Prüfung auf eine Änderung und gibt die ganze Woche zurück. Danach folgt eine volle KV-Kopie (`planung.js:559-565`).
  - Eine neue Woche kostet damit N serielle RPCs, N volle Wochen als Egress und N Versionssprünge. Diese lösen bei jedem offenen Browser ein Nachlesen aus (siehe M3).
  - Eine Kollision auf einer fremden, alten Woche erscheint als „Nicht gespeichert: Wochenplan KW…“, obwohl die neue Woche korrekt ist.
- **Vorschlag:** Für `addWeek` und `copyWeek` nur die neue Woche, `plan:index` und, wenn überhaupt geändert, die Stammdaten schreiben. Die RPC sollte bei unveränderter Struktur und unveränderten Zeilen kein `version + 1` machen.
- **Aufwand:** S (½ Tag mit Bank: „anlegen schreibt 1 Woche“).

### H2 · hoch — Boot auf 390 px kalt über 6 s, Wochenplan einen Klick weiter

- **Ort:** Messung oben. Bundle: `dist/assets/geteilt-*.js` mit 1137 KB gz und `App-*.js` mit 392 KB gz, zusammen 1964 KB gz bis bedienbar. Landeplätze: `src/lib/roles.js:617` (`DROLE_START`).
- **Beleg:** Alle vier Dispo-Profile liegen auf 390 px bei 6103–6445 ms (Bank-Schwelle 5000 ms verfehlt, Bank-Exit 1). Die langen Tasks dauern 2262–2638 ms. Auf dem Desktop liegen alle zwischen 4,1 und 4,3 s, also knapp unter dem Ziel.
- **Vorschlag:**
  - Die Ladewelle aufteilen (Bereich 34: `geteilt` zerlegen, Excel- und PDF-Teile nicht im Boot).
  - Für den Einsatzleiter auf dem Telefon ein direkter Einstieg in „Plan“ der laufenden Woche, als Option im Profil. Das ist eine Entscheidung des Inhabers, da `DROLE_START` Wortlaut ist.
- **Aufwand:** M–L (Bundle). Einstieg: XS nach Entscheidung.

### M1 · mittel — Doppelbuchung und Ersatz-Vorschläge sehen „abgerechnet als“ nicht

- **Ort:** `src/legacy/App.jsx:7779` (`dayCount` aus `e.gm`), `App.jsx:10109` (Chip „doppelt“ nur bei `pd.gemeldet`), `App.jsx:10161` (Ersatzliste filtert über `dayCount`). Zum Vergleich `src/lib/woche.js:799-813`: Die wirksame Person ist `name = ab || gm`.
- **Beleg:** Der Tageszähler zählt nur `gemeldet`. Wer an diesem Tag als „abgerechnet als“ (Ersatz) in Kasten A steht, gilt in Kasten B als frei. Er wird als Ersatz vorgeschlagen, und eine zweite Einplanung zeigt keinen „doppelt“-Chip. Über `ab || gm` landen dann beide Einsätze in Bestätigung und Lohn.
- **Vorschlag:** `dayCount` und `dayWo` aus `e.name` (wirksame Person) bilden. Den Chip auf `effektiveZelle(pd).name` prüfen. Dazu eine Bank: „Ersatz in A ist in B nicht frei“.
- **Aufwand:** S.

### M2 · mittel — Zwei Rechte-Autoritäten für denselben Plan: planen ja, senden nein (oder umgekehrt)

- **Ort:** `src/legacy/App.jsx:7565` (`nurLesen = !darfSchreiben("plan", drole, schreibRechte)`, mit Stammdaten-Überschreibung „SCHREIBRECHTE“) gegenüber `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:32` (`hatRecht("schreiben.plan", drole)`, Tabelle `role_permissions`).
- **Beleg:** Gibt der Administrator einem Profil, etwa dem Teamleiter, das Plan-Schreiben über die Stammdaten, kann es planen. Die Zeile „Plan senden“ fehlt ihm aber kommentarlos, weil `role_permissions` es nicht kennt. Umgekehrt kann ein in `role_permissions` berechtigtes Profil senden, obwohl die Tabelle für es gesperrt ist.
- **Vorschlag:** Eine Quelle wählen (Entscheidung Koordinator) und beide Stellen daraus lesen lassen. Mindestens: Fehlt das Senderecht, sagt die Zeile das.
- **Aufwand:** S.

### M3 · mittel — Jede Änderung an `plan:index` lässt jeden offenen Browser den ganzen Index nachlesen

- **Ort:** `src/legacy/App.jsx:1722-1724`.
- **Beleg:** Bei `keys.has("plan:index")` liest jeder Client `listWeeks()` und dann **jede** Woche des Index per `readWeek`, in Wellen zu 6. Das schließt Archivwochen außerhalb des Startfensters ein.
  - `addWeek` und `copyWeek` schreiben `plan:index` immer. Zusammen mit H1 (alle Versionen erhöht) fällt der Versions-Schutz von `sGet` (`VERSIONS_GEPRUEFT`, `storage.js:447`) weg.
  - Der Egress ist nicht gemessen. Schätzung: Anzahl offener Dispo- und MA-Sitzungen × Wochen im Index × Wochengröße, je angelegter Woche.
- **Vorschlag:** Nur neue oder entfernte Tags lesen (Differenz alter und neuer Index). Bestehende Wochen über ihre eigene Version.
- **Aufwand:** M. Messung: Bereich 33.

### M4 · mittel — „Plan an alle senden“ schreibt die ganze Mitteilungsliste als einen Blob

- **Ort:** `src/modules/einsatzsteuerung/planSenden.js:216` → `setMsgs` → `src/legacy/App.jsx:1965` (`spiegelSchreiben("state:msgs", n)`). Gelesen wird beim Refresh in `App.jsx:1772`.
- **Beleg:** Jede Sendung hängt N Mitteilungen an und schreibt `state:msgs` vollständig. Eine Kürzung der Liste habe ich im Code nicht gefunden. Der Egress beim Schreiben und Nachlesen wächst daher mit der ganzen Historie, und zwar für alle Rollen, die `state:msgs` laden.
- **Vorschlag:** Mitteilungen je Empfänger oder in eine Tabelle (wie `notifv2` mit `sendeAlle`). Mindestens eine Aufbewahrungsgrenze.
- **Aufwand:** M.

### K1 · klein — Präsenz-Takt auch für Nur-Leser und im Hintergrund-Tab

- **Ort:** `src/legacy/App.jsx:7059-7069`, `src/data/repositories/planung.js:1109` und `planung.js:1172`.
- **Beleg:** Alle 30 s laufen `praesenzSetzen` und `praesenzLesen` für jedes Profil mit Sicht `plan` (15 Profile). Bei Nur-Lesern ist das Setzen still, das Lesen bleibt. Ohne offenen Kasten macht `praesenzSetzen` intern ein `praesenzVerlassen` mit `sGet`. Das ergibt rund 2 KV-Zugriffe je 30 s je Tab, also etwa 1 900 je 8-h-Tab. Bei `visibilitychange` gibt es keine Pause.
- **Vorschlag:** Den Takt nur für Schreibende starten und bei `document.hidden` pausieren.
- **Aufwand:** XS.

### K2 · klein — Erfolgs-Toast vor dem Speichern

- **Ort:** `src/modules/einsatzsteuerung/planSenden.js:216-221`.
- **Beleg:** „Plan an N Mitarbeiter gesendet (In-App-Mitteilung)“ erscheint direkt nach `setMsgs`, bevor `state:msgs` geschrieben ist. Scheitert das Schreiben (offline ohne Outbox-Erfolg oder Kollision), sieht der Einsatzleiter zwei widersprüchliche Meldungen. Der Text steht außerdem ohne `tt()`. Er ist deutsch, aber nicht in der Übersetzung.
- **Vorschlag:** Den Toast nach der bestätigten Schreibung zeigen, sonst „Wird gesendet …“.
- **Aufwand:** XS.

### K3 · klein — Leerer Mandant: Hinweis „Woche anlegen“ nur für den Administrator

- **Ort:** `src/legacy/App.jsx:5715` (`!data.weeks.length && istAdmin(drole)`).
- **Beleg:** Der Einsatzleiter darf planen und landet im `cockpit`. Ohne Woche sieht er dort keinen Hinweis. Erst unter „Plan“ erscheint das Formular „Noch keine Woche vorhanden“ (`App.jsx:7761`).
- **Vorschlag:** Die Bedingung auf `darfSchreiben("plan", drole, …)` stellen.
- **Aufwand:** XS.

## Geprüft ohne Befund

- **Rechte:** Der Teamleiter ist nur Leser (`roles.js:922`, Ordre vom 24.10). Der Plan zeigt `nurLesen`, das Senden fehlt (`PlanSendenKnopf.jsx:32`), und `writeWeek` prüft `planRechtFehler` vor dem Speichern (`planung.js:908-913`).
- **Einplan-Prüfung:** Abwesenheit, Schulung, Verfügbarkeit, Dokumente und unbekannter Name werden geprüft (`einsatzsteuerung/logic.js:434ff`). Die Wochenkopie prüft jeden Namen am Zieltag. Abgelehnte Namen werden genannt, der Posten bleibt offen (`App.jsx:2666ff`).
- **Wochenkopie:** `rechnr`, `shareId`, `ln`/`lo`/`re` und `status` werden geleert. Die Jahresgrenze 2000–2099 ist begründet.
- **Ruhezeit:** Unter 11 h erscheint ein Chip mit Bezug auf ArbZG §5 (`woche.js:1101`).
- **Speichern:** Debounce über `saveWeekDebounced`, „letzter Atem“ bei `pagehide` (`planung.js` `vormerkenWeek`), Kollisionen werden mit Namen gemeldet (`App.jsx:1914-1939`).
- **Senden:** „Plan an alle senden“ schickt nur an Empfänger ohne aktuellen Plan (`nurNeue`). Mitarbeiter ohne Akte werden genannt. Ein zweiter Klick ist gesperrt (`planSenden.js:197-199`).
- **Texte:** In den geprüften Schirmen sind die sichtbaren Texte deutsch.

## Nicht geprüft / Grenzen

- Warm-Boot und „Wochenplan öffnen“ sind geschätzt (siehe oben), nicht gemessen.
- Egress in echten Bytes: nur aus dem Code abgeleitet, keine Prod-Zahlen (Bereich 33).
- Die mobile Bedienung des Kastens auf 390 px wurde nicht interaktiv durchgespielt (Bereich 36).
