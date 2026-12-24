-- Inverse de 20261224000100 : éteindre d'abord la clé fix:adressen_server_1224. Les réponses gardées sont un cache : rien d'autre ne se perd.
drop function if exists public.adressen_reihe_nehmen_1224(uuid, text);
drop function if exists public.adressen_merken_1224(text, jsonb, boolean);
drop function if exists public.adressen_gemerkt_1224(text);
drop table if exists public.adressen_konto_1224;
drop table if exists public.adressen_reihe_1224;
drop table if exists public.adressen_antwort_1224;
do $kl$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle in ('adressen_antwort_1224', 'adressen_reihe_1224', 'adressen_konto_1224'); end if; end $kl$;
