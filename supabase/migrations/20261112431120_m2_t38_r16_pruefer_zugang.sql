-- =============================================================================
-- T38 · R16 — PRÜFER-ZUGANG : NUR LESEN, BEFRISTET, PROTOKOLLIERT (M2.fautes-serveur, 12.11.2026)
--
-- DB-Verpflichtungserklärung, M10 und M11 (« auf Verlangen vorlegen ») ; Konzept
-- docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:123 (R16). Befund heute :
-- src/lib/audit/db-anforderungen.js:249 und :279 (« der Auditor-Lesezugang bleibt R16 »).
-- Umfang v1 (Entscheid M2, 12.11. 08:46Z) : nur Server. Rolle, Bildschirm und Konto kommen später als eigene FAUTE.
--
-- NEU, nur bei read_from["db:pflichten"] = "ein" (public.db_pflichten_an(), 20261112431100) :
--   (a) public.pruefer_zugang, NUR ANHÄNGEN : eine Zeile « erteilt » (Profil, Umfang, Frist, Grund) oder
--       « widerruf » (bezug = die erteilte Zeile). Kein DELETE : der Widerruf ist eine Zeile.
--       UPDATE, DELETE und TRUNCATE sind für jede Rolle abgewiesen. Kein Client schreibt direkt.
--       Umfang ⊂ {verlauf, ln, kette}. Frist höchstens 30 Tage (CHECK am Server). Grund Pflicht.
--   (b) pruefer_zugang_erteilen(profil, umfang, bis, grund) und pruefer_zugang_widerrufen(id, grund) :
--       nur config.write (Prod : Admin, GF). Jede Geste geht ins Journal (event_log, mit R10 auch in die Kette).
--   (c) trg_00_pruefer_schreibsperre auf public.app_state : ein Konto mit aktivem Zugang schreibt NICHTS
--       (42501). v1 : app_state. Die Türen der Tabellen sind das Folgepaket (in der Fiche genannt).
--   (d) pruefer_lesen(familie, von, bis) : nur Familien des aktiven Umfangs, Zeitraum höchstens 92 Tage.
--       Jeder Aufruf geht ins Journal (pruefer.gelesen).
--       verlauf = Kopf der Ereignisse (id, am, typ, tabelle, rolle), ohne payload.
--       ln = Tage des Plans mit LN- und RE-Haken.
--       kette = Glieder von R10 und ihre Prüfung.
-- AUS : (b) und (d) sind abgewiesen (« db:pflichten aus »). (c) kehrt sofort zurück : app_state schreibt wie heute.
-- Entzogen bei EIN : das Schreiben in app_state, nur für Konten mit aktivem Prüfer-Zugang (am Anfang keines).
--
-- Rejouable. Keine Zeile geändert, nichts gelöscht.
-- ROLLBACK : sofort : update public.app_config set value = value - 'db:pflichten' where key = 'read_from';
--            ganz   : drop trigger if exists trg_00_pruefer_schreibsperre on public.app_state;
--                     die Funktionen pruefer_* droppen ; die Tabelle pruefer_zugang bleibt (sie wird archiviert).
-- =============================================================================

create table if not exists public.pruefer_zugang (
  id           uuid primary key default gen_random_uuid(),
  art          text not null check (art in ('erteilt', 'widerruf')),
  bezug        uuid references public.pruefer_zugang (id),
  profil_id    uuid not null references public.profiles (id),
  umfang       text[] not null default '{}',
  gueltig_von  timestamptz not null default now(),
  gueltig_bis  timestamptz not null,
  grund        text not null check (btrim(grund) <> ''),
  erteilt_von  uuid,
  erteilt_am   timestamptz not null default now(),
  constraint pruefer_zugang_form check (
    (art = 'erteilt' and bezug is null and cardinality(umfang) > 0
       and umfang <@ array['verlauf', 'ln', 'kette']::text[]
       and gueltig_bis > gueltig_von and gueltig_bis <= gueltig_von + interval '30 days')
    or (art = 'widerruf' and bezug is not null)
  )
);
create index if not exists pruefer_zugang_profil_idx on public.pruefer_zugang (profil_id, art);
create index if not exists pruefer_zugang_bezug_idx on public.pruefer_zugang (bezug);
comment on table public.pruefer_zugang is
  'T38 R16 (12.11.2026) : Prüfer-Zugang, nur anhängen (erteilt / widerruf), höchstens 30 Tage ; Schreiben nur über pruefer_zugang_erteilen / _widerrufen.';

