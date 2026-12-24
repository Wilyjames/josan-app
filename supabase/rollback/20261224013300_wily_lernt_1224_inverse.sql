-- Inverse de 20261224013300_wily_lernt_1224.sql : éteindre d'abord la clé josan:wily_lernt_1224. La table s'en va avec les phrases apprises.
drop function if exists public.wily_lernt_setzen(text, text, text);
drop function if exists public.wily_lernt_liste();
drop function if exists public.wily_lernt_lesen();
drop function if exists public.wily_lernt_melden(text, text);
drop function if exists public.wily_lernt_pruefen(text);
drop function if exists public.wily_lernt_kern(text);
drop function if exists public.wily_lernt_an();
drop table if exists public.wily_lernt;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'wily_lernt'; end if;
end
$kl$;
