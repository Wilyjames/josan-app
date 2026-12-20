-- =============================================================================
-- INVERSE de 20261129901100_netz_ziffern_projektierung.sql — jamais joué d'office.
-- Remet À L'OCTET le corps posé de tagesbericht_netz_ereignisse_projektierung() (20261129900600) : les « \d » reviennent ; mêmes droits, même commentaire.
-- Aucune donnée touchée.
-- =============================================================================
create or replace function public.tagesbericht_netz_ereignisse_projektierung()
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
  if coalesce(v_rf ->> 'tagesbericht:netz_projektierung_geprueft', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:projektierung_index'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'projektierung:geprueft' typ, e.v ->> 'id' objekt
            from jsonb_array_elements(v_quelle) e(v)
           where jsonb_typeof(e.v) = 'object' and e.v ->> 'zustand' in ('geprueft', 'exportiert')
             and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
             and left(coalesce(e.v ->> 'geaendert', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
             and left(e.v ->> 'geaendert', 10) between to_char(v_heute - 30, 'YYYY-MM-DD') and to_char(v_heute, 'YYYY-MM-DD')) f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_projektierung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_projektierung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_projektierung() is
  'Netz D2 (Projektierung): Fakt Plan geprüft als { typ, objekt } (nur Dossier-Id). Schalter read_from tagesbericht:netz_projektierung_geprueft fehlt = AUS.';
