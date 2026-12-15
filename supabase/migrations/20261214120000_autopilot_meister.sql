-- =============================================================================
-- 20261214120000 · Z1 AUTO-1214 (14.12.2026) — LA CLÉ MAÎTRESSE DE L'AUTOPILOTE ET SON LECTEUR COMMUN.
-- =============================================================================
-- Ordre de la propriétaire (14.12, 07:04 Berlin) : « tout laufe automatiquement, von allein, sauf la paie ».
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit pour les rôles du client) :
--  ① public.zwilling_autopilot_an() — la clé maîtresse zwilling:autopilot_1214 (= « an » dans app_config.read_from).
--  ② public.autopilot_an(text) — maîtresse AN ET clé de domaine autopilot:<domaine>_1214 AN. Domaines connus :
--     netz (= la maîtresse seule), plan, terrain, ln, geld, res, verw, komm. Tout autre mot (lohn, paie, …) → faux.
--  ③ public.zwilling_autopilot_tx() / public.autopilot_tx(text) — mêmes réponses, gardées en cache local pour
--     l'instruction (tampon : statement_timestamp + écritures d'app_config dans la transaction, comme
--     zwilling_stufe5_tx de 20261214110000) : une lecture d'app_config par instruction, pas une par élément.
--  Toutes : SECURITY DEFINER, search_path '', exécutables par service_role seulement (les fonctions des domaines,
--  elles-mêmes SECURITY DEFINER, les appellent en propriétaire). Elles ne lisent qu'app_config.
-- AUS (clé absente ou ≠ « an ») : rien ne change nulle part ; ces fonctions ne sont appelées par aucun corps existant.
-- Paie : aucun domaine « paie » ; rien lu, rien changé. Aucun DELETE.
-- INVERSE : supabase/rollback/20261214120000_autopilot_meister_inverse.sql (retire ces fonctions ; n'efface rien).
-- =============================================================================

create or replace function public.zwilling_autopilot_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:autopilot_1214' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.autopilot_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
  end;
$$;

-- le cache de l'instruction : « <tampon>#<objet json des clés autopilot lues> »
create or replace function public.autopilot_karte_tx()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.autopilot_karte', true), '');
  v_stempel text;
  v_k jsonb;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if v_c <> '' and split_part(v_c, '#', 1) = v_stempel then
    return substr(v_c, length(v_stempel) + 2)::jsonb;
  end if;
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_k
    from public.app_config c cross join lateral jsonb_each(c.value) e
   where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'
     and (e.key = 'zwilling:autopilot_1214' or e.key like 'autopilot:%\_1214');
  v_k := coalesce(v_k, '{}'::jsonb);
  perform set_config('josan.autopilot_karte', v_stempel || '#' || v_k::text, true);
  return v_k;
end;
$$;

create or replace function public.zwilling_autopilot_tx()
returns boolean language sql volatile security definer set search_path = '' as $$
  select coalesce(public.autopilot_karte_tx() ->> 'zwilling:autopilot_1214', '') = 'an';
$$;

create or replace function public.autopilot_tx(p_domaene text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare k jsonb;
begin
  if p_domaene is null or p_domaene not in ('netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm') then
    return false;
  end if;
  k := public.autopilot_karte_tx();
  return coalesce(k ->> 'zwilling:autopilot_1214', '') = 'an'
     and (p_domaene = 'netz' or coalesce(k ->> ('autopilot:' || p_domaene || '_1214'), '') = 'an');
end;
$$;

do $rv$
declare f text;
begin
  foreach f in array array['zwilling_autopilot_an()', 'autopilot_an(text)', 'autopilot_karte_tx()', 'zwilling_autopilot_tx()', 'autopilot_tx(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;
