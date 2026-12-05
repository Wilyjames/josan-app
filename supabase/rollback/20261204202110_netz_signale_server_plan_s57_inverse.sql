-- =============================================================================
-- INVERSE de 20261204202110_netz_signale_server_plan_s57.sql (M10 lot T15-bis, S57) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["netz:signale_server_plan_1204"] = "an" : éteindre la clé d'abord.
-- Sinon : rend à netz_plan_server_fakten le corps de 20261204202100 À L'OCTET (droits réémis à l'identique), puis retire
--  les objets NEUFS de la migration. Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:signale_server_plan_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261204202110 : la clé netz:signale_server_plan_1204 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261204202100, à l'octet
create or replace function public.netz_plan_server_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
drop function if exists public.netz_plan_s57_fakten(date);
drop function if exists public.netz_plan_wochen_lesen(date[]);
drop function if exists public.netz_plan_fahrzeug_bedarf(jsonb, text[], jsonb, jsonb);
drop function if exists public.netz_plan_kz_schluessel(text);
drop function if exists public.netz_plan_dtag(jsonb);
drop function if exists public.netz_plan_berlin_tag(jsonb);
drop function if exists public.netz_plan_js_zahl(jsonb);
drop function if exists public.netz_plan_js_gleich(jsonb, jsonb);
drop function if exists public.netz_plan_js_cleanj(jsonb);
drop function if exists public.netz_plan_js_len(jsonb);
drop function if exists public.netz_plan_js_index(jsonb, integer);
