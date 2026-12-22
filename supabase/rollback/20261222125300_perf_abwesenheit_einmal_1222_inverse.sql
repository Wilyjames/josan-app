-- =============================================================================
-- INVERSE de 20261222125300_perf_abwesenheit_einmal_1222 (C2-VITESSE-SERVEUR P7, 22.12.2026) : buero_abwesend_am reprend le corps de
-- 20261217200400 à l'octet ; les 4 fonctions neuves sont retirées. Idempotent, aucune donnée touchée.
-- Plus simple : laisser la migration et remettre read_from["perf:abwesenheit_einmal_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.buero_abwesend_am(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if p_uid is null or p_tag is null then return false; end if;
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if to_regclass('public.tagesbericht_tage') is not null
     and exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_uid and g.datum = p_tag and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei')) then
    return true;
  end if;
  return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                  where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
end;
$$;
revoke all on function public.buero_abwesend_am(uuid, date) from public, anon, authenticated;
grant execute on function public.buero_abwesend_am(uuid, date) to service_role;

drop function if exists public.abwesenheit_deckt_1222(uuid, date);
drop function if exists public.abwesenheit_einmal_1222_tx();
drop function if exists public.abwesenheit_stempel_1222();
drop function if exists public.perf_abwesenheit_einmal_1222_an();
