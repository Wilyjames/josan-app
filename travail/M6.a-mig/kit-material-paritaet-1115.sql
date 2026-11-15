-- KIT DE LECTURE (SELECT seuls) — parité lies_zeile du domaine material (A.mig, 15.11, pour M6 : kit-lecture-sql.mjs production)
-- Il ne sort AUCUN contenu métier : des clés, des types, des comptes, des empreintes md5 tronquées.
-- ① le domaine et la parité telle que la fonction la donne
select d.domaene, d.muster, jsonb_array_length(d.spec) as teile_spec, d.spec, public.kv_zeilen_lese_paritaet('material') as paritaet
  from public.kv_zeilen_domaenen d where d.domaene = 'material';
-- ② par clé : version KV, version de la forme, empreinte des lignes = celle de la forme ?, recomposition = blob ?
with dom as (select * from public.kv_zeilen_domaenen where domaene = 'material'),
z as (select a.key, a.version, a.value::jsonb as b from public.app_state a, dom
       where a.value is not null and a.key not like 'demo:%' and a.key ~ dom.muster),
zz as (select z.key, coalesce(jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) filter (where k.daten is not null), '[]'::jsonb) as rows,
              count(k.*) filter (where k.daten is not null) as n_rows, count(k.*) filter (where k.daten is null) as n_null
         from z left join public.kv_zeilen k on k.schluessel = z.key group by z.key)
select z.key, z.version, f.kv_version as form_version, zz.n_rows, zz.n_null,
       (public.kv_zeilen_abdruck_wie(zz.rows, f.form ->> 'h') is not distinct from (f.form ->> 'h')) as abdruck_ok,
       (public.kvl_zusammensetzen(dom.spec, zz.rows, true, f.form) = z.b) as gleich,
       f.form ? 'r' as mit_rest, f.form ? 'w' as ganz
  from z join zz using (key) cross join dom left join public.kv_zeilen_form f on f.schluessel = z.key;
-- ③ où : clés du premier niveau qui diffèrent entre le blob (b) et la recomposition (c) — type et longueur seulement
with dom as (select * from public.kv_zeilen_domaenen where domaene = 'material'),
z as (select a.key, a.value::jsonb as b from public.app_state a, dom where a.value is not null and a.key ~ dom.muster),
zz as (select z.key, z.b, public.kvl_zusammensetzen(dom.spec,
         coalesce((select jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null), '[]'::jsonb),
         true, (select f.form from public.kv_zeilen_form f where f.schluessel = z.key)) as c
       from z, dom)
select zz.key, k as teil_haut,
       jsonb_typeof(zz.b -> k) as typ_blob, jsonb_typeof(zz.c -> k) as typ_zeilen,
       case when jsonb_typeof(zz.b -> k) = 'array' then jsonb_array_length(zz.b -> k) end as n_blob,
       case when jsonb_typeof(zz.c -> k) = 'array' then jsonb_array_length(zz.c -> k) end as n_zeilen,
       left(md5(coalesce((zz.b -> k)::text, '')), 10) as md5_blob, left(md5(coalesce((zz.c -> k)::text, '')), 10) as md5_zeilen
  from zz, lateral (select jsonb_object_keys(zz.b) union select jsonb_object_keys(coalesce(zz.c, '{}'::jsonb))) s(k)
 where (zz.b -> k) is distinct from (zz.c -> k)
 order by 1, 2;
-- ④ dans chaque liste qui diffère : éléments absents d'un côté (id ou md5 tronqué) et, à id égal, les champs qui diffèrent (noms seulement)
with dom as (select * from public.kv_zeilen_domaenen where domaene = 'material'),
z as (select a.key, a.value::jsonb as b from public.app_state a, dom where a.value is not null and a.key ~ dom.muster),
zz as (select z.key, z.b, public.kvl_zusammensetzen(dom.spec,
         coalesce((select jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null), '[]'::jsonb),
         true, (select f.form from public.kv_zeilen_form f where f.schluessel = z.key)) as c
       from z, dom),
diff as (select zz.key, s.k, zz.b -> s.k as lb, zz.c -> s.k as lc
           from zz, lateral jsonb_object_keys(zz.b) s(k)
          where jsonb_typeof(zz.b -> s.k) = 'array' and (zz.b -> s.k) is distinct from (zz.c -> s.k)),
eb as (select d.key, d.k, e.x, e.n from diff d, jsonb_array_elements(d.lb) with ordinality e(x, n)),
ec as (select d.key, d.k, e.x, e.n from diff d, jsonb_array_elements(coalesce(d.lc, '[]'::jsonb)) with ordinality e(x, n))
select 'nur_im_blob' as seite, eb.key, eb.k as teil, eb.n as pos, eb.x ->> 'id' as id, left(md5(eb.x::text), 10) as md5
  from eb where not exists (select 1 from ec where ec.key = eb.key and ec.k = eb.k and ec.x = eb.x)
union all
select 'nur_in_zeilen', ec.key, ec.k, ec.n, ec.x ->> 'id', left(md5(ec.x::text), 10)
  from ec where not exists (select 1 from eb where eb.key = ec.key and eb.k = ec.k and eb.x = ec.x)
order by 2, 3, 1, 4
limit 200;
select eb.k as teil, eb.x ->> 'id' as id,
       (select array_agg(f order by f) from (select jsonb_object_keys(eb.x) f union select jsonb_object_keys(ec.x)) u
         where (eb.x -> f) is distinct from (ec.x -> f)) as felder_anders
  from (select d.k, e.x from (select s.k, zz.b -> s.k as lb, zz.c -> s.k as lc from
         (select z.key, z.b, public.kvl_zusammensetzen(dom.spec,
            coalesce((select jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null), '[]'::jsonb),
            true, (select f.form from public.kv_zeilen_form f where f.schluessel = z.key)) as c
            from (select a.key, a.value::jsonb as b from public.app_state a, public.kv_zeilen_domaenen d0 where d0.domaene = 'material' and a.value is not null and a.key ~ d0.muster) z,
                 public.kv_zeilen_domaenen dom where dom.domaene = 'material') zz,
         lateral jsonb_object_keys(zz.b) s(k) where jsonb_typeof(zz.b -> s.k) = 'array') d,
         jsonb_array_elements(d.lb) e(x)) eb
  join (select d.k, e.x from (select s.k, zz.c -> s.k as lc from
         (select z.key, public.kvl_zusammensetzen(dom.spec,
            coalesce((select jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) from public.kv_zeilen k where k.schluessel = z.key and k.daten is not null), '[]'::jsonb),
            true, (select f.form from public.kv_zeilen_form f where f.schluessel = z.key)) as c
            from (select a.key from public.app_state a, public.kv_zeilen_domaenen d0 where d0.domaene = 'material' and a.value is not null and a.key ~ d0.muster) z,
                 public.kv_zeilen_domaenen dom where dom.domaene = 'material') zz,
         lateral jsonb_object_keys(zz.c) s(k) where jsonb_typeof(zz.c -> s.k) = 'array') d,
         jsonb_array_elements(d.lc) e(x)) ec
    on ec.k = eb.k and (ec.x ->> 'id') = (eb.x ->> 'id') and ec.x <> eb.x
 limit 100;
