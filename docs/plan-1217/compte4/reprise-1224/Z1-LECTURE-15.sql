-- Z1, lecture n° 15 (24.12.2026), pour COORD : la copie ancienne d'une semaine (app_state) dit-elle la même chose que le plan rangé ? LECTURE SEULE, des nombres.
-- Environ 1 s. Aucun nom, aucune semaine nommée. Résultat dans Z1-LECTURE-15-ERGEBNIS.txt.
begin transaction read only;
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) order by id limit 1), 'role', 'authenticated')::text, true) is not null as bereit;
with w as materialized (select w.tag from public.plan_wochen w where w.kopf is not null and w.deleted_at is null and w.monday + 6 between current_date - 241 and current_date + 421),
 p as materialized (select public.plan_wochen_lesen(array(select tag from w)) j),
 z as materialized (select w.tag, (p.j -> w.tag -> 'woche')::jsonb plan, s.value roh, case when s.value ~ '^\s*\{' then s.value::jsonb end kopie from w cross join p left join public.app_state s on s.key = 'plan:week:' || w.tag)
select count(*) semaines, count(z.roh) avec_copie, count(*) filter (where z.kopie = z.plan) egales,
       count(*) filter (where z.kopie is not null and z.kopie <> z.plan and (z.kopie -> 'blocks') = (z.plan -> 'blocks')) egales_sauf_entete,
       count(*) filter (where z.roh = z.plan::text) meme_texte, sum(octet_length(z.roh)) filter (where z.kopie = z.plan) / 1024 ko_egales, sum(octet_length(z.roh)) / 1024 ko_copies from z;
rollback;
