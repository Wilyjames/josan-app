-- =============================================================================
-- LOT F 11.11.2026 « Lesen schnell » ② — DER KOPF EINER PIÈCE (name, type,
-- Länge, sha256) STEHT IN EINER ZEILE : app_state_datei_meta_kopf liest ihn,
-- OHNE die Octets der Pièce aus dem TOAST zu holen.
-- =============================================================================
-- BEFUND (letzte Fassung 20261105030000 + audit_g6_datei_kopf 20261104030300) :
--  nach LOT E4 kommt jede Pièce über den Primärschlüssel — aber der Kopf wird
--  weiter aus dem WERT geschnitten : textsend(value) holt die GANZE Pièce aus
--  dem TOAST (bis 3,4 MB data-URL, base64 komprimiert nicht : rund 1 700
--  TOAST-Seiten) und sucht darin, um vier kurze Felder zu finden. Die Diagnose
--  (fileindexKoepfePruefen, 200 Schlüssel je Aufruf) und jede Namensliste
--  (dateiNamen) lesen so die Octets aller genannten Pièces am Server.
--
-- WAS :
--  ① app_state_datei_kopf (key, version, am, laenge, objekt, name, typ,
--    groesse, sha256) — abgeleitet, EINE Zeile je file:%-Schlüssel ; gültig nur,
--    wenn version / am / laenge die der KV-Zeile sind (das Tripel aller Stände
--    des Hauses). RLS an, KEIN Recht für Clients.
--  ② app_state_datei_kopf_setzen(key, value, version, am) : derselbe Kopf wie
--    die Lesung (audit_g6_datei_kopf, unverändert) ; trg_98_datei_kopf (AFTER
--    INSERT OR UPDATE, WHEN key like 'file:%') ruft sie mit dem Wert, der beim
--    Schreiben ohnehin im Speicher liegt. Ein Fehler dort bricht NIE die
--    Schreibung der Pièce (exception → nichts ; die Lesung rechnet dann wie heute).
--  ③ app_state_datei_kopf_holen(key, version, am, laenge) — SECURITY DEFINER,
--    DIESELBE Entscheidung wie die Policy app_state_lesen (app_state_lesbar) :
--    die Zeile von ①, nur wenn das Tripel stimmt.
--  ④ app_state_datei_meta_kopf(p_keys) — die NEUE Tür, derselbe Vertrag wie
--    app_state_datei_meta (key, name, typ, groesse, sha256 ; SECURITY INVOKER ;
--    die ersten 200, davon file:%, ohne Doppel ; je Schlüssel EINE Lesung über
--    den Primärschlüssel unter der RLS des Aufrufers) : Version, Uhr und
--    octet_length der Zeile (detoastet nicht), dann ③ ; kein gültiger Kopf →
--    die Rechnung von 20261105030000 für DIESEN Schlüssel, Wort für Wort.
--  ⑤ SCHALTER read_from["datei_kopf"] = "ein" (Standard AUS) : AUS → ④ rechnet
--    jeden Schlüssel wie app_state_datei_meta (③ wird nicht gefragt).
--
-- RECHTE : nichts erweitert — ④ liest die Zeile zuerst unter der RLS ; ③
--  urteilt zusätzlich selbst (für den, der sie direkt ruft). anon : kein Recht.
-- NICHT GEÄNDERT : app_state_datei_meta, audit_g6_datei_kopf, jede Policy, der
--  Wert der Pièces. Keine Daten gelöscht (① ist abgeleitet ; eine entfernte
--  Pièce lässt eine Zeile zurück, die nichts mehr gilt : ihr Tripel passt nicht).
-- SPERRE : create trigger nimmt kurz SHARE ROW EXCLUSIVE auf app_state (blockt
--  Schreiber für die Dauer der Anweisung, keine Leser) ; kein Rückfüllen in
--  DIESER Datei (20261111106200 tut es, ohne DDL auf app_state).
-- REJOUABLE : create … if not exists, create or replace, drop trigger if exists.
-- ROLLBACK :
--   update public.app_config set value = value - 'datei_kopf' where key = 'read_from';
--   drop trigger if exists trg_98_datei_kopf on public.app_state;
--   drop function if exists public.app_state_datei_meta_kopf(text[]);
--   drop function if exists public.app_state_datei_kopf_holen(text, bigint, timestamptz, bigint);
--   drop function if exists public.app_state_datei_kopf_folgen();
--   drop function if exists public.app_state_datei_kopf_setzen(text, text, bigint, timestamptz);
--   drop function if exists public.app_state_datei_kopf_an();
--   (app_state_datei_kopf darf liegen bleiben ; der Client fällt bei PGRST202 auf app_state_datei_meta zurück.)
-- Bank : src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js
-- Runbook : docs/schalter/datei-kopf.md
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.app_state_datei_kopf (
  key     text primary key,
  version bigint,
  am      timestamptz,
  laenge  bigint not null,
  objekt  boolean not null,
  name    text,
  typ     text,
  groesse bigint,
  sha256  text
);
comment on table public.app_state_datei_kopf is
  'LOT F 11.11.2026 : der Kopf (name, type, Laenge von data, sha256) jeder Piece file:%, abgeleitet vom Ausloeser trg_98_datei_kopf ; gueltig nur bei gleicher version / am / laenge wie die Zeile in app_state.';
