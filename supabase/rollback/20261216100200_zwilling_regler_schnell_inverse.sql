-- =============================================================================
-- INVERSE de 20261216100200_zwilling_regler_schnell.sql : remet zwilling_netz_stufe et zwilling_autonomie_einheitlich dans
-- leur corps de 20261213140000 (mêmes signatures, mêmes droits), puis retire la fonction de clé. Aucune donnée touchée.
-- =============================================================================

create or replace function public.zwilling_netz_stufe(p_id text)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  v int;
begin
  if to_regclass('public.netz_motor_stufen') is null then return null; end if;
  execute 'select max(s.stufe) from public.netz_motor_stufen s join public.zwilling_anker a on a.art = ''modell'' and a.element = s.element
            where a.katalog_id = $1 and s.art = ''ablauf''' into v using p_id;
  return v;
end;
$$;
revoke all on function public.zwilling_netz_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_netz_stufe(text) to service_role;

create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id,
           'netz', public.zwilling_netz_stufe(k.id),
           'stufe', least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   public.zwilling_netz_als_stufe(public.zwilling_netz_stufe(k.id)),
                                   public.zwilling_autonomie_stufe(k.id)),
                          public.zwilling_autonomie_grenze(k.id)),
           'quelle', case when exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) then 'leitung'
                          when public.zwilling_netz_stufe(k.id) is not null then 'netz' else 'start' end) order by k.id)
           from public.zwilling_katalog k), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_einheitlich() from public, anon;
grant execute on function public.zwilling_autonomie_einheitlich() to authenticated, service_role;

drop function if exists public.zwilling_regler_schnell_an();
