-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE SEULE, à lancer par COORD2. Aucun nom, aucun montant.

-- M1 · AVANT la pose de c2/ma-lectures-index-1223 : les quatre corps remplacés sont-ils ceux attendus ? « true » partout, sinon ne pas poser et me le dire.
select w.n, md5(replace(p.prosrc, E'\r', '')) = w.m as attendu
  from (values ('app_state_ma_schichten_sicht', '1ec720530194b282b220856586e719fc'), ('app_state_ma_nahe_sicht', '92f8d8aabb41e734a1ba298f0e58cd37'),
               ('app_state_ma_zellen_setzen', '2b90246fe74c605ac621edfaa2ad289d'), ('app_state_ma_plan_sicht', '62087ea89e58384e47b5b59d00b99ecd')) w(n, m)
  left join pg_proc p on p.proname = w.n and p.pronamespace = 'public'::regnamespace order by 2 nulls first, 1;

-- M2 · AVANT et APRÈS : l'index des cellules couvre-t-il les semaines du plan ? à_jour doit valoir semaines. Sinon le gain manque pour les autres (la réponse reste juste).
select count(*) as semaines, count(st.key) as a_jour, (select value ->> 'ma_wochen_index' from public.app_config where key = 'read_from') as interrupteur
  from public.app_state s left join public.app_state_ma_zellen_stand st on st.key = s.key and st.version = s.version
 where position('plan:week:' in s.key) > 0;

-- M3 · CE QUI COÛTE AUJOURD'HUI. L5 cumulait depuis le 22.10. et mélange l'ancien et le nouveau. À lancer DEUX FOIS, à une heure d'écart en journée,
--      les deux résultats gardés avec leur heure : je fais la différence.
select now() at time zone 'Europe/Berlin' as heure, s.queryid::text, s.calls, round(s.total_exec_time) as ms_total, left(regexp_replace(s.query, '\s+', ' ', 'g'), 60) as debut,
       (regexp_match(s.query, 'json_to_record\([^)]*\) AS _?\(?([^)]{0,120})'))[1] as parametres, (regexp_match(s.query, '"?public"?\."?([a-z0-9_]+)"?\('))[1] as fonction
  from extensions.pg_stat_statements s order by s.total_exec_time desc limit 120;

-- M4 · APRÈS la pose : les deux migrations ont-elles vraiment pris (elles ne posent rien, avec un avertissement, si un corps est inattendu) ? « true » deux fois.
select (select prosrc like '%20261223640000%' from pg_proc where oid = to_regprocedure('public.app_state_ma_schichten_sicht(text,text[],text,text)')) as m640000,
       (select prosrc like '%20261223641000%' from pg_proc where oid = to_regprocedure('public.app_state_ma_plan_sicht(jsonb,text,text)')) as m641000;
