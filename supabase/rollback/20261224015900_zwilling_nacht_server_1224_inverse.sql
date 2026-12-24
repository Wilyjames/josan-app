-- INVERSE de 20261224015900_zwilling_nacht_server_1224 (jamais joué d'office). Les résultats déjà gardés dans zwilling_nacht_probe restent (l'app les lit).
do $$ begin if to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'zwilling-nacht') then perform cron.unschedule('zwilling-nacht'); end if; end $$;
drop function if exists public.zwilling_nacht_ticken(timestamptz);
drop function if exists public.zwilling_nacht_tor(text, text);
drop function if exists public.zwilling_nacht_scheitern(uuid, text);
drop function if exists public.zwilling_nacht_speichern(uuid, jsonb);
drop function if exists public.zwilling_nacht_nehmen();
drop function if exists public.zwilling_nacht_server_an();
drop table if exists public.zwilling_nacht_verbraucht;
drop table if exists public.zwilling_nacht_uhr;
drop table if exists public.zwilling_nacht_lauf;
do $$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle in ('zwilling_nacht_lauf', 'zwilling_nacht_uhr', 'zwilling_nacht_verbraucht'); end if; end $$;
