-- Z1, lecture n° 20 (24.12.2026), pour COORD : pourquoi l'app relit-elle deux fois la même clé ? Ce que répond la porte « par lignes », clé par clé. LECTURE SEULE.
-- Quelques secondes. Des noms de clés, un mot, des millisecondes, des tailles. Aucun contenu. conf, conf2, verf, notifstatus et chat : comptés ensemble, jamais nommés.
-- Résultat dans docs/plan-1217/compte4/reprise-1224/Z1-LECTURE-20-ERGEBNIS.txt.
begin transaction read only;
set local statement_timeout = '30s';
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and role = 'disposition' and aktiv order by created_at limit 1), 'role', 'authenticated')::text, true) is not null as ok;
with k as materialized (
  select a.key from public.app_state a cross join lateral public.kv_zeilen_domaene(a.key) d where a.key like 'state:%' and d.domaene is not null and public.lies_zeile_an(d.domaene) order by length(a.value) desc limit 60
), l as materialized (
  select k.key, x.quelle, x.grund, x.stand is not null as stand, length(x.value) as n, x.ms from k cross join lateral (
    select z.quelle, z.grund, z.stand, z.value, round((extract(epoch from clock_timestamp() - t.t0) * 1000)::numeric, 1) as ms
      from (select clock_timestamp() t0, k.key kk offset 0) t cross join lateral (select * from public.kv_zeilen_neu_lesen(array[t.kk], array[null]::text[]) offset 0) z offset 0) x
)
select 'chefin' as profil, case when l.key ~ '^state:(conf|conf2|verf|notifstatus)$' then 'magasins fermés' else l.key end as cle, l.quelle, l.grund, bool_and(l.stand) as stand, round(sum(l.n) / 1024.0) as ko, sum(l.ms) as ms, count(*) as n
  from l group by 2, 3, 4 order by 4 nulls last, 6 desc nulls last;
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'einsatzleiter' and role = 'disposition' and aktiv order by created_at limit 1), 'role', 'authenticated')::text, true) is not null as ok;
with k as materialized (
  select a.key from public.app_state a cross join lateral public.kv_zeilen_domaene(a.key) d where a.key like 'state:%' and d.domaene is not null and public.lies_zeile_an(d.domaene) order by length(a.value) desc limit 60
), l as materialized (
  select k.key, x.quelle, x.grund, x.stand is not null as stand, length(x.value) as n, x.ms from k cross join lateral (
    select z.quelle, z.grund, z.stand, z.value, round((extract(epoch from clock_timestamp() - t.t0) * 1000)::numeric, 1) as ms
      from (select clock_timestamp() t0, k.key kk offset 0) t cross join lateral (select * from public.kv_zeilen_neu_lesen(array[t.kk], array[null]::text[]) offset 0) z offset 0) x
)
select 'einsatzleiter' as profil, case when l.key ~ '^state:(conf|conf2|verf|notifstatus)$' then 'magasins fermés' else l.key end as cle, l.quelle, l.grund, bool_and(l.stand) as stand, round(sum(l.n) / 1024.0) as ko, sum(l.ms) as ms, count(*) as n
  from l group by 2, 3, 4 order by 4 nulls last, 6 desc nulls last;
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'lohn' and role = 'disposition' and aktiv order by created_at limit 1), 'role', 'authenticated')::text, true) is not null as ok;
with k as materialized (
  select a.key from public.app_state a cross join lateral public.kv_zeilen_domaene(a.key) d where a.key like 'state:%' and d.domaene is not null and public.lies_zeile_an(d.domaene) order by length(a.value) desc limit 60
), l as materialized (
  select k.key, x.quelle, x.grund, x.stand is not null as stand, length(x.value) as n, x.ms from k cross join lateral (
    select z.quelle, z.grund, z.stand, z.value, round((extract(epoch from clock_timestamp() - t.t0) * 1000)::numeric, 1) as ms
      from (select clock_timestamp() t0, k.key kk offset 0) t cross join lateral (select * from public.kv_zeilen_neu_lesen(array[t.kk], array[null]::text[]) offset 0) z offset 0) x
)
select 'lohn' as profil, case when l.key ~ '^state:(conf|conf2|verf|notifstatus)$' then 'magasins fermés' else l.key end as cle, l.quelle, l.grund, bool_and(l.stand) as stand, round(sum(l.n) / 1024.0) as ko, sum(l.ms) as ms, count(*) as n
  from l group by 2, 3, 4 order by 4 nulls last, 6 desc nulls last;
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'kraftstoff' and role = 'disposition' and aktiv order by created_at limit 1), 'role', 'authenticated')::text, true) is not null as ok;
with k as materialized (
  select a.key from public.app_state a cross join lateral public.kv_zeilen_domaene(a.key) d where a.key like 'state:%' and d.domaene is not null and public.lies_zeile_an(d.domaene) order by length(a.value) desc limit 60
), l as materialized (
  select k.key, x.quelle, x.grund, x.stand is not null as stand, length(x.value) as n, x.ms from k cross join lateral (
    select z.quelle, z.grund, z.stand, z.value, round((extract(epoch from clock_timestamp() - t.t0) * 1000)::numeric, 1) as ms
      from (select clock_timestamp() t0, k.key kk offset 0) t cross join lateral (select * from public.kv_zeilen_neu_lesen(array[t.kk], array[null]::text[]) offset 0) z offset 0) x
)
select 'kraftstoff' as profil, case when l.key ~ '^state:(conf|conf2|verf|notifstatus)$' then 'magasins fermés' else l.key end as cle, l.quelle, l.grund, bool_and(l.stand) as stand, round(sum(l.n) / 1024.0) as ko, sum(l.ms) as ms, count(*) as n
  from l group by 2, 3, 4 order by 4 nulls last, 6 desc nulls last;
-- les appels depuis la dernière remise à zéro : combien par porte
select m.porte, sum(s.calls) as appels, round(sum(s.total_exec_time)) as ms from pg_stat_statements s
  cross join lateral (select (regexp_match(s.query, '"public"\."(kv_zeilen_neu_lesen|kv_zeilen_lesen|kv_tabellen_lesen_versioniert|kv_tabellen_lesen|oeffnung_buendel_lesen)"'))[1] as porte) m
 where m.porte is not null group by 1 order by 2 desc;
rollback;
