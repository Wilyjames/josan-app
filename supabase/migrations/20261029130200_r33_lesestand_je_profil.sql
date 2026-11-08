-- =============================================================================
-- r33 · 27.10.2026 — DER LESESTAND GILT JE PROFIL (Inhaber-Entscheid).
-- =============================================================================
-- Die Tabelle `notifications` trägt EINE Zeile je Konto und Quelle
-- (unique (empfaenger_id, quelle_id)) und damit EIN gelesen_am. Ein Konto mit
-- mehreren Profilen (profiles.drole + droles) sieht dieselbe Zeile in jedem
-- Profil, dessen Adressen sie trifft (`dispo`, `konto:<mail>`, …) : las es sie
-- im Profil Lohn, stand sie im Profil Verwaltung ebenfalls auf gelesen.
-- Entscheid : « ça doit être par profil ». Der KV-Modus ist es schon
-- (state:notifstatus je ns), der Tabellen-Modus wird es hier.
--
-- WAS NEU IST.
--  · public.notification_gelesen (notification_id, profil) : der Lesestand
--    JE PROFIL (« dispo:<rolle> » bzw. « ma:<id> », dieselbe Schreibweise wie
--    nsVon im Client). Lesen : nur der Empfänger der Zeile (RLS). Schreiben :
--    keine direkte Berechtigung — nur über glocke_lesestand.
--  · public.glocke_lesestand(profil, quelle_ids | an, gelesen) : setzt bzw.
--    nimmt den Stand für EIN Profil des angemeldeten Kontos, nur auf dessen
--    eigenen Zeilen (empfaenger_id = auth.uid()). Ein fremdes Konto ändert
--    damit nichts ; ein Profil, das nicht zum Konto gehört, wird abgewiesen
--    (42501) — außer beim Vollzugriff (Administrator sieht alles).
--  · notifications.gelesen_am bleibt und heißt « in MINDESTENS einem Profil
--    gelesen » : Push, Statistik, Dubletten-Prüfung von glocke_senden und
--    ältere Clients lesen ihn weiter. Die Trigger halten ihn nach :
--      Profil-Zeile neu      → gelesen_am = coalesce(gelesen_am, Zeitpunkt)
--      letzte Profil-Zeile weg → gelesen_am = null
--    und jede Änderung berührt die Zeile (updated_at), damit die inkrementelle
--    Lesung der Glocke (glockeZeilen.js) sie sieht.
--  · Umgekehrt (ältere Clients, Wiederaussendung durch glocke_senden/notify) :
--      gelesen_am wert → null      → alle Profil-Zeilen weg (wieder ungelesen)
--      gelesen_am null → wert, ohne Profil-Zeile → alle Profile des Kontos
--        (die alte Bedeutung : das Konto hat gelesen).
--
-- BACKFILL. Jede heute gelesene Zeile gilt für ALLE Profile, die das Konto
-- heute hat — niemand sieht nach dem Deploy etwas wieder ungelesen. Der
-- Backfill berührt notifications NICHT (kein Massen-Update von updated_at).
--
-- Rejouable (if not exists, create or replace, drop … if exists, on conflict).
-- ROLLBACK :
--   drop trigger if exists trg_80_lesestand_folgt on public.notifications;
--   drop table if exists public.notification_gelesen;   -- nimmt ihre Trigger mit
--   drop function if exists public.glocke_lesestand(text, text[], boolean, text[]);
--   drop function if exists public.notification_lesestand_folgt();
--   drop function if exists public.notification_gelesen_nachfuehren();
--   drop function if exists public.glocke_profile_des_kontos(uuid);
-- =============================================================================

create table if not exists public.notification_gelesen (
  notification_id uuid        not null references public.notifications (id) on delete cascade,
  profil          text        not null check (profil ~ '^(dispo|ma):.+$'),
  gelesen_am      timestamptz not null default now(),
  primary key (notification_id, profil)
);
comment on table public.notification_gelesen is
  'r33 : der Lesestand einer Glocke JE PROFIL (dispo:<rolle> / ma:<id>). Geschrieben nur über glocke_lesestand und die Trigger ; notifications.gelesen_am = in mindestens einem Profil gelesen.';

alter table public.notification_gelesen enable row level security;
revoke all on table public.notification_gelesen from public, anon, authenticated;
grant select on table public.notification_gelesen to authenticated;
grant all on table public.notification_gelesen to service_role;

drop policy if exists notification_gelesen_select on public.notification_gelesen;
create policy notification_gelesen_select on public.notification_gelesen
  for select to authenticated
  using (exists (select 1 from public.notifications n
                  where n.id = notification_id and n.empfaenger_id = (select auth.uid())));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('notification_gelesen', 'betrieb',
  'r33 (27.10.2026) : der Lesestand der Glocke je Profil. Hängt an notifications (on delete cascade) und geht mit ihr.',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- Die Profile eines Kontos, in der Schreibweise des Clients (nsVon).
create or replace function public.glocke_profile_des_kontos(p_uid uuid)
returns text[]
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'dispo:' || d as k from public.profiles p,
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = p_uid and d is not null and d <> ''
    union all
    select 'ma:' || coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) from public.profiles p
      left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = p_uid and coalesce(nullif(p.mitarbeiter_id, ''), m.source_key) is not null
  ) s
