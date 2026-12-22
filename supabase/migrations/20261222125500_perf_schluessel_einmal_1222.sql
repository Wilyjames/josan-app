-- =============================================================================
-- 20261222125500 · C2-VITESSE-SERVEUR P9 (22.12.2026, compte 2, priorité COORD2) — DEUX CLÉS LUES UNE FOIS PAR INSTRUCTION.
-- Clé NEUVE read_from["perf:schluessel_einmal_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-schluessel-einmal-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : read_from est une carte de plus de 1 500 clés ; lire UNE clé décompresse toute la carte. Deux clés sont relues dans une boucle :
--   perf:netz_wort_memo_1221 (netz_reglage_schutz : une fois par pas jugé, 252 pas dans netz_eskalation_lesen) et
--   fix:eine_abwesenheit_1217 (tagesbericht_abwesend_am : ≈ 800 fois dans netz_zwilling_verlauf).
-- CE QUI CHANGE sous la clé : ces deux fonctions rendent la valeur rangée à leur première lecture dans l'instruction (variable LOCALE à la
--   transaction ; empreinte = statement_timestamp et compteur d'écritures de la transaction sur app_config — le schéma de
--   netz_eine_verteilung_an, 20261213696150). app_config écrite → relue.
-- AUS : schluessel_gemerkt_1222 rend null, et l'expression d'hier répond.
-- ROLLBACK : supabase/rollback/20261222125500_perf_schluessel_einmal_1222_inverse.sql (corps d'hier à l'octet).
-- BANC : src/__tests__/c2-vitesse-serveur-1222/schluessel-einmal-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_schluessel_einmal_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:schluessel_einmal_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_schluessel_einmal_1222_an() from public, anon, authenticated;
grant execute on function public.perf_schluessel_einmal_1222_an() to service_role;

-- « la clé p_key vaut-elle « an » ? », lue une fois par instruction ; null si perf:schluessel_einmal_1222 est AUS
create or replace function public.schluessel_gemerkt_1222(p_key text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_name text := 'josan.sk_' || md5(coalesce(p_key, ''));
  v_c text := coalesce(current_setting(v_name, true), '');
  v_st text;
  v_w text;
begin
  v_st := statement_timestamp()::text || '|'
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(v_ac) + pg_catalog.pg_stat_get_xact_tuples_updated(v_ac) + pg_catalog.pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_st then
    v_w := split_part(v_c, '#', 2);
  else
    v_w := case when not public.perf_schluessel_einmal_1222_an() then 'n'
                when coalesce((select c.value ->> p_key from public.app_config c where c.key = 'read_from'), '') = 'an' then 't' else 'f' end;
    perform set_config(v_name, v_st || '#' || v_w, true);
  end if;
  return case v_w when 't' then true when 'f' then false end;
end;
$$;
revoke all on function public.schluessel_gemerkt_1222(text) from public, anon, authenticated;
grant execute on function public.schluessel_gemerkt_1222(text) to service_role;

create or replace function public.perf_netz_wort_memo_1221_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.schluessel_gemerkt_1222('perf:netz_wort_memo_1221'),   -- C2-VITESSE-SERVEUR 1222 : une lecture par instruction ; null (clé AUS) → l'expression d'hier
    coalesce((select value ->> 'perf:netz_wort_memo_1221' from public.app_config where key = 'read_from'), '') = 'an');
$$;
revoke all on function public.perf_netz_wort_memo_1221_an() from public, anon, authenticated;
grant execute on function public.perf_netz_wort_memo_1221_an() to service_role;

create or replace function public.fix_eine_abwesenheit_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.schluessel_gemerkt_1222('fix:eine_abwesenheit_1217'),   -- C2-VITESSE-SERVEUR 1222 : une lecture par instruction ; null (clé AUS) → l'expression d'hier
    coalesce((select c.value ->> 'fix:eine_abwesenheit_1217' = 'an' from public.app_config c where c.key = 'read_from'), false));
$$;
revoke all on function public.fix_eine_abwesenheit_1217_an() from public, anon;
grant execute on function public.fix_eine_abwesenheit_1217_an() to authenticated, service_role;
