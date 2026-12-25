-- Inverse von 20261224018100 : die Liste steht wieder wie in 20261224018000 ; kein Auftrag wird gelöscht.
create or replace function public.zwilling_fund_neu_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['ln.ln.anfordern.lnAnfordern'];
$$;
revoke all on function public.zwilling_fund_neu_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_fund_neu_gesten() to service_role;
