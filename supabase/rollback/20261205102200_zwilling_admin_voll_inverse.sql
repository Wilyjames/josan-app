-- =============================================================================
-- INVERSE de 20261205102200_zwilling_admin_voll.sql (M40-NZ, lot ADMIN) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["zwilling:admin_voll_1205"] = "an" : éteindre la clé d'abord.
-- Sinon : rend à tagesbericht_dialog_gf le corps de 20261125220000 À L'OCTET (droits réémis à l'identique), puis retire
--  zwilling_admin_voll_an. Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:admin_voll_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261205102200 : la clé zwilling:admin_voll_1205 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261125220000, à l'octet
create or replace function public.tagesbericht_dialog_gf(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select coalesce(p.aktiv, true)
                          and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
                          and not ('administrator' = any (coalesce(public.rollen_von(p.id), '{}'::text[])))
                     from public.profiles p where p.id = p_uid), false);
$$;
revoke all on function public.tagesbericht_dialog_gf(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_gf(uuid) to service_role;
drop function if exists public.zwilling_admin_voll_an();
