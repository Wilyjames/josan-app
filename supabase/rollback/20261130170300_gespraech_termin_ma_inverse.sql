-- =============================================================================
-- INVERSE de 20261130170300_gespraech_termin_ma.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que des objets NEUFS (aucune fonction existante redéfinie, aucun droit sur une table
-- existante) : deux fonctions, une table et sa ligne de tabellen_klassen. L'inverse les retire.
-- ⚠ M9 (30.11) : l'inverse REFUSE de partir tant que la table porte une ligne : aucune donnée n'est jetée d'office
--  (hier : la table partait avec ses lignes). Si des Gesprächstermine existent, la coordination décide d'abord
--  quoi en faire, puis rejoue l'inverse sur une table vide. Les cloches déjà posées restent
--  (typ gespraech_termin : elles disent un rendez-vous convenu) ; on peut les retirer à la main si le rendez-vous
--  n'a plus cours. Le client retombe de lui-même sur la tâche C43 de L5-v2 (la porte n'existe plus).
-- Rejouable.
-- =============================================================================
do $$
declare
  v_voll boolean := false;
begin
  if to_regclass('public.gespraech_termine') is not null then
    execute 'select exists (select 1 from public.gespraech_termine)' into v_voll;   -- dynamique : la table peut déjà être partie (rejeu)
  end if;
  if v_voll then
    raise exception 'gespraech_termine porte des lignes : inverse refusé, aucune donnée jetée d''office' using errcode = '55000';
  end if;
end;
$$;
drop function if exists public.gespraech_termine_lesen();
drop function if exists public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text);
delete from public.tabellen_klassen where tabelle = 'gespraech_termine';
drop table if exists public.gespraech_termine;
