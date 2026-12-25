-- ZWILLING-SMART-3, 25.12.2026 : LA NUIT AU SERVEUR, UN PASSAGE COMPLET AU PROJET DE TEST (jamais en production). Demain et les six jours suivants, sans appareil ouvert.
-- Il faut : 008800, 015900 et 017700 posées ; « zwilling-nacht » déployée ; adresse et secret (SMART3-MESSEN-NACHT-1224.sql, ① et ①b).
-- Rien n'est écrit au plan. Rien n'est envoyé. Durée : environ 20 à 40 minutes, un appel par minute.

-- ① Avant : l'état des clés (à garder pour ⑥) et l'empreinte du plan.
select value ->> 'zwilling:nacht_server_1224' as nacht_server, value ->> 'zwilling:nacht_woche_1224' as woche, value ->> 'zwilling:nacht_probe_1224' as probe, value ->> 'zwilling:nacht_teilen_1224' as teilen from public.app_config where key = 'read_from';
select md5(string_agg(tag || ':' || version::text || ':' || coalesce(struktur_hash, ''), ',' order by tag)) as plan_vorher from public.plan_wochen;

-- ② Allumer, au TEST seulement, et faire battre l'horloge maintenant (elle croit qu'il est 02:30 aujourd'hui).
update public.app_config set value = value || '{"zwilling:nacht_server_1224":"an","zwilling:nacht_woche_1224":"an","zwilling:nacht_probe_1224":"an","zwilling:nacht_teilen_1224":"an"}'::jsonb where key = 'read_from';
delete from public.zwilling_nacht_lauf;
select cron.schedule('zwilling-nacht-beweis', '* * * * *', $c$ select public.zwilling_nacht_ticken(((now() at time zone 'Europe/Berlin')::date + time '02:30') at time zone 'Europe/Berlin') $c$);

-- ③ Regarder. Fini quand les sept lignes disent « fertig ». ms_max : la plus longue tranche (limite de la plateforme : 2 s de processeur).
select tag, stand, grund, scheiben, ms_summe, ms_max, jsonb_array_length(teile) as pannen, round(extract(epoch from fertig_am - begonnen_am)) as sekunden from public.zwilling_nacht_lauf order by tag;
select letzter_grund, letzter_aufruf from public.zwilling_nacht_uhr;

-- ④ Arrêter l'horloge de la preuve.
select cron.unschedule('zwilling-nacht-beweis');

-- ⑤ Lu par deux profils avec LEURS droits, puis par un Mitarbeiter (attendu : refus 42501). À jouer bloc par bloc.
begin; select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'einsatzleiter' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true); set local role authenticated;
  select public.zwilling_nacht_woche_lesen((now() at time zone 'Europe/Berlin')::date); rollback;
begin; select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'teamleiter' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true); set local role authenticated;
  select public.zwilling_nacht_woche_lesen((now() at time zone 'Europe/Berlin')::date); rollback;
begin; select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where role = 'mitarbeiter' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true); set local role authenticated;
  select public.zwilling_nacht_woche_lesen((now() at time zone 'Europe/Berlin')::date); rollback;
-- La charge de la base (si pg_stat_statements est là).
select calls, round(total_exec_time) as ms, round(mean_exec_time::numeric, 1) as ms_je_ruf, left(query, 90) as was from pg_stat_statements where query ilike '%zwilling_nacht_%' or query ilike '%netz_plan_wochen_lesen%' order by total_exec_time desc limit 8;

-- ⑥ Après : l'empreinte doit être la même qu'en ① (si personne n'a changé le plan entre-temps), aucun nom gardé (0), et les clés remises comme en ①.
select md5(string_agg(tag || ':' || version::text || ':' || coalesce(struktur_hash, ''), ',' order by tag)) as plan_nachher from public.plan_wochen;
select count(*) as mit_namen from public.zwilling_nacht_lauf where eingang is not null or proben is not null;
-- update public.app_config set value = value || '{"zwilling:nacht_server_1224":"aus"}'::jsonb where key = 'read_from';
