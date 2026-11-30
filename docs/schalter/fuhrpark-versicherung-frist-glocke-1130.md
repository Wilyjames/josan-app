# `fuhrpark:versicherung_frist_glocke_1130` — la police qui finit sans suite sonne

**Lot** audit L6 vague 2 (30.11.2026) · branche `m3/lot-l6-v2` · migration `20261130161200_fuhrpark_versicherung_und_leitung_erinnerung.sql`
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| `fuhrpark_fristen_ticken` (job `fuhrpark-fristen`, 06:09 Berlin) | aucune cloche de police (le tick de 160100, mot pour mot) | pour chaque véhicule non `stillgelegt` dont la dernière police a un `bis` et aucune police n'est ouverte (sans `bis`) : J-30, J-7, J0 chez `dispo:fuhrpark` (typ `fz_versicherung`, id `fz-vers:<fahrzeugId>:<bis>:<0\|7\|30>:dispo:fuhrpark`, ziel `fzversicherung`) |

Une police déjà finie ne sonne plus ici ; une forme de date inconnue ne sonne jamais. Idempotent (`on conflict do nothing`), jamais une résurrection. Exige `waechter_uhr.aktiv`.

**Allumer** : `update public.app_config set value = value || '{"fuhrpark:versicherung_frist_glocke_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/audit-l6/l6-v2-fuhrpark-tick-pglite.test.js`.
