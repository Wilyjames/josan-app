-- =============================================================================
-- 20261213620000 · ZWILLING — LA CLÉ « alle_sinne » LUE UNE FOIS PAR INSTRUCTION (HF1, zéro rouge, 13.12.2026 ;
-- clé zwilling:alle_sinne_1213, inchangée).
-- Le défaut, mesuré : 20261213120000 fait appeler zwilling_alle_sinne_an() par netz_motor_stufe, POUR CHAQUE élément
-- (niveau > 1, hors simulation). La fonction lisait app_config à chaque appel : 275 éléments × 4 actions = 746 lectures
-- d'app_config au lieu de 14 (banc netz-echt-alles-1202-pglite ⑦, règle R3 : « app_config lue autant de fois pour 20
-- que pour 275 éléments »).
-- La correction : le corps de 20261213120000 + le cache de netz_schutz_cache (20261202000480) — la valeur est gardée
-- pour l'instruction en cours (statement_timestamp) tant qu'app_config n'a pas été écrite dans la transaction. Même
-- réponse, mêmes droits, même signature ; aucune table, aucune donnée touchée.
-- Inverse : supabase/rollback/20261213620000_zwilling_alle_sinne_einmal_inverse.sql (le corps de 20261213120000).
-- =============================================================================
create or replace function public.zwilling_alle_sinne_an()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.zwilling_alle_sinne_cache', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce((select value ->> 'zwilling:alle_sinne_1213' from public.app_config where key = 'read_from'), '') = 'an';
  perform set_config('josan.zwilling_alle_sinne_cache', v_stempel || '#' || (case when v_an then 't' else 'f' end), true);
  return v_an;
end;
$$;
revoke all on function public.zwilling_alle_sinne_an() from public, anon, authenticated;
grant execute on function public.zwilling_alle_sinne_an() to service_role;
