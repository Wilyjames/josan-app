-- Inverse de 20261213695100 (N1, 13.12.2026) : rend zwilling_nur_hauptprofil_an au corps SQL de 20261213121300, à l'octet. N'efface rien.
create or replace function public.zwilling_nur_hauptprofil_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:nur_hauptprofil_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_nur_hauptprofil_an() from public, anon, authenticated;
grant execute on function public.zwilling_nur_hauptprofil_an() to service_role;