-- Klasse in DERSELBEN Migration wie die Tabelle (Regel des Inhabers ; Wache feld-merge-klassen-104000 ; A.mig 13.11 …37w5) :
-- system = weder gesichert noch wiederhergestellt (T38/R16 (a), Entscheid M1 13.11 05:05Z). 20261113432340 setzt dieselbe Zeile.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('pruefer_zugang', 'system', 'T38 R16 (12.11.2026) : Prüfer-Zugänge, nur anhängen. Klasse system (T38/R16 (a), 13.11.2026) : nicht gesichert, nicht wiederhergestellt — die Zugänge überleben eine Wiederherstellung.', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

alter table public.pruefer_zugang enable row level security;
drop policy if exists pruefer_zugang_lesen on public.pruefer_zugang;
create policy pruefer_zugang_lesen on public.pruefer_zugang
  for select to authenticated using (profil_id = (select auth.uid() as uid) or (select public.authorize('config.write')));   -- forme initplan (comme la passe perf)
revoke all on table public.pruefer_zugang from public, anon, authenticated, service_role;
grant select on table public.pruefer_zugang to authenticated, service_role;

create or replace function public.pruefer_zugang_unveraenderlich()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  raise exception 'pruefer_zugang: nur anhängen (T38 R16) — % abgewiesen', tg_op using errcode = '42501';
end $$;
revoke all on function public.pruefer_zugang_unveraenderlich() from public, anon, authenticated;
drop trigger if exists trg_00_pruefer_zugang_unveraenderlich on public.pruefer_zugang;
create trigger trg_00_pruefer_zugang_unveraenderlich
  before update or delete on public.pruefer_zugang
  for each row execute function public.pruefer_zugang_unveraenderlich();
drop trigger if exists trg_00_pruefer_zugang_kein_truncate on public.pruefer_zugang;
create trigger trg_00_pruefer_zugang_kein_truncate
  before truncate on public.pruefer_zugang
  for each statement execute function public.pruefer_zugang_unveraenderlich();

-- der aktive Umfang eines Profils zu einem Zeitpunkt (null = keiner ; AUS = keiner)
create or replace function public.pruefer_aktiv_umfang(p_profil uuid, p_zeit timestamptz default now())
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare v text[];
begin
  if auth.uid() is not null and p_profil is distinct from auth.uid() and not public.authorize('config.write') then
    raise exception 'pruefer_aktiv_umfang: nur das eigene Profil' using errcode = '42501';
  end if;
  if p_profil is null or not public.db_pflichten_an() then return null; end if;
  select array_agg(distinct u order by u) into v
    from public.pruefer_zugang z, unnest(z.umfang) u
   where z.profil_id = p_profil and z.art = 'erteilt'
     and z.gueltig_von <= p_zeit and p_zeit < z.gueltig_bis
     and not exists (select 1 from public.pruefer_zugang w where w.art = 'widerruf' and w.bezug = z.id and w.erteilt_am <= p_zeit);
  return v;
end $$;
revoke all on function public.pruefer_aktiv_umfang(uuid, timestamptz) from public, anon;
grant execute on function public.pruefer_aktiv_umfang(uuid, timestamptz) to authenticated, service_role;

create or replace function public.pruefer_journal(p_typ text, p_ref uuid, p_payload jsonb)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into public.event_log (typ, tabelle, ref_id, akteur, payload)
  values (p_typ, 'pruefer_zugang', p_ref, auth.uid(), p_payload)
$$;
revoke all on function public.pruefer_journal(text, uuid, jsonb) from public, anon, authenticated;

create or replace function public.pruefer_zugang_erteilen(p_profil uuid, p_umfang text[], p_bis timestamptz, p_grund text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  if not public.db_pflichten_an() then raise exception 'db:pflichten aus (T38 R16)' using errcode = '42501'; end if;
  if not public.authorize('config.write') then raise exception 'pruefer_zugang_erteilen: config.write fehlt' using errcode = '42501'; end if;
  if not exists (select 1 from public.profiles p where p.id = p_profil) then
    raise exception 'pruefer_zugang_erteilen: Profil unbekannt' using errcode = '23503';
  end if;
  insert into public.pruefer_zugang (art, profil_id, umfang, gueltig_von, gueltig_bis, grund, erteilt_von)
  values ('erteilt', p_profil, (select array_agg(distinct u order by u) from unnest(p_umfang) u), now(), p_bis, btrim(coalesce(p_grund, '')), auth.uid())
  returning id into v_id;   -- Frist, Umfang, Grund : CHECK pruefer_zugang_form
  perform public.pruefer_journal('pruefer.zugang_erteilt', v_id,
    jsonb_build_object('profil', p_profil, 'umfang', p_umfang, 'bis', p_bis));
  return v_id;
end $$;
revoke all on function public.pruefer_zugang_erteilen(uuid, text[], timestamptz, text) from public, anon;
grant execute on function public.pruefer_zugang_erteilen(uuid, text[], timestamptz, text) to authenticated;

create or replace function public.pruefer_zugang_widerrufen(p_id uuid, p_grund text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_z public.pruefer_zugang; v_id uuid;
begin
  if not public.db_pflichten_an() then raise exception 'db:pflichten aus (T38 R16)' using errcode = '42501'; end if;
  if not public.authorize('config.write') then raise exception 'pruefer_zugang_widerrufen: config.write fehlt' using errcode = '42501'; end if;
  select * into v_z from public.pruefer_zugang where id = p_id and art = 'erteilt';
  if v_z.id is null then raise exception 'pruefer_zugang_widerrufen: Zugang unbekannt' using errcode = '23503'; end if;
  select w.id into v_id from public.pruefer_zugang w where w.art = 'widerruf' and w.bezug = p_id;
  if v_id is not null then return v_id; end if;   -- schon widerrufen : still, keine zweite Zeile
  insert into public.pruefer_zugang (art, bezug, profil_id, gueltig_von, gueltig_bis, grund, erteilt_von)
  values ('widerruf', p_id, v_z.profil_id, now(), now(), btrim(coalesce(p_grund, '')), auth.uid())
  returning id into v_id;
  perform public.pruefer_journal('pruefer.zugang_widerrufen', p_id, jsonb_build_object('profil', v_z.profil_id));
  return v_id;
end $$;
revoke all on function public.pruefer_zugang_widerrufen(uuid, text) from public, anon;
grant execute on function public.pruefer_zugang_widerrufen(uuid, text) to authenticated;

create or replace function public.pruefer_lesen(p_familie text, p_von timestamptz, p_bis timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_umfang text[];
  v_zeilen jsonb;
  v_pruef  jsonb := null;
begin
  if not public.db_pflichten_an() then raise exception 'db:pflichten aus (T38 R16)' using errcode = '42501'; end if;
  v_umfang := public.pruefer_aktiv_umfang(auth.uid(), now());
  if auth.uid() is null or v_umfang is null or not (p_familie = any (v_umfang)) then
    raise exception 'pruefer_lesen: kein aktiver Zugang für « % »', p_familie using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis <= p_von or p_bis - p_von > interval '92 days' then
    raise exception 'pruefer_lesen: Zeitraum ungültig (höchstens 92 Tage)' using errcode = '22023';
  end if;
  if p_familie = 'verlauf' then
    select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'am', e.am, 'typ', e.typ, 'tabelle', e.tabelle, 'rolle', e.rolle) order by e.am), '[]')
      into v_zeilen
      from (select * from public.event_log where am >= p_von and am < p_bis order by am limit 5000) e;
  elsif p_familie = 'ln' then
    select coalesce(jsonb_agg(jsonb_build_object('datum', s.datum, 'schicht', s.source_key,
             'ln', nullif(btrim(coalesce(s.ln_nr, '')), '') is not null,
             're', nullif(btrim(coalesce(s.rechnung_nr, '')), '') is not null) order by s.datum, s.source_key), '[]')
      into v_zeilen
      from (select * from public.schichten where source_key like 'plan:%' and datum >= p_von::date and datum < p_bis::date
            order by datum limit 5000) s;
  else   -- kette (R10)
    if to_regclass('public.audit_kette') is null then
      v_zeilen := '[]';
    else
      execute 'select coalesce(jsonb_agg(jsonb_build_object(''seq'', k.seq, ''event_id'', k.event_id, ''event_am'', k.event_am, ''hash'', k.hash) order by k.seq), ''[]'')
                 from (select * from public.audit_kette where event_am >= $1 and event_am < $2 order by seq limit 5000) k'
        into v_zeilen using p_von, p_bis;
      execute 'select to_jsonb(p) from public.audit_kette_pruefen() p' into v_pruef;
    end if;
  end if;
  perform public.pruefer_journal('pruefer.gelesen', null,
    jsonb_build_object('familie', p_familie, 'von', p_von, 'bis', p_bis, 'n', jsonb_array_length(v_zeilen)));
  return jsonb_build_object('familie', p_familie, 'von', p_von, 'bis', p_bis, 'zeilen', v_zeilen, 'pruefung', v_pruef);
end $$;
revoke all on function public.pruefer_lesen(text, timestamptz, timestamptz) from public, anon;
grant execute on function public.pruefer_lesen(text, timestamptz, timestamptz) to authenticated;

-- (c) Schreibsperre : app_state
create or replace function public.pruefer_schreibsperre()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then return coalesce(new, old); end if;          -- Server, Migration, Dienst
  if not public.db_pflichten_an() then return coalesce(new, old); end if; -- AUS : wie heute
  if public.pruefer_aktiv_umfang(auth.uid(), now()) is not null then
    raise exception 'Prüfer-Zugang aktiv : nur lesen (T38 R16)' using errcode = '42501';
  end if;
  return coalesce(new, old);
end $$;
revoke all on function public.pruefer_schreibsperre() from public, anon, authenticated;
drop trigger if exists trg_00_pruefer_schreibsperre on public.app_state;
create trigger trg_00_pruefer_schreibsperre
  before insert or update or delete on public.app_state
  for each row execute function public.pruefer_schreibsperre();

-- Die Probe der Dokumente-Wachen (lotb, 20261103171100) spiegelt jeden BEFORE-UPDATE-Auslöser von app_state :
-- nach dem neuen trg_00_pruefer_schreibsperre angleichen (wie 20261111420900, 421600, 426200).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end $probe$;
