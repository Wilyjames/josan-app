-- =============================================================================
-- INVERSE de 20261213696400_n1_alle_sinne_einmal : le corps de 20261213120000, mot pour mot. N'efface rien.
-- =============================================================================

create or replace function public.zwilling_alle_sinne_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:alle_sinne_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_alle_sinne_an() from public, anon, authenticated;
grant execute on function public.zwilling_alle_sinne_an() to service_role;
