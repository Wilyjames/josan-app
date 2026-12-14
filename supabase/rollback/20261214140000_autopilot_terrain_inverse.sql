-- INVERSE de 20261214140000_autopilot_terrain.sql (AUTO-TERRAIN, 14.12.2026) — sans effacement de données.
-- ① team_anforderung_auto_erinnern reprend son corps d'origine (20261108203000), à l'octet ; ② les 8 fonctions NÉES
-- dans 140000 sont retirées (drop function, comme les autres lots AUTO : garde g6 N3) ; ③ le journal et ses lignes
-- restent (Spur des Akts ; aucun DELETE, aucun drop table), sans accès direct (RLS, aucune policy).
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

-- ② les fonctions nées dans 140000 (après ①, qui ne les appelle plus)
drop function if exists public.autopilot_terrain_1214_takt();
drop function if exists public.autopilot_terrain_1214_heute();
drop function if exists public.autopilot_terrain_1214_einspruch(bigint);
drop function if exists public.autopilot_terrain_1214_lauf(timestamptz);
drop function if exists public.autopilot_terrain_1214_darf(int);
drop function if exists public.autopilot_terrain_1214_regel(text);
drop function if exists public.autopilot_terrain_1214_grenze(text, int);
drop function if exists public.autopilot_terrain_1214_an();
