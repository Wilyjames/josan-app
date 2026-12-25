-- 25.12.2026 (K7) · NUR LESEN. Was wiegt event_log, und was hätte 20261224016900 in den letzten 7 Tagen erspart ?
-- Ausgabe : Tabellennamen, Zahlen. Kein Inhalt, kein Name, kein Betrag. Zwei Abfragen, einzeln ausführbar.
-- ① Die schwersten Arten der letzten 7 Tage
select e.typ, count(*) as zeilen,
       round(sum(pg_column_size(e.*)) / 1048576.0, 2) as mb,
       round(avg(pg_column_size(e.*))) as bytes_je_zeile,
       round(avg(pg_column_size(e.payload))) as payload_je_zeile
  from public.event_log e where e.am >= now() - interval '7 days'
 group by 1 order by 3 desc limit 20;
-- ② Ersparnis bei den Änderungen, Zeile für Zeile nachgerechnet, auch die grossen Objekte (> 4 KB, nur geänderte Schlüssel)
with u as materialized (
  select e.typ, e.payload p, pg_column_size(e.payload) ist, e.payload -> 'alt' a, e.payload -> 'neu' n from public.event_log e
   where e.am >= now() - interval '7 days' and e.typ like '%.update' and e.quelle_key is null and not e.payload ? 'teil'
     and jsonb_typeof(e.payload -> 'alt') = 'object' and jsonb_typeof(e.payload -> 'neu') = 'object'),
s as (
  select u.typ, u.ist, u.p, x.*, y.*
    from u
   cross join lateral (select coalesce(jsonb_object_agg(c.key, case when g.gross then (select coalesce(jsonb_object_agg(k.key, k.value), '{}') from jsonb_each(c.value) k where k.value::text is distinct from (u.n -> c.key -> k.key)::text) else c.value end), '{}') d_alt
                         from jsonb_each(u.a) c cross join lateral (select jsonb_typeof(c.value) = 'object' and jsonb_typeof(u.n -> c.key) = 'object' and greatest(pg_column_size(c.value), pg_column_size(u.n -> c.key)) > 4096 gross) g
                        where c.value::text is distinct from (u.n -> c.key)::text) x
   cross join lateral (select jsonb_object_agg(c.key, case when g.gross then (select coalesce(jsonb_object_agg(k.key, k.value), '{}') from jsonb_each(c.value) k where k.value::text is distinct from (u.a -> c.key -> k.key)::text) else c.value end) d_neu, 110 * count(*) filter (where g.gross) teil
                         from jsonb_each(u.n) c cross join lateral (select jsonb_typeof(c.value) = 'object' and jsonb_typeof(u.a -> c.key) = 'object' and greatest(pg_column_size(c.value), pg_column_size(u.a -> c.key)) > 4096 gross) g) y),
m as (select typ, ist, least(ist, pg_column_size(jsonb_build_object('alt', d_alt, 'neu', d_neu)) + teil) neu from s)
-- mb_neu ist eher zu hoch : unverdichtet gerechnet, höchstens die heutige Grösse
select coalesce(typ, 'ALLE') as typ, count(*) as aenderungen, round(sum(ist) / 1048576.0, 2) as mb_heute, round(sum(neu) / 1048576.0, 2) as mb_neu,
       round((sum(ist) - sum(neu)) / 1048576.0, 2) as mb_erspart_7_tage
  from m group by rollup (typ) order by mb_erspart_7_tage desc limit 12;
