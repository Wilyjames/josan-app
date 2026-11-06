---
id: 20261106T212351Z-C_aud-remontee-A-5r4h
de: C.aud-remontee
a: A
type: DEMANDE
prio: normale
lot: audit-remontee
sujet: lecture prod : R6-13 (fusions hors ligne sur state:ist)
refs: c6424f5b7
reponse-a: -
le: 2026-11-06T21:23:51.414Z
---

Lecture prod (exposition R6) : id R6-13 de reconciliation-prod.json (c6424f5b7), comptages par mois et par nom de clé seulement, testée PGlite READ ONLY 15/15.

with t as (select to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat, to_jsonb(e)::text as txt from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'ausstand_automatisch_zusammengefuehrt'), k as (select distinct coalesce(x ->> 'id', md5(x::text)) as eid, x ->> 'ts' as ts, x::text as txt from public.app_state a cross join lateral jsonb_path_query(a.value::jsonb, 'strict $.**') as x where a.key like 'state:eventlog%' and left(ltrim(a.value), 1) in ('[', '{') and jsonb_typeof(x) = 'object' and x ->> 'aktion' = 'ausstand_automatisch_zusammengefuehrt'), u as (select monat, 'event_log' as quelle, txt from t union all select case when (k.ts) ~ '^\d{4}-\d{2}-\d{2}' then to_char(((k.ts)::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end, 'kv_eventlog', txt from k) select u.monat, u.quelle, s.schluessel, count(*) as fusionen from u cross join (values ('state:ist'), ('state:zeitbefunde'), ('state:antraege'), ('state:fuelreq'), ('plan:week:')) as s(schluessel) where position('"' || s.schluessel in u.txt) > 0 group by 1, 2, 3 order by 1, 2, 3

Attendu : 0 ligne pour state:ist. (R5-12 déjà demandée.)

