-- SAUVEGARDE-PERF (train 45) · kit M6 · SELECT SEUL (lecture, rollback). Joué par M6, jamais par une fenêtre.
-- [1] la taille de chaque photo backup:* en base (ce que la carte Datensicherung relit à l'ouverture sous AUS)
select key, pg_column_size(value) as octets, value->>'erstelltAm' as erstellt_am, value->>'typ' as typ
  from public.app_state where key like 'backup:%' order by octets desc;
-- [2] ce qu'une photo complète (sammleBackup) emporterait aujourd'hui, par famille
select split_part(key, ':', 1) || ':' || split_part(key, ':', 2) as famille, count(*) as cles, sum(pg_column_size(value)) as octets
  from public.app_state where value is not null group by 1 order by 3 desc limit 25;
