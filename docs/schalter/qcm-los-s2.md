# QCM-Los LOS-S2 · Schalter/Deploy II (F7, F11, F11.b, F12, F12.c, F13)

Stand 30.10.2026, K1-QCM-LOS-B, Zweig `feat/qcm-los-s2` auf r363 `ad11ace5f`.
Quelle der Antworten: `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` auf `origin/docs/inhaber-entscheide`.

Das hier ist Vorbereitung. Es gibt keinen Deploy und keinen Schalter-Lauf. Umlegen darf nur der
Deploy-Agent. Laut #43 6527972049 ist die QCM-Antwort schon das OK des Inhabers; jeder Schalter
bekommt trotzdem seinen eigenen Lauf mit Test vorher und Rückweg (F12 „chacun après son test“,
F11.b „chacune avec son accord“).

Alle sechs IDs sind im Code schon erfüllt. Gebaut wird nichts, unten stehen die Belege.

## F7 · Tägliche Zählerlesung in Prod (a: „Oui, chaque jour“)
- Werkzeug: `scripts/domaenen/bestand.mjs` (Kopf Zeile 1–16). Jede Abfrage läuft in
  `begin transaction read only … rollback`. Ausgegeben werden nur Familien, Zähler, Bytes und Tage,
  keine Werte und keine Namen. Erlaubt sind nur Staging und Prod (Zeile 20–23).
- Bank: `src/__tests__/ext33-messung-nur-lesend.test.js`.
- Ablauf (Deploy, einmal am Tag): `node scripts/domaenen/bestand.mjs --ref <prod> --json > <außerhalb des Repos>`.
  Die Ausgabe wird nicht committet.

## F11 · Domäne für Domäne auf Tabellen (a: mit Verfahren, Kontrolle und Sicherung)
- Verfahren je Domäne: `scripts/w4/lese-schalter.mjs` Zeile 15–21 (Spiegel an, Parität 0, `form`,
  `dual`, Rundgang, `tables`).
- Kontrolle: `bedingungen()` Zeile 87–102. `tables` gibt es nur nach `dual`, nur mit Parität 0 und
  ohne Abweichung seit `dual`. Domänen mit `sperre` sind zu (`src/data/kvLeseQuellen.js`, z. B.
  Zeile 45–46 `dokumente`).
- Sicherung: Der Schalter ändert nur die Lesequelle. Der KV bleibt die schreibende Quelle, er ist
  also die Sicherung (`docs/schalter/d2.md`, Abschnitt „Rückweg“).
- Bank: `src/__tests__/w4/w4-lese-tabellen-pglite.test.js` Zeile 266–281 (`bedingungen`),
  `src/__tests__/w4/w4-lese-tabellen-client.test.js`.

## F11.b · Lese-Umschaltungen der Reihe nach (a: „cet ordre“, jede mit OK und Rückweg)
- Die Reihenfolge (Koordinator → Deploy #43 6524040238, Punkt 8):
  1. `lohnsaetze` (Runbook `docs/k3-runbook-lohnsaetze` @ `a655a8e1a`, `docs/schalter/lohnsaetze-tables.md`)
  2. `zeitbefunde`
  3. die Gruppe A2/C1–C5
  4. `verlauf` zuletzt, nur auf eigenen Entscheid des Inhabers (F1, LOS-S1)
- Rückweg, immer erlaubt: `lese-schalter.mjs schalten --dom <d> --modus kv --ref <ref> --ja`
  (Zeile 13; `bedingungen` gibt bei `kv` nie einen Refus zurück, Zeile 89).
- ENTSCHIEDEN: Die Reihenfolge steht im Runbook und wird nicht im Werkzeug erzwungen. Grund: Die
  Gruppe „A2/C1–C5“ ist nirgends als Domänenliste festgelegt. Eine Sperre im Werkzeug würde das
  heutige Deploy-Verhalten ändern (Regel 4: heutiges Verhalten behalten).

## F12 · Drei Schalter, jeder nach seinem Test, mit Rückweg (a)
| Schalter | Wo im Code | Standard | Test vorher | Rückweg |
|---|---|---|---|---|
| Sendewarteschlange `v2:outbox_idb` | `src/lib/outboxIdb.js` Zeile 30–44, `src/lib/storage.js` Zeile 919–923 | aus | `src/__tests__/r355/ext31-p06-outbox-idb.test.js`; Retest `prep/gpt-retest-p06-p10-p11` @ `50bd00c30` | Schalter aus: Rückführung IndexedDB → localStorage, Zeile 132–134; die Sicherung `ausstand:schreiben:migriert` bleibt |
| Chat-Bilanz `read_from["chat:bilanz"] = "server"` | `src/data/backendFlag.js` Zeile 250–260 | aus | `src/modules/chat/__tests__/ext32-p10-p11-bilanz-am-server.test.js` (④ aus = nichts ändert sich) | Schlüssel entfernen, die Browser lesen `read_from` nach höchstens 5 min neu |
| Schreib-Quittung (S03) | `prep/s03-schreib-quittung` @ `40403621f` (zwei GRÜN, noch nicht in r363) | aus | Staging-Anleitung `docs/k3-s03-staging` @ `273acc862` | laut Staging-Anleitung |

## F12.c · Sendewarteschlange Gerät für Gerät, zuerst 2–3 Büroplätze (a)
- Der Schalter ist schon je Gerät: `localStorage["v2:outbox_idb"] === "1"`, einmal je Tab gelesen
  (`src/lib/outboxIdb.js` Zeile 36–41). Kein Server-Wert schaltet alle Geräte zugleich.
- Einschalten am Büro-Platz: In der Browser-Konsole der App
  `localStorage.setItem("v2:outbox_idb","1")`, dann neu laden.
- Ausschalten: `localStorage.removeItem("v2:outbox_idb")`, neu laden. Die Warteschlange wandert
  zurück nach localStorage, es geht nichts verloren.
- Erst danach weitere Geräte. Die MA-Telefone kommen zuletzt.

## F13 · Dateien (PDF, Fotos) in eigenen Speicher (a: nach Kontrolle und Sicherung, mit Rückweg)
- Schalter `app_config.read_from.dateien` bzw. `dateien_<familie>`: `src/lib/dateienSpeicher.js`
  Zeile 20–30, Modi `kv | dual | storage` Zeile 61. Jeder unbekannte Wert gilt als `kv` (Zeile 85–89).
- Sicherung: Auch unter `storage` wird zuerst in den KV geschrieben (Zeile 23–27). Ein Objekt im
  Bucket wird nur ausgeliefert, wenn sein sha256 dem Serverstand entspricht, sonst liest die App den KV.
- Rückweg: Den Wert auf `kv` setzen. Die Lesung kommt wieder aus dem KV, ohne Datenverlust.
- Bank: `src/__tests__/w4/dateien-stand-pglite.test.js`.
