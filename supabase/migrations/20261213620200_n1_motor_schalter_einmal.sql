-- =============================================================================
-- 20261213620200 · N1 (13.12.2026) — LES CLÉS DU MOTEUR (netz_motor_schalter) LUES UNE FOIS PAR INSTRUCTION.
-- =============================================================================
-- CE QUI COÛTAIT (mesuré, PGlite, décor de taille prod : 13 Abläufe, 57 éléments × 4 actions × simulation oui/non,
--  une instruction, clés netz:motor_1201 et netz:stufen_1201 AN, netz:schutz_erweitert_1202 AUS) :
--  netz_motor_stufe lit la clé netz:stufen_1201 dans le cache de l'instruction SOUS la clé schutz_erweitert seulement ;
--  clé AUS (le cas de la prod tant que la décision du 02.12 n'est pas appliquée), elle appelle netz_motor_schalter à
--  chaque niveau non simulé, et netz_motor_schalter relit app_config à chaque appel : 228 lectures de read_from pour
--  228 niveaux (≈ 0,5 lecture par niveau), et cela croît avec le nombre d'éléments.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit nouveau) :
--  public.netz_motor_schalter(text) — même réponse pour chaque clé (netz:motor_1201, netz:stufen_1201,
--  netz:testmodus_1201 ; toute autre clé ou null : false), les trois clés lues dans UNE requête et gardées en cache local
--  pour l'instruction (tampon : statement_timestamp + écritures d'app_config dans la transaction, comme netz_schutz_cache
--  et netz_geld_stufe1_tx) ; une clé basculée dans la transaction est vue tout de suite. Mêmes droits (service_role seul).
--  netz_motor_stufe n'est PAS reposée (elle appelle netz_motor_schalter comme avant).
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP. Aucune clé allumée (netz:testmodus_1201 est seulement lue, comme hier).
-- INVERSE : supabase/rollback/20261213620200_n1_motor_schalter_einmal_inverse.sql (rend le corps SQL de 20261201001000 à
--  l'octet ; n'efface rien).
-- =============================================================================

create or replace function public.netz_motor_schalter(p_cle text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_motor_schalter', true), '');
  v_stempel text;
  v_m boolean;
  v_s boolean;
  v_t boolean;
  v_i int := case p_cle when 'netz:motor_1201' then 1 when 'netz:stufen_1201' then 2 when 'netz:testmodus_1201' then 3 end;
begin
  if v_i is null then
    return false;   -- toute autre clé (ou null) : false, comme hier
  end if;
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) ~ '^[tf]{3}$' then
    return substr(split_part(v_c, '#', 2), v_i, 1) = 't';
  end if;
  select c.value ->> 'netz:motor_1201' = 'an', c.value ->> 'netz:stufen_1201' = 'an', c.value ->> 'netz:testmodus_1201' = 'an'
    into v_m, v_s, v_t from public.app_config c where c.key = 'read_from';
  v_m := coalesce(v_m, false); v_s := coalesce(v_s, false); v_t := coalesce(v_t, false);
  perform set_config('josan.netz_motor_schalter_lesungen', (coalesce(nullif(current_setting('josan.netz_motor_schalter_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_motor_schalter', v_stempel || '#' || case when v_m then 't' else 'f' end || case when v_s then 't' else 'f' end
                                                   || case when v_t then 't' else 'f' end, true);
  return case v_i when 1 then v_m when 2 then v_s else v_t end;
end;
$$;
revoke all on function public.netz_motor_schalter(text) from public, anon, authenticated;
grant execute on function public.netz_motor_schalter(text) to service_role;
