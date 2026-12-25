-- 25.12.2026 (K7) · NUR LESEN. Was wiegt event_log, und was hätte 20261224016900 in den letzten 7 Tagen erspart ?
-- Ausgabe : Tabellennamen, Zahlen. Kein Inhalt, kein Name, kein Betrag. Zwei Abfragen, einzeln ausführbar.
-- ① Die schwersten Arten der letzten 7 Tage
select e.typ, count(*) as zeilen,
       round(sum(pg_column_size(e.*)) / 1048576.0, 2) as mb,
       round(avg(pg_column_size(e.*))) as bytes_je_zeile,
       round(avg(pg_column_size(e.payload))) as payload_je_zeile
  from public.event_log e where e.am >= now() - interval '7 days'
 group by 1 order by 3 desc limit 20;
-- ② Ersparnis bei den Änderungen, Zeile für Zeile nachgerechnet
with u as (
  select e.typ, e.payload p, (select coalesce(jsonb_object_agg(a.key, a.value), '{}'::jsonb) from jsonb_each(e.payload -> 'alt') a
                               where a.value::text is distinct from (e.payload -> 'neu' -> a.key)::text) d
    from public.event_log e
   where e.am >= now() - interval '7 days' and e.typ like '%.update' and e.quelle_key is null
     and jsonb_typeof(e.payload -> 'alt') = 'object' and jsonb_typeof(e.payload -> 'neu') = 'object')
-- pg_column_size(p) = gespeicherte Grösse (über 2 KB verdichtet) ; der Anteil wird an der unverdichteten Form gemessen
, g as (select p, d, pg_column_size(p) ist, pg_column_size(p || '{}'::jsonb) voll, pg_column_size(p || jsonb_build_object('alt', d)) neu from u)
select count(*) as aenderungen, count(*) filter (where d = '{}'::jsonb) as ohne_unterschied,
       count(*) filter (where ((p -> 'neu') || d)::text is distinct from (p -> 'alt')::text) as rueckbau_ungleich,   -- muss 0 sein
       round(sum(ist) / 1048576.0, 2) as mb_heute,
       round(sum(ist * least(neu::numeric / voll, 1)) / 1048576.0, 2) as mb_neu,
       round(sum(ist * greatest(1 - neu::numeric / voll, 0)) / 1048576.0, 2) as mb_erspart_7_tage
  from g;
