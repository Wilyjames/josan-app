-- Inverse de 20261213696100 (N1, 13.12.2026) : rend notifications_waechter_schutz au corps de 20261113433298, à l'octet. N'efface rien.
create or replace function public.notifications_waechter_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_recht text;
begin
  if not coalesce((select c.value ->> 'waechter:glocke_nur_mit_recht' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;   -- AUS : comme aujourd'hui
  end if;
  if auth.uid() is null then
    return new;   -- service_role, cron, Edge Function
  end if;
  if tg_op = 'INSERT' then
    v_recht := public.waechter_glocke_recht(new.quelle_id);
  else
    v_recht := coalesce(public.waechter_glocke_recht(old.quelle_id), public.waechter_glocke_recht(new.quelle_id));
    -- retrait, Lesestand, push : libres. Seuls le contenu et la remise d'une cloche retirée sont liés.
    if v_recht is not null
       and (new.quelle_id, new.an, new.typ, new.prioritaet, new.titel, new.text, new.ziel, new.daten, new.deadline)
           is not distinct from
           (old.quelle_id, old.an, old.typ, old.prioritaet, old.titel, old.text, old.ziel, old.daten, old.deadline)
       and not (old.zurueckgezogen_am is not null and new.zurueckgezogen_am is null) then
      return new;
    end if;
  end if;
  if v_recht is null or public.authorize(v_recht) then
    return new;
  end if;
  return null;   -- sans le droit : la ligne reste telle quelle
end
$$;
revoke execute on function public.notifications_waechter_schutz() from public, anon, authenticated;
