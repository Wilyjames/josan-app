-- Inverse de 20261223361000 (S5-LAGE) : la mesure de la bande. Les compteurs sont perdus ; aucun autre objet n'en dépend.
drop function if exists public.josan_band_messung(integer);
drop function if exists public.josan_band_zaehlen(jsonb);
drop function if exists public.josan_eins_an();
drop table if exists public.josan_band_zaehler;
do $kl$ begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'josan_band_zaehler'; end if;
end $kl$;
