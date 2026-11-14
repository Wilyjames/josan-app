-- ============================================================
--  P52 · R5-15 (train 42) · LECTURE SEULE · UNE requête SELECT par bloc, sans variable psql.
--  Jouées par M4 SEUL, chacune dans une transaction READ ONLY. Source : coord/audit-remontee,
--  reconciliation-prod.json « R5-15-dupliziert-mitte-ist-exposition » (qui COMPTE) ; ici la LISTE.
--  Pour chaque « Kasten duplizieren » au MILIEU de la semaine (ansEnde ≠ true), chaque pointage Ist
--  de CETTE semaine dont le Kasten est ≥ le Kasten cible (ceux qui ont pu glisser d'un Kasten).
--  Clé d'un pointage : <woche>_<bi>_<d>_<pi> (Kasten, jour, rang dans le Kasten ; 0 = premier).
--  LISTE : clés et positions seulement (aucun nom, aucune heure) → peut aller sur le bus.
--  DÉTAIL : adresse, fonction, case « gemeldet », Ist von/bis, heure du plan → reste PRIVÉ chez M4.
--  Aucune correction ici : le Lohn-Manager revoit chaque pointage DANS L'APP (CHEMIN.md).
-- ============================================================

-- ===== LISTE · un pointage à revoir par ligne (clés seulement)
with ev as (
  select coalesce(to_jsonb(e) #>> '{payload,details,woche}', to_jsonb(e) #>> '{details,woche}', to_jsonb(e) ->> 'ref_text') as woche,
         coalesce(to_jsonb(e) #>> '{payload,details,zielBlock}', to_jsonb(e) #>> '{details,zielBlock}') as ziel,
         coalesce(to_jsonb(e) #>> '{payload,details,ansEnde}', to_jsonb(e) #>> '{details,ansEnde}') as ende,
         to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat
  from public.event_log e
  where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'kasten_dupliziert'
),
m as (select distinct monat, woche, ziel::int as ziel from ev where ende is distinct from 'true' and woche is not null and ziel ~ '^[0-9]+$'),
ist as (
  select e.k, regexp_match(e.k, '^(.*)_([0-9]+)_([0-9]+)_([0-9]+)$') as q
  from public.app_state a
  cross join lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) as e(k, v)
  where a.key = 'state:ist'
)
select m.monat, m.woche, m.ziel as ziel_kasten, ist.k as ist_key,
       ist.q[2]::int as kasten, ist.q[3]::int as tag_index, ist.q[4]::int as rang,
       (coalesce(w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '1'], '') = ''
        and coalesce(w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '2'], '') = '') as leere_zelle
from m
join ist on ist.q[1] = m.woche and ist.q[2]::int >= m.ziel
left join public.app_state w on w.key = 'plan:week:' || m.woche
order by m.monat, m.woche, ist.q[2]::int, ist.q[3]::int, ist.q[4]::int

-- ===== DETAIL (PRIVÉ) · le même pointage, avec ce qu'il faut pour le retrouver à l'écran
with ev as (
  select coalesce(to_jsonb(e) #>> '{payload,details,woche}', to_jsonb(e) #>> '{details,woche}', to_jsonb(e) ->> 'ref_text') as woche,
         coalesce(to_jsonb(e) #>> '{payload,details,zielBlock}', to_jsonb(e) #>> '{details,zielBlock}') as ziel,
         coalesce(to_jsonb(e) #>> '{payload,details,ansEnde}', to_jsonb(e) #>> '{details,ansEnde}') as ende,
         to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat
  from public.event_log e
  where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'kasten_dupliziert'
),
m as (select distinct monat, woche, ziel::int as ziel from ev where ende is distinct from 'true' and woche is not null and ziel ~ '^[0-9]+$'),
ist as (
  select e.k, e.v, regexp_match(e.k, '^(.*)_([0-9]+)_([0-9]+)_([0-9]+)$') as q
  from public.app_state a
  cross join lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) as e(k, v)
  where a.key = 'state:ist'
)
select ist.k as ist_key,
       w.value::jsonb #>> array['blocks', ist.q[2], 'a'] as adresse,
       w.value::jsonb #>> array['blocks', ist.q[2], 'd', ist.q[3], '0'] as plan_uhrzeit,
       w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '0'] as funktion,
       w.value::jsonb #>> array['blocks', ist.q[2], 'p', ist.q[4], ist.q[3], '1'] as gemeldet,
       ist.v ->> 'von' as ist_von, ist.v ->> 'bis' as ist_bis, ist.v ->> 'st' as ist_status
from m
join ist on ist.q[1] = m.woche and ist.q[2]::int >= m.ziel
left join public.app_state w on w.key = 'plan:week:' || m.woche
order by m.woche, ist.q[2]::int, ist.q[3]::int, ist.q[4]::int
