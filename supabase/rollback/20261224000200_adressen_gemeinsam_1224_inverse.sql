-- Inverse de 20261224000200 : éteindre d'abord la clé fix:adressen_server_1224. Les réponses gardées sont un cache : rien d'autre ne se perd.
drop function if exists public.adressen_merken_1224(text, text, jsonb);
drop function if exists public.adressen_gemerkt_1224(text);
drop function if exists public.adressen_form_1224(text, jsonb);
do $$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'adressen_antwort_1224'; end if; end $$;
drop table if exists public.adressen_antwort_1224;
