# EXT-32 · Audit 26.10 · Dateien / Chat / Notifications / Journal (P08 P09 P10 P11 P14 P15)

Basis `8b5fefa15` (train-r354). Zweig `fix/r355-audit-dateien`. Stand 28.10.2026.
Auftrag: Koordinator #38 6478985769 und #20 6479167889 (Punkt 5), P15 (a) nach #20 6479000394.

Die IDs folgen der Reihenfolge der Befunde (P01 = 5. Befund), so wie bei EXT-29 und EXT-30.

## Ergebnis je Befund

| Befund | Status | Was gebaut ist | Bank (ohne Fix → mit Fix) | vorher → nachher |
|---|---|---|---|---|
| P08 Namen ohne Blob | **gebaut** | RPC `app_state_datei_meta` (Migration `20261030390000`, SECURITY INVOKER). `dateiNamen` liest zuerst nur Metadaten. Was der Server nicht liefert, läuft über den W2-Weg. | `src/lib/__tests__/ext32-p08-namen-ohne-blob.test.js` 1 → 0; `src/__tests__/ext32/datei-meta-pglite.test.js` (16 Rollen) 1 → 0 | 10 Dateien: 2 Bündel-Lesungen mit 10 Data-URLs → 1 Metadaten-Aufruf, 0 Bytes Inhalt |
| P09 saveFile | **erledigt mit Beleg** (W2) | Kein Rücklesen mehr (Kopf statt Binary), Index gebündelt. Storage-Umzug → EXT-28. | W2-Bank, Mutationsprobe 1 → 0 | Binary-Rücklesen 1× → 0× |
| P10 Chat-Inbox | **gebaut, Schalter aus** | RPC `chat_faden_bilanz` (Migration `20261030390200`, SECURITY INVOKER). Der Server liefert Anzahl, Ungelesen, letzte Zeile und Archiv, keinen Fadeninhalt. | `src/modules/chat/__tests__/ext32-p10-p11-bilanz-am-server.test.js` 1 → 0; `src/__tests__/ext32/chat-faden-bilanz-pglite.test.js` (16 Rollen, Vergleich gegen `chatBilanz`) 1 → 0 | 400 Kandidaten: 7 Bündel-Lesungen ganzer Fäden → 2 Bilanz-Aufrufe, 0 Fäden; Posteingang identisch |
| P11 Unread-Zähler | **gebaut, Schalter aus** | Dieselbe RPC mit Dedup wie `zusammenLegen`. Das Badge liest den Faden nicht mehr. | wie P10 | Badge: Faden + Fragmente lesen → 1 Bilanz-Aufruf für alle Badges |
| P14 Notifications-Liste | **gebaut** (nicht sichtbar) | Erste Seite mit `count: "exact"`, die übrigen Seiten parallel, Ende beim Zähler. Ohne Zähler bleibt der alte Weg. | `src/modules/notifications/__tests__/ext32-p14-liste-seitenzaehlung.test.js` 1 → 0 | 1 772 Zeilen: 3 Requests nacheinander → 2 (1 + 1); Plafond 400: 6 nacheinander → 1 + 4 parallel |
| P15 (a) Journal | **gebaut** | Trigger `trg_39_eventlog_stand` (Migration `20261030390100`) führt `state:eventlog_stand` exakt und mit `server: true`. Sieht der Client das, lässt er sein PATCH weg. | `src/lib/__tests__/ext32-p15a-eventlog-stand-server.test.js` 1 → 0; `src/__tests__/ext32/eventlog-stand-pglite.test.js` (16 Rollen) 1 → 0 | `dual`: 3 Schreib-Requests je Ereignis → 2 |

Alles zusammen prüft `bash scripts/r355/ext32-mutationsprobe.sh`: W2-Fixes, EXT-32-Fixes und die Migrationen über `*_OHNE=1`.

## Schalter P10/P11

Der Schalter heißt `app_config.read_from["chat:bilanz"] = "server"` und ist standardmäßig **aus** (Regel 0 des Koordinators). Grund: Die heutige Bündel-Lesung frischt nebenbei den Offline-Spiegel jedes gelesenen Fadens auf, die Bilanz tut das nicht. Auf Staging wird er zum Retest eingeschaltet. Ist er aus, bleibt das Verhalten unverändert (Bank ④, W2-Bank grün).

Benannte Abweichung bei eingeschaltetem Schalter: Ein korruptes `messages` (kein Array) zählt beim Badge 0. Bisher wurden die Zeichen eines Strings gezählt. Bank ⑤ hält das fest.

## Rechte

Alle drei Migrationen sind rein additiv. Es gibt kein REVOKE auf Bestehendes und keine Policy-Änderung; das Manifest ergänzt nur Funktionen und Trigger.
- `app_state_datei_meta` und `chat_faden_bilanz` sind SECURITY INVOKER: Es gilt die RLS von `app_state`, genau wie bei einem GET. Bank: 16 Rollen, RPC-Ergebnis gleich direktem SELECT. anon ist ausgeschlossen.
- `eventlog_stand_nachfuehren` ist nur als Trigger erreichbar (kein EXECUTE für anon und authenticated). Der Zähler wird aus Scheiben abgeleitet, die eine erlaubte Schreibung gerade gesetzt hat.

