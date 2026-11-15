-- DIAGNOSTIC DE LA BORNE (SELECT seuls) — photo en parts d'event_log au staging (A.mig, 15.11)
-- ① chaque part de la dernière photo : lignes, taille stockée, taille en mémoire (somme des éléments), texte
select tz.teil, tz.anzahl,
       pg_column_size(tz.zeilen) as stocke,
       (select sum(pg_column_size(x)) from jsonb_array_elements(tz.zeilen) x) as somme_elements,
       octet_length(tz.zeilen::text) as texte,
       (select max(pg_column_size(x)) from jsonb_array_elements(tz.zeilen) x) as plus_grosse_ligne
  from public.sicherung_tabellen_teile tz
 where tz.tabelle = 'event_log'
   and tz.sicherung_id = (select st.sicherung_id from public.sicherung_tabellen st
                           where st.tabelle = 'event_log' and st.teile is not null order by st.erstellt_am desc limit 1)
 order by tz.teil;
-- ② la ligne mère : total des lignes, nombre de parts, version de Postgres et compression par défaut
select st.anzahl, st.teile, st.erstellt_am, current_setting('server_version') as pg, current_setting('default_toast_compression') as toast
  from public.sicherung_tabellen st where st.tabelle = 'event_log' and st.teile is not null order by st.erstellt_am desc limit 1;
-- ③ la borne telle que la fonction la lit dans une session neuve (attendu : vide → 67108864)
select coalesce(nullif(current_setting('josan.sicherung_teil_bytes', true), ''), '(vide → 67108864)') as borne_session;
