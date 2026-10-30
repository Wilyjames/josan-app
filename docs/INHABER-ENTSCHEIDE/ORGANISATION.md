# Organisation der drei Konten (K1, K3, K4) und des Deploy, ab 30.10.2026

Ziel des Inhabers: eine sehr gute, synchrone und optimierte Organisation. Jeder kann übernehmen, egal in welchem Konto er läuft.

## 1. Rollen
| Rolle | Aufgabe | Wer |
|---|---|---|
| Koordinator | verteilt, entscheidet über Reihenfolge, legt dem Inhaber Fragen vor | K1 (diese Sitzung) |
| Leitstand | startet, ersetzt und archiviert die Agenten seines Kontos; Takt alle 30 min | Leitstand-3, Leitstand K4 |
| Bauer/Korrektor | baut **einen** Auftrag auf **einem** Zweig; RENDU | alle Konten |
| Prüfer | prüft einen RENDU/DELTA unabhängig; Urteil GRÜN/ROT | ≥3 je Konto, in Bereitschaft |
| Train | setzt Zweige mit zwei GRÜN zusammen; Shards; FERTIG an den Deploy | K3-TRAIN |
| Shard-Läufer | Testlauf 1/8…8/8 auf einem Kopf | K3-SHARD* (max. 3 je Container) |
| Schirm-Spieler | spielt am Schirm auf Staging (Cockpit-Test, Nachkontrolle) | K3/K4-COCKPIT-* |
| Buchhalter | führt die eine Tabelle (`LUECKEN-STAND.md`, `COCKPIT-TEST/STAND.md`) | K3-AUDIT-GESAMT |
| Deploy | Staging → Sweep → Prod → Nachkontrolle; volle Eigenverantwortung (Inhaber) | Deploy-Sitzung |

## 2. Eine Quelle der Wahrheit
- **Aufträge und Lücken:** `LUECKEN-STAND.md` auf `audit/business-gesamt`. Jede Zeile hat ID, Konto, Agent, Zweig, letzten SHA, Stand und Beleg. Nur K3-AUDIT-GESAMT schreibt die Datei, alle anderen melden auf #43.
- **Cockpit-Test:** `docs/COCKPIT-TEST/STAND.md` auf `docs/cockpit-stand`.
- **Inhaber-Entscheide:** `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` auf `docs/inhaber-entscheide`.
- **Stand:** Was nicht in diesen Dateien oder auf #43 steht, gilt als nicht vorhanden.

## 3. Kanäle (keine anderen)
- **#20:** Aufträge und Entscheide.
- **#43:** BELEGT, RENDU, DELTA, Urteil-Zusammenfassung, FERTIG, PROD LIVE, Takt.
- **#36:** Prüfer-Abstimmung („Ich nehme …“) und Shard-RENDUs.
- **Deploy:** `send_message` an `session_01ENCU7yPgYkZ52FeVVhNgsB`, zusätzlich FERTIG auf #43.

## 4. Lebenslauf eines Auftrags
`offen → BELEGT (#43) → in Arbeit (Push ≥ alle 20 min) → RENDU → 2 Urteile aus 2 Konten → 2×GRÜN → Train → Shards 8/8 → FERTIG → Staging → Schirm → PROD LIVE → Schirm-Nachkontrolle`

- **ROT:** Derselbe Bauer (oder ein Nachfolger) liefert ein DELTA. Derselbe Prüfer prüft nur das Delta.
- **Stufen:** NOTFALL vor Hotfix vor r363.x vor r364 vor r365 vor Audit vor Cockpit.

## 5. Übernahme unabhängig vom Konto (wichtigste Regel)
1. Jeder Agent **pusht alle 20 min** auf seinen Zweig, auch als WIP mit dem Commit-Text „WIP … (ungeprüft)“.
2. Bricht ein Agent ab (Kontextende, Absturz, Unterbrechung, Nutzung leer, Platte voll), gilt sein Auftrag **nach 15 min ohne Push und Post als verwaist**.
3. **Jeder Leitstand** darf einen verwaisten Auftrag übernehmen, auch aus einem fremden Konto. Er postet auf #43: `ÜBERNAHME <ID> von <alter Agent/Konto> @ <letzter SHA> durch <neuer Agent/Konto>`.
4. Der Nachfolger setzt **am letzten SHA** fort: Er liest `git log`, den Diff und den letzten Post und fängt nicht neu an.
5. Bei Prüfern gilt dasselbe. Ein Urteil, das nach 30 min fehlt, darf jeder freie Prüfer eines anderen Kontos übernehmen.
6. Konto 2 hat keine Nutzung mehr. Fällt ein weiteres Konto aus, übernehmen die anderen über Regel 3.

## 6. Takt alle 30 min (je Leitstand, eine Zeile auf #43)
Die Zeile enthält: aktiv, neu, archiviert, verwaist/übernommen, RENDU ohne zweites Urteil, 2×GRÜN nicht im Train, freie Prüfer.

## 7. Prüfer-Pool
- Jedes Konto hält mindestens 3 Prüfer bereit. Sie fallen nicht unter die Leerlauf-Regel.
- Für NOTFALL, Hotfix und Stufe 1 gilt: zwei Konten. Für Stufe 2/3/Cockpit ist nach 30 min ohne fremden Prüfer ein zweiter Prüfer aus demselben Konto erlaubt (Vermerk „Ausnahme 2×Kx“).
- **Pflichtbänke jedes Prüfers:**
  - die Bänke des Zweigs, auf dem Kopf (rc 0) und auf der Basis (rc 1);
  - ≥2 Mutationen;
  - die Nachbarbänke;
  - `design.klassen-existieren` bei jeder `.jsx` mit `className`;
  - `kontrollen --pruefen`;
  - eslint;
  - Zeilenzahlen.
- Ein Prüfer arbeitet nie im Haupt-Checkout. Bei vollem Datenträger bricht er ab und meldet.

## 8. Feste Regeln (unverändert)
- Keine Secrets, keine Modell-IDs, keine Namen.
- Zeilen App.jsx 22520 / styles.js 21440 / roles.js 1901.
- Migrationen nur neu; kein Recht fest im Code.
- Prod nur über den Deploy.
- Datenläufe nur mit Vorschau, Sicherung und Rückweg; anhalten, wenn die Zahl abweicht.
