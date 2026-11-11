-- =============================================================================
-- M2.s-chantier / M2.chef-serveur 11.11.2026 — dat-05 / dat-06 (S-CHANTIER-21, -24, -26),
-- TEIL 1 : die Stücktafel. Ersetzt die nie gesetzten 421910 / 421920 / 421940 / 421960
-- (aus dem Waggon gezogen : sie schrieben die Richter EN ENTIER aus Körpern von vor Lot L).
-- Verlangt von A.mig (§11.14, §11.15) : EIN Tafel-Objekt mit SEINER Zeile tabellen_klassen,
-- keine Tafel, die angelegt und wieder gelöscht wird ; die Richter werden in 421980 GEPFROPFT.
-- =============================================================================
-- BEFUND : app_state_datei_urteil / _gesundheit / app_state_ma_lese_datei / app_state_ma_datei
--  lesen je file:<id> den GANZEN Blob (state:lohn, :dokumentationen, :antraege, :personalakte,
--  :ln, :qualis), nur um zu wissen, ob die Id darin steht. Sammellesungen zahlen das N-mal
--  (kv_dateien_stand, app_state_datei_meta_kopf, dateien_select je Zeile).
-- WAS (KEIN Urteil ändert sich, kein Schalter) :
--  · Tafel app_state_datei_segmente : EINE Zeile je Blob ; segmente = jedes verschiedene Stück
--    Text zwischen zwei Anführungszeichen (≤ 200 Zeichen). Für eine Id ohne " (≤ 200) gilt GENAU :
--    strpos(text, '"'||id||'"') > 0 ⇔ id ∈ segmente. version / am / laenge : für welchen Stand
--    der Zeile die Stücke gelten. echappements (\u oder \/ im Text) und json_ok (als jsonb lesbar) :
--    für die Richter, die den Blob als jsonb entschlüsseln.
--  · app_state_datei_vorkommen_bauen(key) ; Auslöser trg_99_app_state_datei_vorkommen, AFTER
--    INSERT OR UPDATE, FOR EACH ROW, WHEN (new.key in die 6 Schlüssel und demo:), ohne
--    Übergangstafel — blockiert nie ein Schreiben. Kein DELETE nötig : fehlt die Zeile in
--    app_state, sagen die zwei Prüfer schon false (= heute strpos 0 / keine Übereinstimmung).
--  · app_state_datei_kommt_vor(quelle, id) : false = sicher nicht im Text ; null = unbekannt
--    (Id mit " oder > 200, kein passender Stand) → der Richter liest den Blob wie heute.
--  · app_state_datei_kommt_vor_wert(quelle, id) : dasselbe für einen jsonb-Textwert ; null
--    zusätzlich bei echappements, nicht json_ok, oder Id mit \ oder Steuerzeichen.
-- RECHTE : die Tafel : RLS an, keine Policy, kein Grant (nur SECURITY-DEFINER-Funktionen lesen sie).
--  Klasse 'system' (abgeleitet, keine Nutzerdaten).
-- c-eventlog ⑤ : +1 Auslöser auf app_state (AFTER). SONDE : dokumente_probe_wachen_angleichen
--  kopiert nur BEFORE-UPDATE-Auslöser : nichts auszurichten.
-- SPERRE : kurz (create table / trigger). Daten : füllt die Tafel aus den heutigen Blobs.
-- REJOUABLE : ja. ROLLBACK : drop trigger trg_99_app_state_datei_vorkommen on app_state ;
--  drop function der fünf neuen Funktionen ; drop table app_state_datei_segmente ; die Zeile
--  tabellen_klassen. (Erst 421980 zurücknehmen.)
-- Bank : src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js
-- =============================================================================

create table if not exists public.app_state_datei_segmente (
  quelle       text primary key,
  version      bigint,
  am           timestamptz,
  laenge       bigint,
  segmente     text[] not null,
  echappements boolean,
  json_ok      boolean
);
comment on table public.app_state_datei_segmente is
  'S-CHANTIER-21 11.11.2026 : Stuecke zwischen Anfuehrungszeichen je Zustands-Blob (abgeleitet, vom Ausloeser trg_99_app_state_datei_vorkommen gehalten) ; gueltig nur bei gleicher version / am / laenge wie die Zeile in app_state.';
alter table public.app_state_datei_segmente enable row level security;
revoke all on table public.app_state_datei_segmente from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('app_state_datei_segmente', 'system',
  'S-CHANTIER-21 11.11.2026 : Stueckliste je Zustands-Blob fuer die Datei-Richter (abgeleitet, vom Ausloeser trg_99_app_state_datei_vorkommen gehalten ; kein Recht fuer Clients).',
  null)
on conflict (tabelle) do nothing;

create or replace function public.app_state_datei_vorkommen_bauen(p_key text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare r record; v_ok boolean;
begin
  select a.value, a.version, a.updated_at into r from public.app_state a where a.key = p_key;
  if not found or r.value is null then
    delete from public.app_state_datei_segmente where quelle = p_key;   -- abgeleitete Tafel
    return;
  end if;
  begin perform r.value::jsonb; v_ok := true;
  exception when others then v_ok := false; end;
  -- jedes verschiedene Stück zwischen zwei " (≤ 200 Zeichen). Das erste Stück (vor dem ersten ")
  -- ist kein Inhalt ; das letzte (nach dem letzten ") hat kein Paar : harmlos, nur mehr Stücke.
  insert into public.app_state_datei_segmente (quelle, version, am, laenge, segmente, echappements, json_ok)
  values (p_key, r.version, r.updated_at, octet_length(r.value), coalesce((
    select array_agg(d.seg)
      from (select distinct s.seg from unnest(string_to_array(r.value, '"')) with ordinality s(seg, i)
             where s.i > 1 and length(s.seg) <= 200) d), '{}'),
    strpos(r.value, chr(92) || 'u') > 0 or strpos(r.value, chr(92) || '/') > 0,
    v_ok)
  on conflict (quelle) do update set version = excluded.version, am = excluded.am, laenge = excluded.laenge,
                                     segmente = excluded.segmente, echappements = excluded.echappements,
                                     json_ok = excluded.json_ok;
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

drop trigger if exists trg_99_app_state_datei_vorkommen on public.app_state;
create trigger trg_99_app_state_datei_vorkommen
  after insert or update on public.app_state
  for each row
  when (new.key in ('state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'state:ln', 'state:qualis',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte',
                    'demo:state:ln', 'demo:state:qualis'))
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
revoke all on function public.app_state_datei_kommt_vor(text, text) from public, anon, authenticated;
grant execute on function public.app_state_datei_kommt_vor(text, text) to service_role;

create or replace function public.app_state_datei_kommt_vor_wert(p_quelle text, p_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version bigint; v_am timestamptz; v_laenge bigint; v_wert_da boolean;
begin
  -- eine Id, die in JSON maskiert würde (", \, Steuerzeichen) oder > 200 Zeichen : unbekannt
  if p_id is null or length(p_id) > 200 or p_id ~ '["\\\x01-\x1f]' then return null; end if;
  select a.version, a.updated_at, octet_length(a.value), a.value is not null
    into v_version, v_am, v_laenge, v_wert_da
    from public.app_state a where a.key = p_quelle;
  if not found or not v_wert_da then return false; end if;   -- heute : v_j null → keine Übereinstimmung
  return (select case when s.echappements is distinct from false or s.json_ok is distinct from true then null
                      else p_id = any(s.segmente) end
            from public.app_state_datei_segmente s
           where s.quelle = p_quelle and s.version is not distinct from v_version
             and s.am is not distinct from v_am and s.laenge = v_laenge);   -- kein passender Stand : null
end;
$$;
revoke all on function public.app_state_datei_kommt_vor_wert(text, text) from public, anon, authenticated;
grant execute on function public.app_state_datei_kommt_vor_wert(text, text) to service_role;

-- die heutigen Blobs einlesen
select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'state:ln', 'state:qualis',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte',
                    'demo:state:ln', 'demo:state:qualis']) k;
