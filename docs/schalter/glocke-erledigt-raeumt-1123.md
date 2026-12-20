# Switch `glocke:erledigt_raeumt_1123`: the cloche goes out when the element is erledigt (n°1061-a, 23.11.2026)

**Where:**
- `public.app_config`, row `key = 'read_from'`, entry `"glocke:erledigt_raeumt_1123"`.
- Only the value `"an"` turns it on. Any other value, a missing key or an unreadable map gives AUS.
- Read by `glockeErledigtRaeumtAn()` (`src/modules/notifications/erledigtRaeumt.js`), as `schalterAn(...) === true` inside try/catch.
- CLIENT switch: no migration, no permission, no write to the database outside the gestures that already write.

## Why
Owner's order n°1061 (23.11, 11:5xZ): « quand quelque chose est erledigt la cloche ne s'update pas … corrige tt ca ».

Cause 1 (M8 investigation, 007d46ec30):
- A cloche only goes out when someone retracts it explicitly, by a fixed id (`notificationsRepository.zurueckziehen` → `glocke_zurueckziehen`).
- A cloche emitted without an `id` got `nx-<ts>-<rand>` (`ohneKvMeldung`, the prod path `notifications = tables`, `notifications:kv = aus`). Nobody could name it, so nobody could retract it.
- Several families also had no retraction at the moment the element becomes erledigt.

## AUS / `"an"`
| AUS (today) | `"an"` |
|---|---|
| Random id, the same emissions, no extra retraction, the broom of today (5 families). Byte for byte. | (1) stable id at the central point; (2) retraction when the element becomes erledigt, for 7 families; (3) broom extended. |

### (1) Stable id: `ohneKvMeldung` (`notifications/repository.js`)
- Format: `gx:<typ>:<an>:<ref>`.
- `<ref>` is the element reference carried by `ziel`: `id`, `dokumentId`, `dossierId`, `nk`, `matId`, `lnKey`, `konvId`, `nummer`. Failing those, the Schicht: `weekTag|wi` and `bi|block`, plus `baustelleKey` and `tag` when present.
- With no reference, the random id stays. Folding two distinct facts into one cloche would erase one of them.
- Inventory of emissions without an id: bus `travail/M8/R9-1061/a/inventaire-1061a.md` (53 literals in 15 files at 007d: 9 explicit, 3 central, 41 with no reference).

### (2) Retractions (under AN, at the moment the element becomes erledigt)

| Family | Cloche (id under AN) | Retracted when |
|---|---|---|
| Aufgabe | `aufgabe-zugewiesen:<aufgabe>:<rolle>` (already stable) | `todoStatus` erledigt / geprueft / storniert / verworfen (verworfen added after M3's review R1: a discarded task is settled too, like its reminder) |
| Tankbeleg | `tankbeleg-eingereicht:<beleg>`, `tankbeleg-ergaenzt:<beleg>` | `belegPruefen` |
| LN-Klärung | `ln-klaerung-frage:<k>`, `ln-klaerung-antwort:<k>` | the answer retracts the question; `abschliessen` retracts both |
| Lohn-Klärung (PAYROLL, cloche retraction only) | `lohn-klaerung-frage:<f>` (already stable), `lohn-klaerung-antwort:<f>` | the answer retracts the question; geklärt and verworfen retract both |
| Unterkunft Zuordnung | `uk-zuordnung-angelegt:<drole>:<z>`, `uk-zuordnung-offen:<drole>:<z>` | `beenden` |
| Unterkunft Vertrag | `uk-vertrag-offen:<drole>:<v>` | `beenden`, `stornieren` |
| Statistik Befund | `statistik-befund:<b>` | `befundAbschliessen`, `befundZuruecknehmen` |

- Unterkunft and Statistik retract through the same queue as the emission, so the order holds.
- These retractions only cover cloches sent AFTER the switch is turned on. Older ones are handled by the broom.

### (3) The broom "Erledigte aufräumen" (`aufraeumen.js`): still a MANUAL gesture
- Under AN, `PRUEFBARE_1061` is added for the families above, judged by the state of the element.
- The ledgers are read by dynamic import. Nothing is read under AUS.
- Old cloches with no reference (random id) are judged by family: if no element of the family is still open, they are retracted. Otherwise they stay, counted as `übersprungen`.

## Limits
- **R2 (M3 review):** under AN, the stable id makes a cloche REPLACE the previous one with the same `typ`, the same recipient and the same element (`glocke_senden` upserts by `quelle_id`). Two successive notices about one element show as one cloche, carrying the latest text, unread again. This is the intended reading of « one element, one cloche ». The earlier notice remains in the journal (Verlauf); only its cloche line is overwritten. Notices that name no element keep a random id and stack as today.
- **R2 as seen in the browser (R9 T10, f556fc580b, vite + Chromium, 2560 and 390):** a Tankbeleg completed twice, with the first cloche marked read in between.
  - AN: one cloche (`tankbeleg-ergaenzt:<beleg>`), carrying the second text, unread again; the unread count goes up by 1.
  - AUS: two cloches, the first still read and the second new and unread; the unread count also goes up by 1.
- Old cloches with no reference are only judged by family (see broom): while any element of the family is still open, none of them goes. R9 T10: two old Tankbeleg cloches stayed `übersprungen` because the demo world still had 2 of its 7 Belege `eingereicht`.
- The prod path (`ohneKvMeldung`) can't be exercised in the local browser (DEMO forces the demo backend); it's covered by `glocke-erledigt-raeumt-1061a-tables.test.js`.

## Coming back from a resend (server side, described only: no migration in this lot)
- `glocke_senden` (migration `20261107170000`, lines 478-490) puts `zurueckgezogen_am = null` back when the same `quelle_id` is re-emitted, if the content changed OR if the row had been retracted (`or n.zurueckgezogen_am is not null`).
- On the client, `zurueckziehen` empties the `vergiss([id])` memo, so the session no longer knows it already sent that id.
- So a watcher that recomputes on stale data and re-emits a stable id AFTER its retraction brings the cloche back.
- With stable ids this case becomes visible: before, every resend created a NEW cloche with a random id. That cloche could never be retracted.
- The fix belongs on the server (refuse to resurrect a cloche retracted for "erledigt" unless the emitter says it's reopening) or at the emitters (read the state before emitting). Out of scope for 1061-a.

## Test
`src/modules/notifications/__tests__/glocke-erledigt-raeumt-1061a.test.js`:
- RED 11/17 on 007d46ec30 (the 6 AUS cases pass there);
- GREEN 17/17; with R1 (verworfen): RED 2/20 on 2b3ffe9093, GREEN 20/20.

## Flipping it
```sql
update public.app_config set value = value || '{"glocke:erledigt_raeumt_1123": "an"}'::jsonb where key = 'read_from';
```
Local, then staging, then production (M8). Rollback: the value `"aus"`. Nothing to repair: the switch writes no data.
