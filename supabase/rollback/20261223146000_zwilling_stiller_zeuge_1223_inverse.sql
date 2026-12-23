-- INVERSE de 20261223146000_zwilling_stiller_zeuge_1223.sql : le témoin d'hier (un fait reste ouvert tant qu'un compte ne l'a pas retiré).
-- Les deux tables ne contiennent que des heures de passage ; elles ne servent à rien d'autre.
drop trigger if exists zwilling_stiller_zeuge_trg on public.zwilling_fakten;
drop trigger if exists zwilling_zeuge_merken_trg on public.zwilling_fakten;
drop function if exists public.zwilling_stiller_zeuge();
drop function if exists public.zwilling_zeuge_merken();
drop table if exists public.zwilling_rueckzug;
drop table if exists public.zwilling_zeuge;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    delete from public.tabellen_klassen where tabelle in ('zwilling_zeuge', 'zwilling_rueckzug');
  end if;
end
$kl$;