## Prüfungen

- `npm run test:db`: 791/791. `node scripts/db-manifest.mjs vergleich`: 0 Abweichungen.
- `src/__tests__/lauf4` + `design.*` + 49 Chat-Dateien: 229 Dateien, 2602 Tests grün. `npm run build` grün.
- Mutationsprobe `scripts/r355/ext32-mutationsprobe.sh`: EXIT=0, 14/14 (6 W2, 8 EXT-32).
- Gezielt: 92 Dateien Verlauf/Dateien/Storage (1029 Tests); 576 Dateien rund um Notifications (8511 Tests).
- Zeilen: `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/lib/roles.js` 1901, alle unverändert. In Dateien mit LAUF-4-Registerzeilen (`verlauf.js`, `notifications/repository.js`, `chat/*`) sind die Änderungen zeilenneutral oder stehen am Dateiende.

## OFFEN

- P15 „statzuord 2×“ und P11 im tables-Backend: an EXT-38 abgegeben (#39).
- P15 (b) (KV-Scheibe und Tabelle in einer RPC): entschieden A, nicht bauen (Koordinator #39 6480138692). **Durch Domänen-Umzug VERLAUF abgedeckt.** In 3.5.5 gilt P15 (a): 3 → 2.
- EXT-25 (#34): Die Ausnahmen `lohnkosten_ablage` und `planfolger_geburt` zählen eventlog + eventlog_stand. Liegt der Server-Marker vor, entfällt das PATCH auf eventlog_stand. Abstimmung auf #34.

## Korrektur nach Gegenprobe EXT-45

- eslint `no-useless-assignment` in `src/modules/notifications/repository.js:1195` (`let d = null;`, neu durch `1cbf25377`) → `let d;`. Keine Verhaltensänderung. eslint auf allen geänderten Dateien: vorher 1 Fehler, nachher 0. P14-Bank und lauf4 liens grün. Zeilen unverändert.

## Korrektur nach Gegenprobe EXT-50 (Kopf `278803332`)

Vier Bänke waren auf der Basis `8b5fefa15` grün und auf meinem Kopf rot. Alle vier sind auf `935872b4c` grün:

| Bank | Basis | vorher | nachher | Ursache und Fix |
|---|---|---|---|---|
| `src/__tests__/w4/w4-lese-tabellen-client.test.js` | 0 | 1 | 0 | Der Adapter `chatBilanz` nannte `tabellenSchluessel`/`leseModus` in einer vierten Zeile. Er nutzt jetzt `parTuer(k)`. |
| `src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js` | 0 | 1 | 0 | Zwei neue `throw mitStatus` (`dateiMeta`, `chatBilanz`). Der Zähler steht jetzt auf 20 statt 18, datiert und begründet wie die früheren Schritte. |
| `src/__tests__/w4/r31-ma-kraftstoff-alltag-pglite.test.js` | 0 | 1 | 0 | Echter Fehler aus P15 (a): Fehlte der Zähler noch, schrieb der Client ihn als INSERT über die Zeile, die der Trigger gerade angelegt hatte (409). Jetzt legt die Migration den Zähler schon beim Einspielen mit `server: true` an (`eventlog_stand_setzen()`). |
| `src/__tests__/sim5-korrektur-perf/app-state-key-pattern-idx-pglite.test.js` | 0 | 1 | 0 | Echter Fehler aus P15 (a): Bei einem Nicht-JSON-Wert unter `state:eventlog_tag_*` warf der Trigger, und die Schreibung scheiterte. Außerdem zählte er bei Masseneinfügungen je Zeile neu (quadratisch). Jetzt Statement-Trigger mit Transition-Tabellen; eine unlesbare Scheibe zählt 0; scheitert die Zählung trotzdem, wird nur der Marker entfernt. |

- Neue Zusicherungen in `src/__tests__/ext32/eventlog-stand-pglite.test.js`: Der Zähler besteht schon beim Einspielen; ④ eine unlesbare Scheibe. Beide sind mit der alten Migration rot. Die Triggerzahl steigt von 2 auf 3 (datiert).
- Breiter Lauf: 168 PGlite-Dateien, lauf4, w4 und n339, zusammen 352 Dateien, 4624 Tests grün. Einzige Ausnahme ist `ext19/dokumente-schrumpf-wache ④` (eine Zeitmessung) nur im parallelen Gesamtlauf. Einzeln ist sie auf dem Kopf 3/3 und auf der Basis grün.
- eslint der geänderten Dateien 0, `test:db` 791, Manifest-Vergleich 0, Zeilen 22520/21440/1901.
