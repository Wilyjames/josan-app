-- SRV2 (24.12.2026) — LECTURE SEULE, production, à lancer par COORD. Des tailles et des nombres, aucun nom de personne, aucune valeur.
-- Question : la photo de nuit fait 41 Mo ; manque-t-il des tables ?
begin transaction read only;
-- 1 · les deux parts de chaque photo : les tables (41 Mo) et l'ancien magasin, rangé à part depuis 20261223650000
select to_char(s.erstellt_am, 'MM-DD HH24:MI') am, pg_size_pretty(s.gewicht_bytes) tables, (select count(*) from public.sicherung_tabellen t where t.sicherung_id = s.id) nb_tables,
       k.anzahl cles_magasin, pg_size_pretty(k.bytes) magasin, pg_size_pretty(k.bytes_neu) magasin_neuf, (select count(*) from jsonb_object_keys(k.tabellen)) reglages,
       s.ausgelassen, s.ausgelassen_grund
  from public.sicherungen s left join public.sicherung_kv k on k.sicherung_id = s.id where s.art::text = 'taeglich' order by s.erstellt_am desc limit 3;
-- 2 · les tables de saisie qui ont des lignes et ne sont pas dans la dernière photo (attendu : event_log, et ce qui s'est rempli depuis 01:17 UTC ; une table vide n'y est jamais)
select * from (select t.tabelle, t.klasse, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', t.tabelle), false, true, '')))[1]::text::bigint lignes from public.tabellen_klassen t
 where t.klasse::text in ('betrieb', 'gemischt') and to_regclass('public.' || quote_ident(t.tabelle)) is not null
   and not exists (select 1 from public.sicherung_tabellen x where x.tabelle = t.tabelle
        and x.sicherung_id = (select id from public.sicherungen where art::text = 'taeglich' order by erstellt_am desc limit 1))) z where lignes > 0 order by 1;
-- 3 · les tables sans classe : aucune photo ne les prend (attendu : aucune)
select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
   and not exists (select 1 from public.tabellen_klassen t where t.tabelle = c.relname) order by 1;
-- 4 · droits et réglages trop gros pour la photo (plus de 16 Mo), laissés de côté
select t.tabelle, pg_size_pretty(pg_table_size(c.oid)) from public.tabellen_klassen t join pg_class c on c.relname = t.tabelle and c.relnamespace = 'public'::regnamespace
 where t.klasse::text in ('referenz', 'system') and pg_table_size(c.oid) > 16777216 order by pg_table_size(c.oid) desc;
rollback;
