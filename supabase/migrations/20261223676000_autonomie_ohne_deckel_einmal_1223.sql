-- =============================================================================
-- 20261223676000 · autonomie_ohne_deckel_tx() : LA CLÉ LUE UNE FOIS PAR INSTRUCTION (P1-GARDES, 24.12.2026). À poser par COORD2.
--
-- CONSTAT (banc reseau-n1-eine-hand-einmal, 24.12) : depuis 20261221950000, chaque appel relit la ligne « read_from » de app_config. Le
--   plafond d'autonomie (zwilling_autonomie_grenze) l'appelle une fois par élément : 228 appels = 224 lectures de plus. Ses sœurs
--   zwilling_regler_tx, zwilling_stufe5_tx et zwilling_autopilot_tx ne lisent qu'une fois par instruction ; celle-ci en portait le nom, pas l'effet.
-- ICI : le même procédé que 20261214110000. La valeur est retenue pour l'instruction en cours, et relue dès que app_config a bougé dans la
--   transaction. MÊME réponse qu'avant, même clé (fix:autonomie_ohne_deckel_1221), aucune clé allumée ni éteinte, mêmes droits.
-- Dépend de 20261221950000. Inverse : supabase/rollback/20261223676000_autonomie_ohne_deckel_einmal_1223_inverse.sql
-- =============================================================================
create or replace function public.autonomie_ohne_deckel_tx()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.autonomie_ohne_deckel', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce((select value ->> 'fix:autonomie_ohne_deckel_1221' from public.app_config where key = 'read_from'), '') = 'an';
  perform set_config('josan.autonomie_ohne_deckel', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.autonomie_ohne_deckel_tx() from public, anon, authenticated;
