-- Inverse de 20261128130000_tagesbericht_glocke_erneut.sql : rend public.tagesbericht_dialog_glocke de 20261125220000,
-- MOT POUR MOT, mêmes droits. Aucune table, aucune donnée touchée, aucun DELETE.
create or replace function public.tagesbericht_dialog_glocke(p_an uuid, p_typ text, p_prio text, p_titel text,
  p_text text, p_ziel jsonb, p_quelle text, p_still boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_still boolean;
begin
  -- jamais une cloche neuve pour sa propre action ; la GF qui clôt un point met SA cloche du jour à jour (sans push)
  if p_an is null or (p_an = auth.uid() and not coalesce(p_still, false)) then return; end if;
  if to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)') is null then
    return;
  end if;
  v_still := coalesce(p_still, false) or public.tagesbericht_dialog_abwesend(p_an)
    or exists (select 1 from public.notifications n
                where n.empfaenger_id = p_an and n.quelle_id = p_quelle
                  and n.gelesen_am is null and n.zurueckgezogen_am is null);
  perform public.notification_upsert(p_an, p_typ, p_prio::public.notification_prioritaet, left(p_titel, 160),
    left(coalesce(p_text, 'Im Tagesbericht öffnen.'), 200), p_ziel, p_quelle, auth.uid(), v_still);
end;
$$;
revoke all on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) to service_role;
