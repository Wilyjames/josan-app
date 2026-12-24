with d as (
  select e from public.app_state a, jsonb_array_elements(a.value::jsonb) e
   where a.key = 'state:dokumente' and jsonb_typeof(e) = 'object' and e ->> 'vorlage' like 'LNW-%'
), z as (
  select e ->> 'vorlage' as vorlage, coalesce(e ->> 'lnProjekt', '') <> '' as buero, coalesce(e ->> 'zustand', '?') as zustand,
         coalesce(e ->> 'lnNummer', '') <> '' as nummer,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'unterschriften') = 'array' then e -> 'unterschriften' else '[]' end) u where u ->> 'zone' = 'ln_management') as signiert,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'entscheidungen') = 'array' then e -> 'entscheidungen' else '[]' end) x where x ->> 'art' = 'freigabe') as frei,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p -> 'quittung' is null) as offen,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p ->> 'feld' like 'sakra%') as sakra_offen
    from d)
select vorlage, buero, zustand, count(*) as anzahl, count(*) filter (where nummer) as mit_nummer,
       count(*) filter (where signiert) as buero_signiert, count(*) filter (where frei) as freigegeben,
       count(*) filter (where offen) as pflicht_offen, count(*) filter (where sakra_offen) as sakra_offen
  from z group by 1, 2, 3 order by 2 desc, 1, 3
