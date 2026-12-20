# Switch `glocke:keine_auferstehung_1064`, second door: `notification_upsert` (n°1064b, 24.11.2026)

**Where:**
- Same key as n°1064: `public.app_config`, row `key = 'read_from'`, entry `"glocke:keine_auferstehung_1064"`. No new key.
- Only `"an"` turns it on. Any other value or a missing key gives AUS (today's behaviour, unchanged).
- SERVER switch, read inside `notification_upsert` (same query as in `glocke_senden`).
- Migration `supabase/migrations/20261124030000_notification_upsert_garde_auferstehung.sql`.

## Why
Owner's decision: `notification_upsert` (the path of the edge function `notify`, and of `notification_upsert_geplant` / `notification_upsert_gruppe`, which call it) had the same resurrection branch as `glocke_senden`: `or n.zurueckgezogen_am is not null` in its `do update … where`. A stale identical resend through `notify` brought back a retracted cloche. Guard it the same way.

## Why the same key
It is the same rule on two doors writing the same table by the same key `(empfaenger_id, quelle_id)`. Two keys would allow a cloche that stays retracted through `glocke_senden` but comes back through `notify`.

**Consequence:** the key is already `"an"` in production and staging (read 24.11.2026). **Posing the migration turns the guard on for `notification_upsert` immediately**; there is no separate flip. Turning the key to `"aus"` turns off BOTH guards (n°1064 and n°1064b).

## AUS / `"an"`
| AUS | `"an"` |
|---|---|
| A retracted row comes back on any resend, identical or not. | Identical resend (`typ`, `prioritaet`, `titel`, `text`, `ziel`): the row stays retracted, nothing is written, the function still returns the row's id. Changed content: it comes back unread with the new content (unchanged). |

Nothing else changes: signature, volatility, `security definer`, `search_path = ''`, grants (service_role only), the 160 cut, the path without `quelle_id` (advisory lock, idempotence by meaning), the N2 reset, the push fields.

`notification_upsert_geplant` on a retracted row with an identical resend: the row stays retracted. It may still move `sichtbar_ab` on it (as today for any identical resend); the push clock ignores retracted rows.

## Before posing (M8)
```sql
select md5(prosrc) from pg_proc where oid = to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)');
```
- expected `2f7b7005664285e9e9996d99b9191a1e` (20261113432830; read on staging and production 24.11.2026, read-only, identical to the repo);
- any other value: do not pose, re-read;
- after posing: `6f5664b9380d487c1a9dcd4ce21f779e`.

## Rollback
- Immediate: set the key to `"aus"` with an UPDATE, never remove the key, never DELETE:
  ```sql
  update public.app_config set value = value || '{"glocke:keine_auferstehung_1064": "aus"}'::jsonb where key = 'read_from';
  ```
  This also turns off the `glocke_senden` guard (n°1064).
- Function body: re-run `notification_upsert` from the previous migration `supabase/migrations/20261113432830_a2m_notification_upsert.sql` (same signature, same grants; md5 back to `2f7b7005…`).

## Test
`src/__tests__/m8-1064/notification-upsert-garde-auferstehung-pglite.test.js` (all migrations replayed): 13/13 green; the witness with the previous body replayed shows the resurrection under `"an"`. Together with the n°1064 bench and every bench naming `notification_upsert`: green.
