# EXT-32 · Audit 26.10 · Dateien / Chat / Notifications / Journal (P08 P09 P10 P11 P14 P15)

Basis `8b5fefa15` (train-r354). Zweig `fix/r355-audit-dateien`. Stand 28.10.2026.

Die Datei `BEFUNDE-39.txt` nennt die IDs nicht je Eintrag. Die Zuordnung folgt der Reihenfolge
(P01 = planFolger, Eintrag 5) und passt zu den Domänen dieses Loses:
P08 `dateiNamenFuer`, P09 `saveFile`, P10 `abteilungPosteingang`, P11 `useSchichtUnread`,
P14 Notifications-Sammlung, P15 Journal `eventlog`.

## Ergebnis

Alle sechs Befunde wurden schon in Welle 2 (W2, 26.10.2026) behoben. Auf `8b5fefa15` sind sie
**erledigt mit Beleg**. Für dieses Los gibt es keine App-Änderung, nur den Nachweis.

Beleg: `bash scripts/r355/ext32-mutationsprobe.sh`. Das Skript nimmt je Befund den W2-Fix heraus
(eine Zeile), lässt die Bank laufen, stellt die Datei wieder her und lässt die Bank erneut laufen.

| Befund | Fix (Commit) | Bank | ohne Fix | mit Fix | vorher → nachher (laut Bank) |
|---|---|---|---|---|---|
| P08 | `93c58d5fe` `lib/files.js` `dateiNamen` | `src/lib/__tests__/w2-dokumente-p05-p09.test.js` | EXIT=1 | EXIT=0 | 10 Stücke: 10 Einzel-GET in Serie → 2 Gruppen-GET, 0 Einzel-GET |
| P09 | `93c58d5fe` `saveFile` + `sKopf` + Index-Stapel | dito | EXIT=1 | EXIT=0 | Kontrolle nach dem Speichern: Binary (bis 3,4 MB) 1× neu gelesen → 0× (Kopf, wenige Bytes); 10 gleichzeitige Ablagen → ≤ 2 Index-Schreibvorgänge |
| P10 | `540415b60` `chat/repository.js` `sGetViele` | `src/modules/chat/__tests__/w2-p10-p11-…test.js` | EXIT=1 | EXIT=0 | 40 MA × 10 Abteilungen: 400 serielle `sGet` → ≤ 7 Gruppen-GET (60 Schlüssel je Aufruf) |
| P11 | `540415b60` `chat/hooks.js` (gemeinsamer Cache `chatQK`) | dito | EXIT=1 | EXIT=0 | KV: Badge + Verlauf 2 Lesungen → 1 |
| P14 | `fdd819f51` `notifications/glockeZeilen.js` | `src/__tests__/w2-datenschicht.test.js` | EXIT=1 | EXIT=0 | 2. Lesung innerhalb von 10 min: voll → nur neue Zeilen (`updated_at`-Cursor) |
| P15 | `facbf3e46` `verlaufTabelle.js`, `event_log` append-only | `src/lib/__tests__/p15-verlauf-tabelle.test.js` | EXIT=1 | EXIT=0 | dual/tables: Lesen + Neuschreiben zweier Blobs → ein idempotentes Insert je Eintrag |

Die Bänke messen Aufrufzahlen in der Testwelt, keine ms gegen ein echtes Backend.
Staging und Produktion wurden nicht angefasst.

## Restkonzepte (Architektur, nicht 3.5.5)

- P08/P09: Die Bytes laufen weiter über den KV (Daten-URL). Für einen Metadaten-Katalog ohne
  Bytes braucht es den Storage-Umzug, und der gehört **EXT-28** (nach 3.5.5).
- P10: Ein Server-Index oder eine paginierte Inbox-RPC wäre eine neue Server-Schnittstelle.
- P11 (tables): Pro Konversation laufen 2 Abfragen (`konvUuid` liegt im Cache, `getSession`
  ist lokal). Ein gebündelter Zähler wäre eine neue RPC.
- P14: Die volle Lesung (alle 10 min, beim Öffnen) sammelt weiter alle Seiten. Das ist laut
  Audit gewollt (kein Abbruch bei `<1000`).
- P15: Welcher Modus `read_from.verlauf` aktiv ist, ist eine Betriebsentscheidung, keine Sache
  des Codes.

Jedes dieser Konzepte ändert Server-Schnittstellen oder Betrieb. Bauen nur nach FRAGE.

## Zeilencheck

`src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901 (unverändert).
Keine Migration. Keine Artefakte committet.
