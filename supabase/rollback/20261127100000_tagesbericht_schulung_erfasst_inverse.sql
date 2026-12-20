-- Inverse de 20261127100000_tagesbericht_schulung_erfasst.sql : rend le corps d'avant, MOT POUR MOT
-- (20261126100000 ⑥ pour tagesbericht_tag_erfasst : urlaub, krank, frei), mêmes droits (service_role seul).
-- Aucune table, aucune donnée touchée. Aucun DELETE.

create or replace function public.tagesbericht_tag_erfasst(p_tag_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.tagesbericht_tage g
                  where g.id = p_tag_id
                    and (g.status in ('urlaub', 'krank', 'frei')
                         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = g.id
                                     and (nullif(btrim(coalesce(e.erledigt, '')), '') is not null
                                       or nullif(btrim(coalesce(e.geplant, '')), '') is not null
                                       or nullif(btrim(coalesce(e.zielbezug, '')), '') is not null))
                         -- Kompakt (20261126100000) : le Geplant du jour seul suffit aussi
                         or nullif(btrim(coalesce(g.geplant, '')), '') is not null));
end;
$$;
revoke all on function public.tagesbericht_tag_erfasst(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_erfasst(uuid) to service_role;
