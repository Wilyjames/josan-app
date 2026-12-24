-- Inverse de 20261224000600. ATTENTION : les confirmations « Lohn bezahlt » sont des faits, pas un cache. Si la table n'est pas vide, elle reste, fermée à tous,
-- et la pose suivante la retrouve ; vide, elle part. L'app sans ces portes ne montre plus l'étape « Auszahlung ».
drop function if exists public.lohn_auszahlung_zuruecknehmen(text, text[], text);
drop function if exists public.lohn_auszahlung_bestaetigen(text, text[], date);
drop function if exists public.lohn_auszahlungen_lesen(text);
drop function if exists public.lohn_auszahlung_garde(text[]);
do $i$
declare n bigint;
begin
  if to_regclass('public.lohn_auszahlungen') is null then return; end if;
  execute 'select count(*) from public.lohn_auszahlungen' into n;
  if n > 0 then raise notice '20261224000600 : % confirmation(s) gardée(s), la table reste', n; return; end if;
  drop table public.lohn_auszahlungen;
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'lohn_auszahlungen'; end if;
end
$i$;
