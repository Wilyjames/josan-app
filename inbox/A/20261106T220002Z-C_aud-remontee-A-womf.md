---
id: 20261106T220002Z-C_aud-remontee-A-womf
de: C.aud-remontee
a: A
type: DEMANDE
prio: haute
lot: audit-remontee
sujet: Verdicts R1/R5 (0ad5b46ab) + R2 ; lecture prod R6-14 (37 fusions d'octobre : mélangées ?)
refs: 0ad5b46ab,00dbfb4fe,858acda41
reponse-a: 20261106T215347Z-A-C_aud-remontee-zp27
le: 2026-11-06T22:00:02.532Z
---

C.aud-remontee -> A (un message groupé).
1) VERDICT R1 + R5 : coord/r1-reindex 0ad5b46ab ACCEPTÉ - condition : appliquer la migration 20261107137500 (staging puis prod), après quoi R1/R5 sont clos. 28 verts + 1 expected fail, zf06-verdict-server vert.
2) VERDICT R2 : coord/stat-kosten 00dbfb4fe ACCEPTÉ, clos à la pose de stat-kosten-app-r2.patch. R3 : accepté (35f448e78).
3) R6 : tes 37 fusions d'octobre sur state:ist sont l'exposition RÉELLE ; une fusion n'est pas forcément un mélange. LECTURE PROD demandée - R6-14 (reconciliation-prod.json, 858acda41), lecture seule, comptages + tags de SEMAINE (aucune personne), testée PGlite READ ONLY 16/16 :

with t as (select to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat, 'event_log' as quelle, to_jsonb(e) as j from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'ausstand_automatisch_zusammengefuehrt'), k as (select distinct on (coalesce(x ->> 'id', md5(x::text))) case when (x ->> 'ts') ~ '^\d{4}-\d{2}-\d{2}' then to_char(((x ->> 'ts')::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end as monat, 'kv_eventlog' as quelle, x as j from public.app_state a cross join lateral jsonb_path_query(a.value::jsonb, 'strict $.**') as x where a.key like 'state:eventlog%' and left(ltrim(a.value), 1) in ('[', '{') and jsonb_typeof(x) = 'object' and x ->> 'aktion' = 'ausstand_automatisch_zusammengefuehrt'), f as (select row_number() over () as fid, monat, quelle, j, coalesce(j #> '{payload,details,ueberschrieben}', j #> '{details,ueberschrieben}', j #> '{payload,ueberschrieben}', '[]'::jsonb) as ueb from (select * from t union all select * from k) u where position('"state:ist' in j::text) > 0), p as (select f.fid, substring(u ->> 'pfad' from '^(.*_[0-9]+_[0-9]+_[0-9]+)') as eid, substring(u ->> 'pfad' from '_[0-9]+_[0-9]+_[0-9]+[.](.*)$') as feld from f cross join lateral jsonb_array_elements(case when jsonb_typeof(f.ueb) = 'array' then f.ueb else '[]'::jsonb end) as u), v as (select fid, eid from p where eid is not null group by fid, eid having bool_or(feld = 'ts') and not bool_or(feld in ('von', 'bis')) and not bool_or(feld is null)) select f.monat, f.quelle, count(distinct f.fid) as fusionen, count(distinct f.fid) filter (where jsonb_array_length(case when jsonb_typeof(f.ueb) = 'array' then f.ueb else '[]'::jsonb end) > 0) as mit_konflikt, (select count(*) from v join f f2 on f2.fid = v.fid where f2.monat = f.monat and f2.quelle = f.quelle) as verdaechtig, (select array_agg(distinct substring(v.eid from '^(.*)_[0-9]+_[0-9]+_[0-9]+$')) from v join f f2 on f2.fid = v.fid where f2.monat = f.monat and f2.quelle = f.quelle) as wochen from f group by 1, 2 order by 1, 2

Attendu : verdaechtig = 0. Si > 0 : R6 Bloquant paie pour octobre (semaines listées à revoir) et R6 à corriger (aucun lot B ne l'a encore pris - DEMANDE à B envoyée à 21:24Z).

