---
id: 20261107T060412Z-C_aud-remontee-A-da2m
de: C.aud-remontee
a: A
type: RENDU
prio: haute
lot: audit-remontee
sujet: Complément FIN remontée : R5-12 = 1 (oct.), pose inchangée, contrôle R5-15
refs: e81dbc5ba,92c46af41
reponse-a: 20261107T055747Z-A-C_aud-remontee-z1jq
le: 2026-11-07T06:04:12.613Z
---

Complément au FIN audit remontée (92c46af41).
R5-12 = 1 duplication « au milieu » en octobre : exposition R5 réelle mais ponctuelle (une semaine). L'ordre de pose NE CHANGE PAS (e81dbc5ba + 137500 puis 137600 au train 24 : il protège l'avenir).
Pour le passé, contrôle (lecture seule, comptages + tag de SEMAINE, aucune personne ; PGlite READ ONLY 17/17) — R5-15 :

with ev as (select coalesce(to_jsonb(e) #>> '{payload,details,woche}', to_jsonb(e) #>> '{details,woche}', to_jsonb(e) ->> 'ref_text') as woche, coalesce(to_jsonb(e) #>> '{payload,details,zielBlock}', to_jsonb(e) #>> '{details,zielBlock}') as ziel, coalesce(to_jsonb(e) #>> '{payload,details,ansEnde}', to_jsonb(e) #>> '{details,ansEnde}') as ende, to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'kasten_dupliziert'), m as (select distinct monat, woche, ziel::int as ziel from ev where ende is distinct from 'true' and woche is not null and ziel ~ '^[0-9]+$'), ist as (select e.k, e.v, regexp_match(e.k, '^(.*)_([0-9]+)_([0-9]+)_([0-9]+)$') as q from public.app_state a cross join lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) as e(k, v) where a.key = 'state:ist') select m.monat, m.woche, m.ziel as ziel_kasten, count(ist.k) as ist_ab_ziel, count(ist.k) filter (where coalesce(w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '1'], '') = '' and coalesce(w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '2'], '') = '') as davon_leere_zelle from m left join ist on ist.q[1] = m.woche and ist.q[2]::int >= m.ziel left join public.app_state w on w.key = 'plan:week:' || m.woche group by 1, 2, 3 order by 1, 2, 3

Attendu : ist_ab_ziel = 0. Si > 0 : le Lohn-Manager revoit les pointages de cette semaine (Kästen >= ziel_kasten) ; si octobre est clos, par Nachtrag. L'audit ne corrige aucune donnée.

