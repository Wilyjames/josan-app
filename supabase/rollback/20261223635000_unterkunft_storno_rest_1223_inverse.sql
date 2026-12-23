-- INVERSE de 20261223635000 — JAMAIS JOUÉ D'OFFICE. Retire ce que l'aller a créé ; rien d'effacé : s'il y a des frais saisis, il s'arrête.
do $do$
declare v_n bigint := 0;
begin
  if to_regclass('public.v2_unterkunft_storno_rest') is not null then
    execute 'select count(*) from public.v2_unterkunft_storno_rest' into v_n;
    if v_n > 0 then raise exception '635000 inverse : % saisie(s) dans v2_unterkunft_storno_rest — à sauver d''abord, rien n''est retiré', v_n; end if;
  end if;
end
$do$;
drop function if exists public.v2_unterkunft_storno_rest_setzen(text, integer);
drop function if exists public.v2_unterkunft_storno_rest_lesen();
drop function if exists public.v2_unterkunft_storno_rest_an();
delete from public.tabellen_klassen where tabelle = 'v2_unterkunft_storno_rest';
drop table if exists public.v2_unterkunft_storno_rest;
