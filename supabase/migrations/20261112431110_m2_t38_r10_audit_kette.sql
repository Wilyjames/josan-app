-- =============================================================================
-- T38 · R10 — REVISIONSSICHERES JOURNAL : HASH-KETTE, NUR ANHÄNGEN (M2.fautes-serveur, 12.11.2026)
--
-- DB-Verpflichtungserklärung, Maßnahme M3 « … revisionssicher aufbewahren » ; Konzept
-- docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:87 (R10). Befund heute :
-- src/lib/audit/db-anforderungen.js:179 (M3 « nicht_vorhanden »).
--
-- HEUTE : public.event_log hat keine Kette. Eine Sitzung mit Dienstrechten kann eine Zeile ändern
-- oder löschen, ohne dass es jemand merkt (für `authenticated` gibt es dort keine UPDATE-/DELETE-Policy).
--
-- NEU :
--   ① public.audit_kette : je Ereignis ein Glied (seq, event_id, event_am, inhalt_hash, vorher_hash, hash).
--      hash = sha256(vorher_hash || '|' || inhalt_hash || '|' || event_id || '|' || event_am in µs UTC).
--      inhalt_hash = sha256 der Zeile (jsonb_strip_nulls(to_jsonb(e)) - 'processed_at'), immer in UTC
--      (`set timezone = 'UTC'` an den Funktionen). Eine später hinzugefügte, leere Spalte ändert nichts.
--      NUR ANHÄNGEN : Trigger gegen UPDATE, DELETE und TRUNCATE, für jede Rolle, auch den Eigentümer.
--      Kein INSERT-, UPDATE- oder DELETE-Recht für Clients oder service_role. Geschrieben wird nur durch ②.
--      Lesen (RLS) : authorize('verlauf.select'), in Prod Admin, GF, QM und Teamleiter.
--   ② trg_98_audit_kette (AFTER INSERT auf event_log, je Zeile) : bei EIN ein Glied.
--      pg_advisory_xact_lock serialisiert die Kette. Es ist ein Insert mehr je Ereignis, nur bei EIN.
--   ③ public.audit_kette_pruefen() → (geprueft, bruch_seq, bruch_event_id, grund) : rechnet die Kette und den
--      Inhalt jedes Ereignisses nach. Gründe : 'kette' (Glied verändert), 'fehlt' (Ereignis gelöscht),
--      'inhalt' (Ereignis verändert). Für Clients nur mit verlauf.select ; Ausgabe : nur Zahlen.
-- Schalter : read_from["db:pflichten"] = "ein" (public.db_pflichten_an(), 20261112431100). AUS : ② kehrt sofort zurück,
-- das Journal schreibt wie heute. Die Tabelle besteht, bleibt aber leer.
--
-- GRENZEN (in docs/schalter/db-pflichten.md) : die Kette beginnt beim Einschalten (das Alte bleibt ohne Glied) ;
-- eine Pflege, die event_log umschreibt (z. B. 20261103180300 PIN-Maske), erscheint als Bruch. Das ist gewollt :
-- sie muss erklärt werden.
-- Wer die Datenbank besitzt, kann Trigger abschalten : den letzten Hash außerhalb der App festhalten (Vorschlag für T18, Ausfuhr).
--
-- Rejouable. Keine Zeile geändert, nichts gelöscht.
-- ROLLBACK : sofort : update public.app_config set value = value - 'db:pflichten' where key = 'read_from';
--            ganz   : drop trigger if exists trg_98_audit_kette on public.event_log;
--                     drop function if exists public.audit_kette_pruefen(); drop function if exists public.audit_kette_anhaengen();
--                     (die Tabelle audit_kette wird NICHT gelöscht : sie wird archiviert)
-- =============================================================================

create table if not exists public.audit_kette (
  seq          bigint generated always as identity primary key,
  event_id     bigint      not null,
  event_am     timestamptz not null,
  inhalt_hash  text        not null,
  vorher_hash  text        not null,
  hash         text        not null unique,
  am           timestamptz not null default now()
);
create index if not exists audit_kette_event_idx on public.audit_kette (event_id, event_am);
comment on table public.audit_kette is
  'T38 R10 (12.11.2026) : Hash-Kette über public.event_log, nur anhängen (DB-Verpflichtungserklärung M3). Schreiben nur durch trg_98_audit_kette ; prüfen : audit_kette_pruefen().';

