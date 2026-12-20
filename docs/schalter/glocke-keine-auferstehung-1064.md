# Switch `glocke:keine_auferstehung_1064`: a retracted cloche no longer comes back on an identical resend (n°1064, 23.11.2026)

**Where:**
- `public.app_config`, row `key = 'read_from'`, entry `"glocke:keine_auferstehung_1064"`.
- Only the value `"an"` turns it on. Any other value or a missing key gives AUS (today's behaviour).
- SERVER switch: read inside `glocke_senden` (same query pattern as n76, `glocke:eigene_zeile_ersetzbar_1121`).
- Migration `supabase/migrations/20261123190000_glocke_garde_auferstehung.sql`; inverse `supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql`.

## Why
Owner's order n°1064: yes to the server guard described in `glocke-erledigt-raeumt-1123.md` ("Coming back from a resend"). Realtime publication: still no.

`glocke_senden` upserts by `(empfaenger_id, quelle_id)`. Its `do update … where` had two branches:
1. the content changed;
2. `or n.zurueckgezogen_am is not null`: a retracted row came back even when nothing had changed.

With stable ids (n°1061-a), a watcher that recomputes on stale data and re-sends the same notice brought back a cloche whose element is erledigt.

## AUS / `"an"`
| AUS (today) | `"an"` |
|---|---|
| A retracted row comes back on any resend, identical or not. | Identical resend: the row stays retracted (counted `unveraendert`). Changed content: it comes back unread with the new text (branch 1, unchanged). |

Nothing else changes: signature, `security definer`, `search_path`, grants, E1 ①②, n76, the W2 redirect, the path without id, the counters.

## The legitimate case (R2: a new fact under the same `gx:` id after a retraction)
- Rule: **the row stays retracted unless the content changed** (`typ`, `prioritaet`, `titel`, `text`, `ziel`, `daten`, `deadline`). A new fact says something new; a stale resend repeats the old one word for word. It is the rule `glocke_senden` already applies to live rows.
- Rejected: "`created_at` later than the retraction". `glocke_senden` strips `created_at` from the payload, the client clock isn't trusted, and the server's `now()` is always later: everything would come back.
- Rejected: a new explicit flag. No emitter would send it today.

## Limits
- An emitter that reopens an element and wants the SAME cloche back with the SAME text gets nothing under AN. It must say something different (e.g. "erneut zugewiesen").
- A stale resend whose text differs (e.g. a count that moved) still brings the row back: the guard only stops identical resends.
- `notification_upsert` (20261113432830, l.122) had the same `or n.zurueckgezogen_am is not null` branch. Guarded since n°1064b under THIS SAME key: migration `20261124030000_notification_upsert_garde_auferstehung.sql`, fiche `glocke-keine-auferstehung-upsert-1124.md`. Flipping this key to `"aus"` now turns both guards off.

## Before posing (M8)
```sql
select md5(prosrc) from pg_proc where oid = to_regprocedure('public.glocke_senden(jsonb)');
```
- expected `938b25f81bb4831bb3e544ec92827209` (20261107170000 + n76 graft);
- `833be32ca23400ca941cab7b63033802` means n76 is NOT in the database: do not pose (the file would bring the n76 graft with it);
- after posing: `c53f12819869f52a0026266c3c9c0782`.

## Flipping it
```sql
update public.app_config set value = value || '{"glocke:keine_auferstehung_1064": "an"}'::jsonb where key = 'read_from';
```
Rollback: set the value to `"aus"` with the same kind of UPDATE (`value || '{"glocke:keine_auferstehung_1064": "aus"}'::jsonb`), never remove the key, never DELETE. Full rollback: the inverse file `supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql` (played on staging 23.11 19:27Z).

## Test
`src/__tests__/m8-1064/glocke-garde-auferstehung-pglite.test.js` (all migrations replayed, RLS, real RPCs): GREEN 11/11; RED 2/11 with the old body in place of the migration (the md5, and the identical resend under `"an"`). Neighbouring glocke PGlite benches: 14 files, 164/164 green.
