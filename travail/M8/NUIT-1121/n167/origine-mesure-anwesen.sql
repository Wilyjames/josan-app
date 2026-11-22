with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk from public.app_state w
  where w.key like 'plan:week:%' and to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') between current_date - 56 and current_date + 7),
e as (
  select regexp_match(k.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$') as m, k.daten
  from public.durchfuehrung_kv_eintraege k where k.quelle = 'state:anwesen'),
j as (
  select e.m[1] as woche, e.daten,
    jsonb_typeof(e.daten) as form,
    w.wk -> 'blocks' -> (e.m[2]::int) -> 'p' -> (e.m[4]::int) -> (e.m[3]::int) as c
  from e join wochen w on w.woche = e.m[1] where e.m is not null),
q as (
  select j.*, btrim(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zname,
    case when form = 'object' and coalesce(daten ->> 'von', '') = '' then btrim(coalesce(daten ->> 'name', '')) else '' end as selbst from j)
select woche, count(*) as eintraege,
  count(*) filter (where form = 'object') as als_objekt,
  count(*) filter (where zname = '') as position_leer,
  count(*) filter (where selbst <> '') as selbst_gemeldet,
  count(*) filter (where selbst <> '' and zname <> '' and public.app_state_ma_namensschluessel(selbst) is distinct from public.app_state_ma_namensschluessel(zname)) as selbst_gemeldet_andere_person_am_platz,
  count(*) filter (where form = 'object' and coalesce(daten ->> 'von', '') = 'sakra') as vom_sakra
from q group by woche order by to_date(split_part(woche, '-', 2), 'DD.MM.YY') desc;
