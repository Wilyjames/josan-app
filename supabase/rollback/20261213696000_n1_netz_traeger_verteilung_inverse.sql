-- Inverse de 20261213696000 (N1, 13.12.2026) : rend netz_motor_traeger au corps de 20261201001100, à l'octet.
-- N'efface rien : netz_verteilung_konten(text) reste (plus appelée), sans droit pour les rôles du client.
-- Z1 fusion (13.12, prescription t6 approuvée par Z1) : netz_verteilung_an() est RE-POSÉE avec le corps de 20261204200500
-- (lecture de 'netz:verteilung_1204'), à l'octet, mêmes revoke et grant — sinon le retour la laissait sur le corps de 696000.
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
create or replace function public.netz_verteilung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:verteilung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_verteilung_an() from public, anon, authenticated;
grant execute on function public.netz_verteilung_an() to service_role;
