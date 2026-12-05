-- =============================================================================
-- INVERSE de 20261204202100_netz_signale_server_plan.sql (M10 lot T15-bis) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["netz:signale_server_plan_1204"] = "an" : éteindre la clé d'abord.
-- Sinon : rend au groupe « plan » du Netz le corps de 20261128900800 À L'OCTET (droits réémis à l'identique), puis retire
--  les objets NEUFS de la migration. Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:signale_server_plan_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261204202100 : la clé netz:signale_server_plan_1204 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps d'hier (20261128900800), à l'octet
create or replace function public.tagesbericht_netz_ereignisse_plan()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_baustelle_abgeschlossen', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  if to_regclass('public.baustellen') is null then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', 'plan:baustelle_abgeschlossen', 'objekt', b.id::text) order by b.id) into v_out
    from public.baustellen b
   where b.status::text = 'abgeschlossen' and b.deleted_at is null
     and (b.updated_at at time zone 'Europe/Berlin')::date between v_heute - 30 and v_heute;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_plan() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_plan() to service_role;
drop function if exists public.netz_plan_server_fakten(date);
drop function if exists public.netz_plan_d2_baustelle(jsonb, date);
drop function if exists public.netz_plan_schicht_problem(jsonb);
drop function if exists public.netz_plan_sid(jsonb, text, integer, integer);
drop function if exists public.netz_plan_fnv1a(text);
drop function if exists public.netz_plan_js_clean(text);
drop function if exists public.netz_plan_js_trim(text);
drop function if exists public.netz_plan_js_text(jsonb);
drop function if exists public.netz_plan_js_wahr(jsonb);
