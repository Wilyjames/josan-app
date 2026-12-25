-- INVERSE de 20261224016200_zwilling_ersatz_server_1224 (jamais joué d'office). Les verdicts notés partent avec la table ; aucun ordre, aucun plan n'est touché.
do $$ begin if to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'zwilling-ersatz') then perform cron.unschedule('zwilling-ersatz'); end if; end $$;
drop function if exists public.zwilling_ersatz_vergleich();
drop function if exists public.zwilling_ersatz_ticken();
drop function if exists public.zwilling_ersatz_tor(text, text);
drop function if exists public.zwilling_ersatz_speichern(uuid, jsonb);
drop function if exists public.zwilling_ersatz_nehmen();
drop function if exists public.zwilling_ersatz_offen(timestamptz);
drop function if exists public.zwilling_ersatz_server_an();
drop table if exists public.zwilling_ersatz_verbraucht;
drop table if exists public.zwilling_ersatz_uhr;
drop table if exists public.zwilling_ersatz_probe;
do $$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle in ('zwilling_ersatz_probe', 'zwilling_ersatz_uhr', 'zwilling_ersatz_verbraucht'); end if; end $$;
