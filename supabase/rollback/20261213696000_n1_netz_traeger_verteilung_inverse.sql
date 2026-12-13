-- Inverse de 20261213696000 (N1, 13.12.2026) : rend netz_motor_traeger au corps de 20261201001100, à l'octet.
-- N'efface rien : netz_verteilung_an() et netz_verteilung_konten(text) restent (plus appelées), sans droit pour les rôles du client.
create or replace function public.netz_motor_traeger(p_funktion text, p_tag date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_funktion is null or to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then return null; end if;
  return public.tagesbericht_traeger_am(p_funktion, p_tag);
end;
$$;
revoke all on function public.netz_motor_traeger(text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_traeger(text, date) to service_role;
