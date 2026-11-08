-- =============================================================================
-- LOT S2 (03.11.2026) — EIN AUSGETRETENER MITARBEITER HAT KEIN AKTIVES KONTO.
-- =============================================================================
-- BEFUND (nur lesend, Prod 03.11.2026) : 4 aktive Profile (profiles.aktiv =
--  true, role = mitarbeiter) zeigen auf eine Fiche mit aktiv = false
--  (ids 39cd2fbd…, e1862b85…, ff335efe…, 1c31196b… ; zwei davon mit
--  austritt 16.10 / 25.10). Niemand hatte das Konto mitgezogen.
--
-- WAS (Entscheid Inhaber 03.11 : « désactiver + automatique ») :
--  ① public.s2_profil_ausgetreten(p_m public.mitarbeiter, p_heute date) :
--     wahr, wenn die Fiche aktiv = false trägt ODER ihr austritt VOR dem
--     heutigen Tag (Europe/Berlin) liegt — der Austrittstag selbst ist noch
--     ein Arbeitstag.
--  ② public.s2_profile_austritt_abgleichen() : setzt profiles.aktiv = false
--     für jedes noch aktive Profil, dessen verknüpfte Fiche ausgetreten ist.
--     Verknüpfung = profiles.mitarbeiter_uuid = mitarbeiter.id, sonst (ohne
--     uuid) dieselbe Text-Regel wie mitarbeiter_profil_link_trg (mitarbeiter_id
--     = source_key, 'ma:'||mitarbeiter_id = source_key, = id::text).
--     AUSGENOMMEN : Testkonten @josan-test.invalid (Entscheid Inhaber : sie
--     bleiben, sie dienen den Tests) und gelöschte Fichen (deleted_at).
--     Rückgabe : Zahl der deaktivierten Profile. Jeder Lauf schreibt EINE
--     Journalzeile (nur Zahlen und Profil-ids), wenn er etwas deaktiviert.
--  ③ trg_62_profil_folgt_austritt AFTER INSERT OR UPDATE OF aktiv, austritt
--     ON public.mitarbeiter : gleicher Abgleich für DIESE Fiche, sofort.
--  ④ cron 's2-profil-austritt' täglich 01:07 UTC (02:07/03:07 Berlin) : fängt
--     den Austritt, der an einem Datum wirksam wird, ohne dass jemand die Fiche
--     berührt.
--  ⑤ einmalig : ② jetzt (Prod heute : 4, Staging : siehe NOTICE).
--
-- WIEDEREINTRITT : die Fiche wieder aktiv → das Profil bleibt deaktiviert ;
--  es wird von Hand reaktiviert (admin-accounts setActive). Nichts reaktiviert
--  von selbst. (trg_61_planbar_wiedereintritt bleibt, es betrifft planbar.)
--
-- NICHT GEÄNDERT : keine Policy, kein Recht, auth.users bleibt (das Konto
--  existiert weiter, es ist nur deaktiviert ; admin-accounts und die RLS
--  lesen profiles.aktiv).
--
-- ROLLBACK : select cron.unschedule('s2-profil-austritt');
--   drop trigger if exists trg_62_profil_folgt_austritt on public.mitarbeiter;
--   drop function if exists public.s2_profil_folgt_austritt_trg();
--   drop function if exists public.s2_profile_austritt_abgleichen(uuid);
--   drop function if exists public.s2_profil_ausgetreten(public.mitarbeiter, date);
--   Reaktivieren (die Journalzeile 'sicherheit.profile_ausgetreten' nennt die ids) :
--   update public.profiles set aktiv = true where id = any('{…}'::uuid[]);
-- Bank : src/__tests__/s2/s2-profil-austritt-pglite.test.js
-- =============================================================================

create or replace function public.s2_profil_ausgetreten(p_m public.mitarbeiter, p_heute date)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select p_m.deleted_at is null
     and (p_m.aktiv is false or (p_m.austritt is not null and p_m.austritt < p_heute))
$$;
revoke all on function public.s2_profil_ausgetreten(public.mitarbeiter, date) from public, anon, authenticated;

create or replace function public.s2_profile_austritt_abgleichen(p_mitarbeiter uuid default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_ids uuid[];
begin
  with ziel as (
    select distinct p.id
      from public.profiles p
      join public.mitarbeiter m
        on (p.mitarbeiter_uuid = m.id
            or (p.mitarbeiter_uuid is null
                and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
                and (btrim(p.mitarbeiter_id) = m.source_key
                     or 'ma:' || btrim(p.mitarbeiter_id) = m.source_key
                     or btrim(p.mitarbeiter_id) = m.id::text)))
     where p.aktiv is distinct from false
       and lower(coalesce(p.email, '')) not like '%@josan-test.invalid'
       and (p_mitarbeiter is null or m.id = p_mitarbeiter)
       and public.s2_profil_ausgetreten(m, v_heute)
  ), weg as (
    update public.profiles p set aktiv = false
      from ziel where p.id = ziel.id
    returning p.id
  )
  select coalesce(array_agg(id order by id), '{}') into v_ids from weg;

  if cardinality(v_ids) > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.profile_ausgetreten', 'zugaenge', 'profile_ausgetreten', 'Server (S2)',
            'Fiche ausgetreten (aktiv = false oder Austritt vorbei) : Konto deaktiviert. Reaktivierung nur von Hand.',
            jsonb_build_object('anzahl', cardinality(v_ids), 'profile', to_jsonb(v_ids), 'heute', v_heute,
                               'mitarbeiter', p_mitarbeiter),
            false, 's2_profil_austritt');
  end if;
  return cardinality(v_ids);
end $$;
revoke all on function public.s2_profile_austritt_abgleichen(uuid) from public, anon, authenticated;
grant execute on function public.s2_profile_austritt_abgleichen(uuid) to service_role;

create or replace function public.s2_profil_folgt_austritt_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.s2_profil_ausgetreten(new, (now() at time zone 'Europe/Berlin')::date)
     and (tg_op = 'INSERT' or old.aktiv is distinct from new.aktiv or old.austritt is distinct from new.austritt) then
    perform public.s2_profile_austritt_abgleichen(new.id);
  end if;
  return null;
end $$;
revoke all on function public.s2_profil_folgt_austritt_trg() from public, anon, authenticated;

drop trigger if exists trg_62_profil_folgt_austritt on public.mitarbeiter;
create trigger trg_62_profil_folgt_austritt
  after insert or update of aktiv, austritt on public.mitarbeiter
  for each row execute function public.s2_profil_folgt_austritt_trg();

-- ④ täglich ; cron.schedule ersetzt einen Auftrag desselben Namens (rejouierbar).
select cron.schedule('s2-profil-austritt', '7 1 * * *', 'select public.s2_profile_austritt_abgleichen()');

-- ⑤ einmalig
do $s2$
declare v_n int;
begin
  v_n := public.s2_profile_austritt_abgleichen();
  raise notice 'S2 Austritt : % Profil(e) deaktiviert', v_n;
end $s2$;