-- Klasse in DERSELBEN Migration wie die Tabelle (Regel des Inhabers ; Wache feld-merge-klassen-104000 ; A.mig 13.11 …37w5) :
-- system = weder gesichert noch wiederhergestellt (T38/R16 (a), Entscheid M1 13.11 05:05Z). 20261113432340 setzt dieselbe Zeile.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('audit_kette', 'system', 'T38 R10 (12.11.2026) : Hash-Kette über event_log, nur anhängen. Technisches Journal ; eine Wiederherstellung schreibt ein Glied « reprise » (T38/R16 (a), 13.11.2026).', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

alter table public.audit_kette enable row level security;
drop policy if exists audit_kette_lesen on public.audit_kette;
create policy audit_kette_lesen on public.audit_kette
  for select to authenticated using ((select public.authorize('verlauf.select')));
revoke all on table public.audit_kette from public, anon, authenticated, service_role;
grant select on table public.audit_kette to authenticated, service_role;

-- nur anhängen : für jede Rolle, auch den Eigentümer
create or replace function public.audit_kette_unveraenderlich()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  raise exception 'audit_kette: nur anhängen (T38 R10) — % abgewiesen', tg_op using errcode = '42501';
end $$;
revoke all on function public.audit_kette_unveraenderlich() from public, anon, authenticated;

drop trigger if exists trg_00_audit_kette_unveraenderlich on public.audit_kette;
create trigger trg_00_audit_kette_unveraenderlich
  before update or delete on public.audit_kette
  for each row execute function public.audit_kette_unveraenderlich();
drop trigger if exists trg_00_audit_kette_kein_truncate on public.audit_kette;
create trigger trg_00_audit_kette_kein_truncate
  before truncate on public.audit_kette
  for each statement execute function public.audit_kette_unveraenderlich();

-- der Inhalt eines Ereignisses, unabhängig von der Sitzung (UTC, ohne processed_at, ohne leere Spalten)
create or replace function public.audit_kette_inhalt(p_zeile jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
  select encode(extensions.digest(convert_to((jsonb_strip_nulls(p_zeile) - 'processed_at')::text, 'UTF8'), 'sha256'), 'hex')
$$;
revoke all on function public.audit_kette_inhalt(jsonb) from public, anon, authenticated;

create or replace function public.audit_kette_glied(p_vorher text, p_inhalt text, p_event_id bigint, p_event_am timestamptz)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select encode(extensions.digest(convert_to(p_vorher || '|' || p_inhalt || '|' || p_event_id::text || '|'
           || floor(extract(epoch from p_event_am) * 1000000)::bigint::text, 'UTF8'), 'sha256'), 'hex')
$$;
revoke all on function public.audit_kette_glied(text, text, bigint, timestamptz) from public, anon, authenticated;

create or replace function public.audit_kette_anhaengen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
declare
  v_vorher text;
  v_inhalt text;
begin
  if not public.db_pflichten_an() then return null; end if;   -- AUS : wie heute
  perform pg_advisory_xact_lock(hashtext('t38_r10_audit_kette'));
  select k.hash into v_vorher from public.audit_kette k order by k.seq desc limit 1;
  v_vorher := coalesce(v_vorher, 'T38-R10-ANFANG');
  v_inhalt := public.audit_kette_inhalt(to_jsonb(new));
  insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash)
  values (new.id, new.am, v_inhalt, v_vorher, public.audit_kette_glied(v_vorher, v_inhalt, new.id, new.am));
  return null;
end $$;
revoke all on function public.audit_kette_anhaengen() from public, anon, authenticated;

drop trigger if exists trg_98_audit_kette on public.event_log;
create trigger trg_98_audit_kette
  after insert on public.event_log
  for each row execute function public.audit_kette_anhaengen();

create or replace function public.audit_kette_pruefen()
returns table (geprueft bigint, bruch_seq bigint, bruch_event_id bigint, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
declare
  k        record;
  v_vorher text := 'T38-R10-ANFANG';
  v_n      bigint := 0;
  v_zeile  jsonb;
begin
  if auth.uid() is not null and not public.authorize('verlauf.select') then
    raise exception 'audit_kette_pruefen: verlauf.select fehlt' using errcode = '42501';
  end if;
  for k in select * from public.audit_kette order by seq loop
    v_n := v_n + 1;
    if k.vorher_hash <> v_vorher or k.hash <> public.audit_kette_glied(k.vorher_hash, k.inhalt_hash, k.event_id, k.event_am) then
      return query select v_n, k.seq, k.event_id, 'kette'::text; return;
    end if;
    select to_jsonb(e) into v_zeile from public.event_log e where e.id = k.event_id and e.am = k.event_am;
    if v_zeile is null then
      return query select v_n, k.seq, k.event_id, 'fehlt'::text; return;
    end if;
    if public.audit_kette_inhalt(v_zeile) <> k.inhalt_hash then
      return query select v_n, k.seq, k.event_id, 'inhalt'::text; return;
    end if;
    v_vorher := k.hash;
  end loop;
  return query select v_n, null::bigint, null::bigint, null::text;
end $$;
revoke all on function public.audit_kette_pruefen() from public, anon;
grant execute on function public.audit_kette_pruefen() to authenticated, service_role;
comment on function public.audit_kette_pruefen() is
  'T38 R10 (12.11.2026) : rechnet die Hash-Kette und den Inhalt jedes Ereignisses nach ; erster Bruch (kette / fehlt / inhalt) oder bruch_seq = null. Nur Zahlen.';
