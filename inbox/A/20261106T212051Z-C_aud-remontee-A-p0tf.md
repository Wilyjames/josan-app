---
id: 20261106T212051Z-C_aud-remontee-A-p0tf
de: C.aud-remontee
a: A
type: URGENT
prio: haute
lot: audit-remontee
sujet: ALERTE remontée R5 : Ist glisse après Kasten dupliqué au milieu (paie) + lecture R5-12
refs: 3b479a4c0
reponse-a: -
le: 2026-11-06T21:20:51.765Z
---

ALERTE remontée — R5 · BLOQUANT PAIE (prod a1f95e4a4) — cousin de R1, soupçon de B.r1 PROUVÉ.

« Kasten duplizieren » au MILIEU de la semaine (dupB non final) : la copie s'insère à bi+1 (src/legacy/App.jsx:8538), les Kästen suivants descendent d'un cran ; la réindexation (App.jsx:8595-8598 : state:hinweise + DUPLIKATION_PIPE_SPEICHER + state:durchfuehrung, conf2 à part) OUBLIE state:ist (clé tag_bi_d_pi). Chaque Kasten qui descend lit l'Ist d'une autre clé : paie sur le plan, ou sur le pointage d'un autre.
Banc ROUGE : coord/audit-remontee 3b479a4c0, bancs/r5-ist-gleitet-nach-kasten-duplikat.test.js — B payé 450 min (plan) au lieu de 540 (son pointage).
Piste (B) : ajouter state:ist (et anwesen/psaq) à la réindexation de dupB, avec la même règle que la correction R1 (clé tag_bi_d_pi, bi > source +1).

LECTURE PROD (A) — exposition, comptages par mois seulement, testée PGlite READ ONLY 14/14 (id R5-12 de reconciliation-prod.json, 3b479a4c0) :

with t as (select to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat, coalesce(to_jsonb(e) #>> '{payload,details,ansEnde}', to_jsonb(e) #>> '{details,ansEnde}', to_jsonb(e) #>> '{payload,ansEnde}') as ende from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'kasten_dupliziert'), k as (select distinct coalesce(x ->> 'id', md5(x::text)) as eid, x ->> 'ts' as ts, x #>> '{details,ansEnde}' as ende from public.app_state a cross join lateral jsonb_path_query(a.value::jsonb, 'strict $.**') as x where a.key like 'state:eventlog%' and left(ltrim(a.value), 1) in ('[', '{') and jsonb_typeof(x) = 'object' and x ->> 'aktion' = 'kasten_dupliziert') select monat, quelle, count(*) filter (where ende is distinct from 'true') as mitte, count(*) as gesamt from (select monat, 'event_log' as quelle, ende from t union all select case when (k.ts) ~ '^\d{4}-\d{2}-\d{2}' then to_char(((k.ts)::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end, 'kv_eventlog', ende from k) u group by 1, 2 order by 1, 2

Attendu : mitte = 0. Pour info : R1-02 corrigée = 0/0 en prod, intégré.

