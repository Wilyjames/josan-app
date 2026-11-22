with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk,
         to_date(split_part(substr(w.key, 11), '.', 1) || '.' || split_part(split_part(substr(w.key, 11), '-', 1), '.', 2) || '.' || right(substr(w.key, 11), 2), 'DD.MM.YY') as montag
  from public.app_state w
  where w.key in ('plan:week:09.11-15.11.26', 'plan:week:16.11-22.11.26', 'plan:week:23.11-29.11.26')),
e as (
  select split_part(k.eintrag_id, '_', 1) as woche,
         public.app_state_ma_namensschluessel(substr(k.eintrag_id, strpos(k.eintrag_id, '_') + 1)) as nk,
         s.value ->> 'st' as st, s.value -> 'snap' as snap,
         regexp_match(s.key, '^b(\d+):t(\d+):p(\d+)$') as m
  from public.bestaetigung_kv_eintraege k,
       jsonb_each(case when jsonb_typeof(k.daten -> 'schichten') = 'object' then k.daten -> 'schichten' else '{}'::jsonb end) s
  where k.quelle = 'state:conf2' and strpos(k.eintrag_id, '_') > 1),
z as (
  select e.woche, e.nk, e.st, e.snap, w.wk, w.montag, e.m[2]::int as d,
         w.wk -> 'blocks' -> (e.m[1]::int) as blk,
         w.wk -> 'blocks' -> (e.m[1]::int) -> 'p' -> (e.m[3]::int) -> (e.m[2]::int) as c
  from e join wochen w using (woche) where e.m is not null),
j as (
  select z.*,
    public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zk,
    to_char(montag + d, 'YYYY-MM-DD') as plan_d,
    public.app_state_ma_namensschluessel(coalesce(nullif(blk -> 't' ->> d, ''),
      (select x from jsonb_array_elements_text(case when jsonb_typeof(blk -> 't') = 'array' then blk -> 't' else '[]'::jsonb end) x where x <> '' limit 1), '—')) as plan_b,
    public.app_state_ma_namensschluessel(blk -> 'd' -> d ->> 8) as plan_t
  from z),
u as (
  select j.*,
    (zk is null) as leer,
    (zk is not null and zk is distinct from nk) as fremd,
    (zk is not distinct from nk and jsonb_typeof(snap) = 'object' and (
        (snap ->> 'd') is distinct from plan_d
        or public.app_state_ma_namensschluessel(snap ->> 'b') is distinct from plan_b
        or public.app_state_ma_namensschluessel(snap ->> 't') is distinct from plan_t)) as abdruck_anders
  from j)
select woche, count(*) as eintraege,
  count(*) filter (where leer or fremd) as verwaist,
  count(*) filter (where leer) as verwaist_zelle_leer,
  count(*) filter (where fremd) as verwaist_andere_person,
  count(*) filter (where (leer or fremd) and st = 'bestaetigt') as verwaist_bestaetigt,
  count(*) filter (where abdruck_anders) as abdruck_anders,
  count(*) filter (where abdruck_anders and st = 'bestaetigt') as abdruck_anders_bestaetigt,
  count(*) filter (where abdruck_anders and (snap ->> 'd') is distinct from plan_d) as davon_tag_anders,
  count(*) filter (where abdruck_anders and (snap ->> 'd') is not distinct from plan_d and public.app_state_ma_namensschluessel(snap ->> 'b') is distinct from plan_b) as davon_baustelle_anders,
  count(*) filter (where zk is not distinct from nk and jsonb_typeof(snap) is distinct from 'object') as ohne_snap
from u group by woche order by woche;
