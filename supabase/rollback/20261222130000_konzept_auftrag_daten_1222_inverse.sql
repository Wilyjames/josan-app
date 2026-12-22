-- ============================================================
--  INVERSE de supabase/migrations/20261222130000_konzept_auftrag_daten_1222.sql (C2-PS-KONZEPT-ENTSCHEIDUNG-2, 22.12.2026).
--  Retire les deux tables (et ce qui y a été saisi : Art des Auftrags, Vertragspriorität, Stand der Lose), leurs
--  déclencheurs et règles, la fonction de lecture par projet, les quatre fonctions d'aide et les deux lignes de classe.
--  Rien d'autre n'en dépend : aucune autre table ni fonction ne les lit. La clé read_from n'est pas touchée.
-- ============================================================
drop function if exists public.konzept_auftrag_je_projekt();
drop function if exists public.konzept_auftrag_texte(jsonb);
drop table if exists public.projekt_auftrag;
drop table if exists public.v2_los_stand;
drop function if exists public.konzept_auftrag_daten_stempel();
drop function if exists public.konzept_los_entscheider();
drop function if exists public.konzept_auftrag_daten_an();
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    delete from public.tabellen_klassen where tabelle in ('projekt_auftrag', 'v2_los_stand');
  end if;
end
$kl$;
