-- Inverse de 20261213620200 (N1, 13.12.2026) : rend netz_motor_schalter au corps SQL de 20261201001000, à l'octet. N'efface rien.
create or replace function public.netz_motor_schalter(p_cle text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_cle
    when 'netz:motor_1201' then coalesce((select c.value ->> 'netz:motor_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz:stufen_1201' then coalesce((select c.value ->> 'netz:stufen_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz:testmodus_1201' then coalesce((select c.value ->> 'netz:testmodus_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    else false end;
$$;
revoke all on function public.netz_motor_schalter(text) from public, anon, authenticated;
grant execute on function public.netz_motor_schalter(text) to service_role;
