-- =============================================================================
-- INVERSE de 20261223302000_josan_lauf_einmal_1223 : retire les portes, puis la table si elle est VIDE ; sinon elle reste, sans lecteur
-- (aucune donnée jetée). À jouer AVANT l'inverse de 20261223300000 (josan_handeln_voll_an). Rejouable.
-- =============================================================================
drop function if exists public.josan_lauf_melden(text, boolean, text);
drop function if exists public.josan_lauf_nehmen(text, text);
drop function if exists public.josan_lauf_garde(text);
do $$
begin
  if to_regclass('public.josan_lauf') is not null then
    if not exists (select 1 from public.josan_lauf) then
      drop table public.josan_lauf;
      delete from public.tabellen_klassen where tabelle = 'josan_lauf';
    else
      raise notice 'josan_lauf : des lignes existent, la table reste';
    end if;
  end if;
end $$;
