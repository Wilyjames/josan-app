-- Inverse de 20261223143200 : le corps de 143000. À jouer AVANT l'inverse de 143100. Les cloches retirées gardent leur raison.
create or replace function public.zwilling_stau_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v jsonb := public.zwilling_stau_aufraeumen_basis(p_jetzt);
begin
  return v || jsonb_build_object('abgelaufen', public.zwilling_auftrag_frist(p_jetzt), 'abgelegt', public.zwilling_meldungen_ablegen(p_jetzt));
end;
$$;
revoke all on function public.zwilling_stau_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_aufraeumen(timestamptz) to service_role;
drop function if exists public.zwilling_meldungen_erledigt(timestamptz);
drop function if exists public.zwilling_absage_tag(text, timestamptz);
