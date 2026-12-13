-- =============================================================================
-- INVERSE de 20261213690000_zwilling_eine_verteilung (JAMAIS JOUÉ D'OFFICE). Rend zwilling_katalog_stand() à son corps de
-- 20261213030000, à l'octet, et retire l'interrupteur. Aucune donnée touchée (la migration n'en pose aucune).
-- =============================================================================
create or replace function public.zwilling_katalog_stand()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'v', to_jsonb(k.profile)) order by k.id)
                          from public.zwilling_katalog k
                         where k.id in (select a.katalog_id from public.zwilling_anker a where a.art in ('regel', 'signal'))), '[]'::jsonb),
    'vertreten', public.zwilling_vertreten_von(ich, v_tag),
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_katalog_stand() from public, anon;
grant execute on function public.zwilling_katalog_stand() to authenticated, service_role;

drop function if exists public.zwilling_eine_verteilung_an();
