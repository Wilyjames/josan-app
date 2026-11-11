-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-21 (dat-05/06), Nachfolger von 20261111421910
-- (Entscheidung M2.chef-serveur 11:30Z : VARIANTE LISTE ; 421910 selbst bleibt unverändert).
-- =============================================================================
-- WARUM : 421910 legte je Blob jedes Stück als eigene Zeile ab (Lesen 220 → 31 ms, aber
--  Schreiben von state:lohn 10 → 143 ms im Banc) und ihr Auslöser lief auf JEDER Zeile von
--  app_state (Filter erst in der Funktion).
-- WAS (gleiche Urteile, kein Schalter) :
--  · Tafel app_state_datei_segmente (quelle, version, am, laenge, segmente text[]) : EINE Zeile
--    je Blob ; segmente = jedes verschiedene Stück Text zwischen zwei aufeinanderfolgenden
--    Anführungszeichen (≤ 200 Zeichen). Für eine Id ohne " (≤ 200) gilt GENAU :
--    strpos(text, '"'||id||'"') > 0 ⇔ id ∈ segmente.
--  · app_state_datei_vorkommen_bauen(key) : neu, schreibt in diese Tafel.
--  · Auslöser trg_99_app_state_datei_vorkommen NEU : AFTER INSERT OR UPDATE, FOR EACH ROW,
--    WHEN (new.key in die 4 Schlüssel und demo:). Kein DELETE nötig : fehlt die Zeile in
--    app_state, gibt app_state_datei_kommt_vor schon false (= heute strpos 0), ohne Tafel.
--  · app_state_datei_kommt_vor(quelle, id) : liest die neue Tafel ; gleiche Bedeutung
--    (false = sicher nicht im Blob ; null = unbekannt → der Richter liest den Blob).
--  · Die zwei Richter aus 421910 bleiben (sie rufen app_state_datei_kommt_vor).
--  · Weg : der Auslöser von 421910, seine Funktion app_state_datei_vorkommen_trg() und die
--    zwei Tafeln app_state_datei_vorkommen(_stand) (abgeleitet, keine Nutzerdaten).
-- SONDE : dokumente_probe_wachen_angleichen kopiert nur BEFORE-UPDATE-Auslöser ; dieser ist
--  AFTER : nichts auszurichten (Bank lauf4/wache-sonden-t26 grün).
-- c-eventlog ⑤ : Zahl der Auslöser auf app_state wie mit 421910 (einer ersetzt einen).
-- MESSUNG (Banc, pglite, 60 Abdrücke, Blobs 2,7 Mo) : Teamleiter 196 → 101 ms ;
--  Schreiben von state:lohn 10 → 32 ms.
-- SPERRE : kurz (drop/create trigger, create table). Daten : füllt die Tafel aus den Blobs.
-- REJOUABLE : ja. ROLLBACK : drop trigger trg_99_app_state_datei_vorkommen on app_state ;
--  die Richter aus der Migration vor 421910 ; drop function / table der neuen Objekte.
-- Bank : src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js
-- =============================================================================

drop trigger if exists trg_99_app_state_datei_vorkommen on public.app_state;
drop function if exists public.app_state_datei_vorkommen_trg();
drop table if exists public.app_state_datei_vorkommen;
drop table if exists public.app_state_datei_vorkommen_stand;

create table if not exists public.app_state_datei_segmente (
  quelle   text primary key,
  version  bigint,
  am       timestamptz,
  laenge   bigint,
  segmente text[] not null
);
alter table public.app_state_datei_segmente enable row level security;
revoke all on public.app_state_datei_segmente from public, anon, authenticated;

create or replace function public.app_state_datei_vorkommen_bauen(p_key text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare r record;
begin
  select a.value, a.version, a.updated_at into r from public.app_state a where a.key = p_key;
  if not found or r.value is null then
    delete from public.app_state_datei_segmente where quelle = p_key;   -- abgeleitete Tafel
    return;
  end if;
  -- jedes verschiedene Stück zwischen zwei " (≤ 200 Zeichen). Das erste Stück (vor dem ersten ")
  -- ist kein Inhalt ; das letzte (nach dem letzten ") hat kein Paar : harmlos, nur mehr Stücke.
  insert into public.app_state_datei_segmente (quelle, version, am, laenge, segmente)
  values (p_key, r.version, r.updated_at, octet_length(r.value), coalesce((
    select array_agg(d.seg)
      from (select distinct s.seg from unnest(string_to_array(r.value, '"')) with ordinality s(seg, i)
             where s.i > 1 and length(s.seg) <= 200) d), '{}'))
  on conflict (quelle) do update set version = excluded.version, am = excluded.am, laenge = excluded.laenge,
                                     segmente = excluded.segmente;
end;
$$;
revoke all on function public.app_state_datei_vorkommen_bauen(text) from public, anon, authenticated;

create or replace function public.app_state_datei_segmente_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.app_state_datei_vorkommen_bauen(new.key);
  return null;
end;
$$;
revoke all on function public.app_state_datei_segmente_trg() from public, anon, authenticated;

create trigger trg_99_app_state_datei_vorkommen
  after insert or update on public.app_state
  for each row
  when (new.key in ('state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte'))
  execute function public.app_state_datei_segmente_trg();

create or replace function public.app_state_datei_kommt_vor(p_quelle text, p_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version bigint; v_am timestamptz; v_laenge bigint; v_wert_da boolean;
begin
  -- eine Id mit " oder länger als 200 : unbekannt → der Richter liest den Blob wie heute
  if p_id is null or length(p_id) > 200 or strpos(p_id, '"') > 0 then return null; end if;
  select a.version, a.updated_at, octet_length(a.value), a.value is not null
    into v_version, v_am, v_laenge, v_wert_da
    from public.app_state a where a.key = p_quelle;
  if not found or not v_wert_da then return false; end if;   -- heute : v_text null → strpos 0
  return (select p_id = any(s.segmente) from public.app_state_datei_segmente s
           where s.quelle = p_quelle and s.version is not distinct from v_version
             and s.am is not distinct from v_am and s.laenge = v_laenge);   -- kein passender Stand : null
end;
$$;
revoke all on function public.app_state_datei_kommt_vor(text, text) from public, anon;
grant execute on function public.app_state_datei_kommt_vor(text, text) to authenticated, service_role;

select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte']) k;
