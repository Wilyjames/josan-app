with a as (select distinct katalog_id from public.zwilling_anker where art='glocke' and sicher),
z as (select k.id, k.profile roh, public.zwilling_zeile_profile(k.profile) prof from public.zwilling_katalog k join a on a.katalog_id=k.id),
b as (select z.id, z.roh, array(select p from unnest(z.prof) p where p = any(public.zwilling_buero_profile())) bp from z),
n as (select b.*, (select count(*) from unnest(b.bp) p cross join lateral unnest(public.zwilling_hauptprofil_konten(p)) x) k from b)
select jsonb_build_object('buero', public.zwilling_buero_profile(),
 'vertretung', (select jsonb_object_agg(profil, vertretung) from public.zwilling_vertretung),
 'ohne', (select jsonb_agg(jsonb_build_object('roh',left(roh::text,60),'bp',bp) order by roh::text) from n where k=0)) j
