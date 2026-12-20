-- =============================================================================
-- 20261213695100 · N1 (13.12.2026) — la clé fix:nur_hauptprofil_1213 lue UNE fois par instruction (glocke_empfaenger).
-- =============================================================================
-- CE QUI COÛTE (mesuré, PGlite) : 20261213670000 (MESURE) a ajouté à glocke_empfaenger la lecture de la clé
--  fix:nur_hauptprofil_1213 (zwilling_nur_hauptprofil_an(), une lecture de read_from à CHAQUE appel). Les appelants
--  l'appellent par cloche (boucles « for … in select public.glocke_empfaenger(…) » des gardiens, jointure
--  « p.id in (select public.glocke_empfaenger(m.an)) » de la reprise) : 50 cloches dans une instruction = 50 lectures
--  (avant 670000 : aucune). Même coût pour chaque appelant de la clé appelé par élément.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit changé) :
--  public.zwilling_nur_hauptprofil_an() (de 20261213121300) — même réponse, gardée en cache local pour l'instruction
--  (tampon : statement_timestamp + écritures d'app_config dans la transaction, comme netz_schutz_cache) ; une clé basculée
--  dans la transaction est vue tout de suite. Reste STABLE, mêmes droits (service_role seul).
--  glocke_empfaenger n'est PAS reposée : elle appelle zwilling_nur_hauptprofil_an() comme avant (garde HF2 inchangée).
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261213695100_n1_glocke_hauptprofil_einmal_inverse.sql (rend le corps SQL de
--  20261213121300 à l'octet ; n'efface rien).
-- =============================================================================

create or replace function public.zwilling_nur_hauptprofil_an()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.zwilling_nur_hauptprofil', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce((select value ->> 'fix:nur_hauptprofil_1213' from public.app_config where key = 'read_from'), '') = 'an';   -- la lecture d'hier, une fois par instruction
  perform set_config('josan.zwilling_nur_hauptprofil_lesungen', (coalesce(nullif(current_setting('josan.zwilling_nur_hauptprofil_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.zwilling_nur_hauptprofil', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.zwilling_nur_hauptprofil_an() from public, anon, authenticated;
grant execute on function public.zwilling_nur_hauptprofil_an() to service_role;