alter table public.app_state_datei_kopf enable row level security;
revoke all on table public.app_state_datei_kopf from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('app_state_datei_kopf', 'system',
  'LOT F 11.11.2026 : Kopf je Piece file:% (abgeleitet, vom Ausloeser trg_98_datei_kopf gehalten ; kein Recht fuer Clients).',
  null)
on conflict (tabelle) do nothing;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.app_state_datei_kopf_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'datei_kopf' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.app_state_datei_kopf_an() from public, anon;
grant execute on function public.app_state_datei_kopf_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_datei_kopf_setzen(p_key text, p_value text, p_version bigint, p_am timestamptz)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_w jsonb;
  v_l bigint;
  v_o boolean;
begin
  if p_key is null or p_key not like 'file:%' or p_value is null then return; end if;
  select j.wert, j.laenge into v_w, v_l from public.audit_g6_datei_kopf(p_value) j;
  v_o := jsonb_typeof(v_w) = 'object';
  insert into public.app_state_datei_kopf as k (key, version, am, laenge, objekt, name, typ, groesse, sha256)
  values (p_key, p_version, p_am, octet_length(p_value), v_o,
          case when v_o then v_w ->> 'name' end, case when v_o then v_w ->> 'type' end,
          case when v_o then v_l end, case when v_o then v_w ->> 'sha256' end)
  on conflict (key) do update
    set version = excluded.version, am = excluded.am, laenge = excluded.laenge, objekt = excluded.objekt,
        name = excluded.name, typ = excluded.typ, groesse = excluded.groesse, sha256 = excluded.sha256;
end;
$$;
revoke all on function public.app_state_datei_kopf_setzen(text, text, bigint, timestamptz) from public, anon, authenticated;

create or replace function public.app_state_datei_kopf_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- nie die Schreibung einer Pièce brechen : ohne Kopf rechnet die Lesung wie heute
  begin
    perform public.app_state_datei_kopf_setzen(new.key, new.value, new.version, new.updated_at);
  exception when others then
    null;
  end;
  return null;
end;
$$;
revoke all on function public.app_state_datei_kopf_folgen() from public, anon, authenticated;

drop trigger if exists trg_98_datei_kopf on public.app_state;
create trigger trg_98_datei_kopf
  after insert or update on public.app_state
  for each row
  when (new.key like 'file:%')
  execute function public.app_state_datei_kopf_folgen();

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_datei_kopf_holen(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint)
returns table (objekt boolean, name text, typ text, groesse bigint, sha256 text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select k.objekt, k.name, k.typ, k.groesse, k.sha256
    from public.app_state_datei_kopf k
   where k.key = p_key
     and k.version is not distinct from p_version and k.am is not distinct from p_am and k.laenge = p_laenge
     and coalesce(public.app_state_lesbar(p_key), false)   -- dieselbe Entscheidung wie die Policy app_state_lesen
$$;
revoke all on function public.app_state_datei_kopf_holen(text, bigint, timestamptz, bigint) from public, anon;
grant execute on function public.app_state_datei_kopf_holen(text, bigint, timestamptz, bigint) to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.app_state_datei_meta_kopf(p_keys text[])
returns table (key text, name text, typ text, groesse bigint, sha256 text)
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_keys    text[];
  v_k       text;
  v_an      boolean := public.app_state_datei_kopf_an();
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_kopf    record;
begin
  -- dieselbe Auswahl wie app_state_datei_meta : die ersten 200 übergebenen, davon file:%, ohne Doppel
  v_keys := array(select distinct k
                    from unnest((coalesce(p_keys, '{}'::text[]))[1:200]) k
                   where k like 'file:%');
  foreach v_k in array v_keys loop
    if v_an then
      -- die Zeile unter der RLS des Aufrufers ; octet_length detoastet nicht
      select s.version, s.updated_at, octet_length(s.value) into v_version, v_am, v_laenge
        from public.app_state s
       where s.key = v_k and s.value is not null;
      if not found then continue; end if;
      select h.objekt, h.name, h.typ, h.groesse, h.sha256 into v_kopf
        from public.app_state_datei_kopf_holen(v_k, v_version, v_am, v_laenge) h;
      if found then
        if v_kopf.objekt then
          key := v_k; name := v_kopf.name; typ := v_kopf.typ; groesse := v_kopf.groesse; sha256 := v_kopf.sha256;
          return next;
        end if;
        continue;
      end if;
    end if;
    -- kein gültiger Kopf (oder Schalter AUS) : die Rechnung von 20261105030000, Wort für Wort
    return query
      select s.key, j.wert ->> 'name', j.wert ->> 'type', j.laenge, j.wert ->> 'sha256'
        from public.app_state s
       cross join lateral public.audit_g6_datei_kopf(s.value) j
       where s.key = v_k
         and s.value is not null
         and jsonb_typeof(j.wert) = 'object';
  end loop;
end
$$;
comment on function public.app_state_datei_meta_kopf(text[]) is
  'LOT F 11.11.2026 : derselbe Vertrag wie app_state_datei_meta (SECURITY INVOKER, 200 Schluessel, die RLS von app_state entscheidet) ; bei read_from.datei_kopf = ein kommt der Kopf aus app_state_datei_kopf (gleiche version / am / laenge), ohne die Octets der Piece zu lesen ; sonst die Rechnung von 20261105030000.';
revoke all on function public.app_state_datei_meta_kopf(text[]) from public, anon;
grant execute on function public.app_state_datei_meta_kopf(text[]) to authenticated, service_role;
