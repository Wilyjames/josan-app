-- =============================================================================
-- INVERSE de 20261204202220_netz_material_rueckgabe_lage.sql (M40-T6AB, lot T6a-bis, décision M10 47). JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que netz:material_lage_1204 dit « an ». Retire les 3 fonctions neuves. Aucune table, aucune donnée.
-- =============================================================================
do $$
begin
  if public.netz_material_lage_an() then
    raise exception 'netz:material_lage_1204 ist an — zuerst ausschalten' using errcode = '55000';
  end if;
end;
$$;

drop function if exists public.netz_signal_regler_material_lage();
drop function if exists public._mat_rg_positionen(jsonb, jsonb, jsonb, timestamptz);
drop function if exists public.netz_material_lage_an();
