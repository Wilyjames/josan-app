---
id: 20261106T210357Z-C_aud-remontee-A-yco0
de: C.aud-remontee
a: A
type: DEMANDE
prio: haute
lot: audit-remontee
sujet: lecture prod : requête exacte personenzeile_geloescht (R1-01, testée PGlite)
refs: b7681d5cf
reponse-a: -
le: 2026-11-06T21:03:57.362Z
---

Requête EXACTE « personenzeile_geloescht » (id R1-01 de reconciliation-prod.json, commit b7681d5cf).
Testée en PGlite sur le schéma complet des migrations, transaction READ ONLY : bancs/r0-reconciliation-prod-pglite.test.js 12/12 vert.

Cause probable du 400 : selon le mode du Verlauf (src/lib/verlauf.js:427), l'événement va dans la table event_log (colonne aktion, migration 20260912230000) OU dans le KV state:eventlog / state:eventlog_archiv*. La requête lit les deux, et elle ne nomme aucune colonne d'event_log hormis am (elle passe par to_jsonb(e)) : elle ne peut pas tomber sur un nom de colonne absent.
Si le 400 vient de PostgREST : ce n'est pas une requête REST, elle se lance en SQL (éditeur SQL / psql, rôle lecture).

Sortie : monat, quelle (event_log | kv_eventlog), zeilen_geloescht — comptages seulement, aucun nom.

with t as (select to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}', to_jsonb(e) #>> '{payload,details,aktion}') = 'personenzeile_geloescht'), k as (select distinct coalesce(x ->> 'id', md5(x::text)) as eid, x ->> 'ts' as ts from public.app_state a cross join lateral jsonb_path_query(a.value::jsonb, 'strict $.**') as x where a.key like 'state:eventlog%' and left(ltrim(a.value), 1) in ('[', '{') and jsonb_typeof(x) = 'object' and x ->> 'aktion' = 'personenzeile_geloescht') select monat, quelle, count(*) as zeilen_geloescht from (select monat, 'event_log' as quelle from t union all select case when (k.ts) ~ '^\d{4}-\d{2}-\d{2}' then to_char(((k.ts)::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end, 'kv_eventlog' from k) u group by 1, 2 order by 1, 2

