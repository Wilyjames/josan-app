-- =============================================================================
-- 20261213696400 · N1 (13.12.2026, ordre Z1 « plus aucun rouge ») — zwilling_alle_sinne_an() LUE UNE FOIS PAR INSTRUCTION.
-- 20261213120000 (Z1 fix 4) appelle zwilling_alle_sinne_an() dans netz_motor_stufe pour CHAQUE élément au-dessus du
-- niveau 1 ; c'était une fonction SQL SECURITY DEFINER (jamais intégrée au plan) : une lecture d'app_config par élément.
-- Banc rouge : netz-echt-alles-1202 ⑦ (« app_config lue autant de fois pour 20 que pour 275 éléments ») : 746 contre 14.
-- ICI : même réponse (clé zwilling:alle_sinne_1213 = « an »), gardée pour l'instruction (cache local : statement_timestamp
--  + écritures de la transaction dans app_config ; un changement de clé dans la même transaction est donc vu), un compteur
--  josan.zwilling_alle_sinne_lesungen. Mêmes droits (service_role seul). Paie : rien. Aucun DELETE, aucun DROP.
-- INVERSE : supabase/rollback/20261213696400_n1_alle_sinne_einmal_inverse.sql (le corps de 120000, mot pour mot).
-- Banc : src/__tests__/n1-reseau-1213/n1-alle-sinne-einmal-pglite.test.js.
-- =============================================================================

create or replace function public.zwilling_alle_sinne_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.zwilling_alle_sinne', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce((select value ->> 'zwilling:alle_sinne_1213' from public.app_config where key = 'read_from'), '') = 'an';
  perform set_config('josan.zwilling_alle_sinne_lesungen', (coalesce(nullif(current_setting('josan.zwilling_alle_sinne_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.zwilling_alle_sinne', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.zwilling_alle_sinne_an() from public, anon, authenticated;
grant execute on function public.zwilling_alle_sinne_an() to service_role;
