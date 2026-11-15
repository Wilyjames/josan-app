-- A.mig 15.11 · kit material (2) : lignes « Spur » des parts retirées de la spec (560200) — SELECT SEULS, 0 contenu métier.
-- ① lignes de state:material par part : dans la spec ou non, vivantes (daten non null) ou effacées
with sp as (select jsonb_array_elements(d.spec) ->> 'teil' as teil from public.kv_zeilen_domaenen d where d.domaene = 'material')
select k.teil, (k.teil in (select teil from sp)) as in_spec, count(*) filter (where k.daten is not null and jsonb_typeof(k.daten) <> 'null') as vivantes,
       count(*) filter (where k.daten is null or jsonb_typeof(k.daten) = 'null') as effacees, max(k.geaendert_am) as derniere
  from public.kv_zeilen k where k.schluessel = 'state:material' group by k.teil order by k.teil;
-- ② empreinte : toutes les lignes / seulement les parts de la spec / celle de la forme
with sp as (select jsonb_array_elements(d.spec) ->> 'teil' as teil from public.kv_zeilen_domaenen d where d.domaene = 'material'),
f as (select form ->> 'h' as h from public.kv_zeilen_form where schluessel = 'state:material'),
alle as (select coalesce(jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)), '[]'::jsonb) z
           from public.kv_zeilen k where k.schluessel = 'state:material' and k.daten is not null),
nur as (select coalesce(jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)), '[]'::jsonb) z
           from public.kv_zeilen k where k.schluessel = 'state:material' and k.daten is not null and k.teil in (select teil from sp))
select (select h from f) as h_forme,
       public.kv_zeilen_abdruck_wie((select z from alle), (select h from f)) as h_toutes,
       public.kv_zeilen_abdruck_wie((select z from nur), (select h from f)) as h_spec,
       public.kv_zeilen_abdruck_wie((select z from nur), (select h from f)) = (select h from f) as spec_egale_forme;
