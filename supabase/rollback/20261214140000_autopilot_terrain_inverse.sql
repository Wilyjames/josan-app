-- INVERSE de 20261214140000_autopilot_terrain.sql (AUTO-TERRAIN, 14.12.2026) — sans effacement.
-- ① team_anforderung_auto_erinnern reprend son corps d'origine (20261108203000), à l'octet ; ② la garde des clés rend toujours false : le lauf rend { "aus": true } sans rien écrire,
-- Einspruch et lecture rendent 55000 ; ③ le journal et ses lignes restent (Spur des Akts), aucun accès direct.
do $t$
begin
  if to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from pg_catalog.pg_namespace where nspname = 'cron') then
    if exists (select 1 from cron.job where jobname = 'autopilot-terrain-1214') then
      perform cron.unschedule('autopilot-terrain-1214');
    end if;
  end if;
end
$t$;

create or replace function public.autopilot_terrain_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select false;
$$;
revoke all on function public.autopilot_terrain_1214_an() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_an() to service_role;

-- ① le corps d'origine de la relance (20261108203000, l.493-533), à l'octet
create or replace function public.team_anforderung_auto_erinnern()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v_zahl integer := 0;
begin
  for r in
    update public.team_anforderung_empfaenger e set auto_vor_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_vor_am is null
       and a.frist > now() and a.frist <= now() + interval '2 hours' and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist läuft bald ab', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':vor:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_vor_frist');
    v_zahl := v_zahl + 1;
  end loop;
  for r in
    update public.team_anforderung_empfaenger e set auto_nach_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_nach_am is null
       and a.frist <= now() and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist abgelaufen', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':nach:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_nach_frist');
    v_zahl := v_zahl + 1;
  end loop;
  return v_zahl;
end $$;
revoke execute on function public.team_anforderung_auto_erinnern() from public, anon, authenticated;
grant execute on function public.team_anforderung_auto_erinnern() to service_role;