$$;
revoke execute on function public.glocke_profile_des_kontos(uuid) from public, anon, authenticated;

-- Profil-Zeile neu / weg → notifications.gelesen_am nachführen und die Zeile
-- berühren. `josan.lesestand` hält trg_80 (unten) davon ab, zurückzuwirken.
create or replace function public.notification_gelesen_nachfuehren()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.lesestand', true), '') = 'on' then
    return null;
  end if;
  perform set_config('josan.lesestand', 'on', true);
  if tg_op = 'INSERT' then
    update public.notifications
       set gelesen_am = coalesce(gelesen_am, new.gelesen_am)
     where id = new.notification_id;
  else
    update public.notifications
       set gelesen_am = case when exists (select 1 from public.notification_gelesen g
                                           where g.notification_id = old.notification_id)
                             then gelesen_am end
     where id = old.notification_id;
  end if;
  perform set_config('josan.lesestand', '', true);
  return null;
end $$;
revoke execute on function public.notification_gelesen_nachfuehren() from public, anon, authenticated;

drop trigger if exists trg_10_nachfuehren on public.notification_gelesen;
create trigger trg_10_nachfuehren after insert or delete on public.notification_gelesen
  for each row execute function public.notification_gelesen_nachfuehren();

-- gelesen_am direkt geändert (ältere Clients, Wiederaussendung) → Profile folgen.
create or replace function public.notification_lesestand_folgt()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.lesestand', true), '') = 'on' then
    return null;
  end if;
  perform set_config('josan.lesestand', 'on', true);
  if new.gelesen_am is null then
    delete from public.notification_gelesen where notification_id = new.id;
  elsif not exists (select 1 from public.notification_gelesen g where g.notification_id = new.id) then
    insert into public.notification_gelesen (notification_id, profil, gelesen_am)
    select new.id, k, new.gelesen_am from unnest(public.glocke_profile_des_kontos(new.empfaenger_id)) as k
    on conflict do nothing;
  end if;
  perform set_config('josan.lesestand', '', true);
  return null;
end $$;
revoke execute on function public.notification_lesestand_folgt() from public, anon, authenticated;

drop trigger if exists trg_80_lesestand_folgt on public.notifications;
create trigger trg_80_lesestand_folgt after update of gelesen_am on public.notifications
  for each row
  when (old.gelesen_am is distinct from new.gelesen_am)
  execute function public.notification_lesestand_folgt();

-- Das Schreiben des Clients : EIN Profil, nur eigene Zeilen. Rückgabe : die
-- getroffenen eigenen Zeilen und ob sich ihr Stand für dieses Profil änderte.
create or replace function public.glocke_lesestand(
  p_profil text, p_quelle_ids text[], p_gelesen boolean, p_an text[] default null)
returns table (quelle_id text, geaendert boolean)
language plpgsql
security definer set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce(p_profil, '') !~ '^(dispo|ma):.+$'
     or not (p_profil = any (public.glocke_profile_des_kontos(v_uid))
             or (p_profil like 'dispo:%' and public.hat_recht('sonder.vollzugriff'))) then
    raise exception 'Profil gehört nicht zu diesem Konto' using errcode = '42501';
  end if;
  if p_quelle_ids is null and p_an is null then
    raise exception 'quelle_ids oder an erforderlich' using errcode = '22023';
  end if;
  return query
  with ziel as (
    select n.id, n.quelle_id from public.notifications n
     where n.empfaenger_id = v_uid and n.zurueckgezogen_am is null
       and (p_quelle_ids is null or n.quelle_id = any (p_quelle_ids))
       and (p_an is null or n.an = any (p_an))
  ),
  neu as (
    insert into public.notification_gelesen (notification_id, profil)
    select z.id, p_profil from ziel z where p_gelesen
    on conflict do nothing
    returning notification_id
  ),
  weg as (
    delete from public.notification_gelesen g
     using ziel z
     where not p_gelesen and g.notification_id = z.id and g.profil = p_profil
    returning g.notification_id
  )
  select z.quelle_id,
         exists (select 1 from neu where neu.notification_id = z.id)
      or exists (select 1 from weg where weg.notification_id = z.id)
    from ziel z;
end $$;
revoke execute on function public.glocke_lesestand(text, text[], boolean, text[]) from public, anon;
grant execute on function public.glocke_lesestand(text, text[], boolean, text[]) to authenticated, service_role;

-- Backfill : heute Gelesenes gilt für alle heutigen Profile des Kontos.
-- Ohne Rückwirkung auf notifications (josan.lesestand = on für die Dauer).
select set_config('josan.lesestand', 'on', false);
insert into public.notification_gelesen (notification_id, profil, gelesen_am)
select n.id, k, n.gelesen_am
  from public.notifications n,
       unnest(public.glocke_profile_des_kontos(n.empfaenger_id)) as k
 where n.gelesen_am is not null
on conflict do nothing;
select set_config('josan.lesestand', '', false);
