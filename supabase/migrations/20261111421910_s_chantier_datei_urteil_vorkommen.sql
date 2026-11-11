-- =============================================================================
-- M2.s-chantier 11.11.2026 — dat-05 / dat-06 (S-CHANTIER-21) : der Richter einer
-- Datei liest die großen Zustands-Blobs FÜR JEDEN SCHLÜSSEL.
-- =============================================================================
-- BEFUND : app_state_datei_urteil (state:lohn, state:dokumentationen) und
--  app_state_datei_gesundheit (state:antraege, state:personalakte) lesen je file:<id>
--  den GANZEN Blob, nur um strpos(text, '"<id>"') zu prüfen. Sammellesungen zahlen das
--  N-mal : kv_dateien_stand (60 Schlüssel), app_state_datei_meta_kopf (200),
--  dateien_select je Zeile (dat-06). Bank dat-dateien-perf : Blobs 9 Ko → 2,7 Mo :
--  Teamleiter 26 → 188 ms, Mitarbeiter 28 → 185 ms, meta_kopf 87 → 592 ms.
--
-- WAS : KEIN Urteil ändert sich (kein Schalter).
--  · Tafel app_state_datei_vorkommen (quelle, version, am, laenge, segmente text[]) : je Blob
--    EINE Zeile ; segmente = jedes verschiedene Stück Text ZWISCHEN zwei aufeinanderfolgenden
--    Anführungszeichen (≤ 200 Zeichen). Für eine Id ohne Anführungszeichen (≤ 200) gilt GENAU :
--    strpos(text, '"'||id||'"') > 0 ⇔ id ist ein solches Stück. version / am / laenge : für welchen Stand der Zeile die Stücke gelten.
--  · Auslöser trg_99_app_state_datei_vorkommen, AFTER INSERT OR UPDATE OR DELETE auf
--    app_state, nur für die 4 Schlüssel (und demo:) : baut die Stücke neu.
--  · app_state_datei_kommt_vor(quelle, id) : false = sicher nicht im Blob ; null = unbekannt
--    (Id mit " oder > 200 Zeichen, Stand fehlt oder passt nicht zur Zeile) → der Richter liest
--    den Blob wie heute. Zeile fehlt → false (heute : v_text null → strpos 0).
--  · Die zwei Richter : derselbe Körper, nur das « select … into v_text » steht hinter
--    coalesce(kommt_vor, true) ; sonst v_text := null (= heute strpos 0).
-- RECHTE : nichts geändert. Die Tafeln : RLS an, keine Policy, kein Grant (nur die
--  SECURITY-DEFINER-Funktionen lesen sie).
-- KOSTEN beim Schreiben : ein Auslöser mehr auf den 4 Schlüsseln (Bank misst ihn).
-- c-eventlog ⑤ : +1 Auslöser auf app_state (AFTER, für das Zählen des Assemblers).
-- SPERRE : create table / trigger kurz. Daten : füllt die Tafeln aus den heutigen Blobs.
-- REJOUABLE : ja. ROLLBACK : drop trigger trg_99_app_state_datei_vorkommen on app_state ;
--  die zwei Richter aus der Migration davor ; drop function / table der neuen Objekte.
-- Bank : src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js
-- =============================================================================

create table if not exists public.app_state_datei_vorkommen_stand (
  quelle  text primary key,
  version bigint,
  am      timestamptz,
  laenge  bigint
);
create table if not exists public.app_state_datei_vorkommen (
  quelle  text not null references public.app_state_datei_vorkommen_stand (quelle) on delete cascade,
  segment text not null,
  primary key (quelle, segment)
);
alter table public.app_state_datei_vorkommen enable row level security;
alter table public.app_state_datei_vorkommen_stand enable row level security;
revoke all on public.app_state_datei_vorkommen from public, anon, authenticated;
revoke all on public.app_state_datei_vorkommen_stand from public, anon, authenticated;

create or replace function public.app_state_datei_vorkommen_bauen(p_key text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare r record;
begin
  -- der alte Stand mit seinen Stücken geht (on delete cascade : abgeleitete Tafel, keine Nutzerdaten)
  delete from public.app_state_datei_vorkommen_stand where quelle = p_key;
  select a.value, a.version, a.updated_at into r from public.app_state a where a.key = p_key;
  if not found or r.value is null then return; end if;
  insert into public.app_state_datei_vorkommen_stand (quelle, version, am, laenge)
  values (p_key, r.version, r.updated_at, octet_length(r.value));
  -- jedes verschiedene Stück zwischen zwei " (höchstens 200 Zeichen). Das erste Stück (vor dem
  -- ersten ") ist kein Inhalt ; das letzte (nach dem letzten ") hat kein Paar : harmlos, nur mehr
  -- Stücke, nie weniger. Kein Zeichenfilter : er kostete beim Banc mehr als alles andere.
  insert into public.app_state_datei_vorkommen (quelle, segment)
  select distinct p_key, s.seg from unnest(string_to_array(r.value, '"')) with ordinality s(seg, i)
   where s.i > 1 and length(s.seg) <= 200;
end;
$$;
revoke all on function public.app_state_datei_vorkommen_bauen(text) from public, anon, authenticated;

-- Der Filter steht in der Funktion (ein WHEN kann OLD bei INSERT nicht lesen) : nur die 4 Schlüssel.
create or replace function public.app_state_datei_vorkommen_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste constant text[] := array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                                   'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte'];
begin
  if tg_op in ('UPDATE', 'DELETE') and old.key = any(v_liste) then
    perform public.app_state_datei_vorkommen_bauen(old.key);
  end if;
  if tg_op = 'INSERT' and new.key = any(v_liste) then
    perform public.app_state_datei_vorkommen_bauen(new.key);
  elsif tg_op = 'UPDATE' and new.key is distinct from old.key and new.key = any(v_liste) then
    perform public.app_state_datei_vorkommen_bauen(new.key);
  end if;
  return null;
end;
$$;

revoke all on function public.app_state_datei_vorkommen_trg() from public, anon, authenticated;

drop trigger if exists trg_99_app_state_datei_vorkommen on public.app_state;
create trigger trg_99_app_state_datei_vorkommen
  after insert or update or delete on public.app_state
  for each row
  execute function public.app_state_datei_vorkommen_trg();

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
  if not found or not v_wert_da then return false; end if;
  if not exists (select 1 from public.app_state_datei_vorkommen_stand v
                  where v.quelle = p_quelle and v.version is not distinct from v_version
                    and v.am is not distinct from v_am and v.laenge = v_laenge) then
    return null;   -- kein passender Stand : unbekannt
  end if;
  return exists (select 1 from public.app_state_datei_vorkommen v where v.quelle = p_quelle and v.segment = p_id);
end;
$$;
revoke all on function public.app_state_datei_kommt_vor(text, text) from public, anon;
grant execute on function public.app_state_datei_kommt_vor(text, text) to authenticated, service_role;

-- die heutigen Blobs einlesen
select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte']) k;

-- die zwei Richter : geltender Körper, nur das Lesen des Blobs hinter app_state_datei_kommt_vor
create or replace function public.app_state_datei_gesundheit(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_text text;
  v_wert jsonb;
  v_e    jsonb;
  v_doc  text;
  v_vw   jsonb;
  v_d    jsonb;
  v_kat  text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#gesundheitsdateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);

  -- AU / Attest
  -- 421910 : der Blob wird nur gelesen, wenn die Id darin vorkommen KANN (sonst wäre strpos = 0)
  if coalesce(public.app_state_datei_kommt_vor(v_vor || 'state:antraege', v_id), true) then
    select a.value into v_text from public.app_state a where a.key = v_vor || 'state:antraege';
  else
    v_text := null;
  end if;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert) = 'array' then
      select e into v_e from jsonb_array_elements(v_wert) e
       where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id and e ->> 'typ' = 'krank' limit 1;
      if v_e is not null then
        -- coalesce : un NULL (compte sans nom) retomberait sur « else true ».
        return coalesce(public.app_state_lese_recht(v_perm)
            or (nullif(v_e ->> 'maId', '') is not null and v_e ->> 'maId' = any(public.app_state_eigene_ids()))
            or (nullif(v_e ->> 'maId', '') is null
                and public.app_state_ma_namensschluessel(v_e ->> 'name')
                    = public.app_state_ma_namensschluessel(public.app_state_eigener_name())), false);
      end if;
    end if;
  end if;

  -- Verwaltung : document médical
  -- 421910 : der Blob wird nur gelesen, wenn die Id darin vorkommen KANN (sonst wäre strpos = 0)
  if coalesce(public.app_state_datei_kommt_vor(v_vor || 'state:personalakte', v_id), true) then
    select a.value into v_text from public.app_state a where a.key = v_vor || 'state:personalakte';
  else
    v_text := null;
  end if;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_wert -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        begin
          select a.value::jsonb into v_vw from public.app_state a where a.key = v_vor || 'state:verwaltung';
        exception when others then v_vw := null; end;
        select x into v_d from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array'
                                                          then v_vw -> 'maDokumente' else '[]' end) x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc limit 1;
        select t ->> 'kategorie' into v_kat from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array'
                                                                         then v_vw -> 'dokumentTypen' else '[]' end) t
         where jsonb_typeof(t) = 'object' and t ->> 'id' = v_d ->> 'typId' limit 1;
        if v_kat is null or v_kat = 'medizinisch' then
          return coalesce((public.app_state_lese_recht(v_perm) and public.authorize('personal.select'))
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
      end if;
    end if;
  end if;
  return null;
end;
$function$;

create or replace function public.app_state_datei_urteil(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_wert jsonb;
  v_text text;
  v_maid text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#lohndateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);
  -- Par ligne file: lue : on ne décode le JSON que si l'id y figure en texte.
  -- 421910 : der Blob wird nur gelesen, wenn die Id darin vorkommen KANN (sonst wäre strpos = 0)
  if coalesce(public.app_state_datei_kommt_vor(v_vor || 'state:lohn', v_id), true) then
    select a.value into v_text from public.app_state a where a.key = v_vor || 'state:lohn';
  else
    v_text := null;
  end if;
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert) = 'array' then
    select e ->> 'maId' into v_maid from jsonb_array_elements(v_wert) e
     where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id limit 1;
    if found then
      return public.app_state_lese_recht(v_perm)
          or (v_maid is not null and v_maid = any(public.app_state_eigene_ids()));
    end if;
  end if;
  -- 421910 : der Blob wird nur gelesen, wenn die Id darin vorkommen KANN (sonst wäre strpos = 0)
  if coalesce(public.app_state_datei_kommt_vor(v_vor || 'state:dokumentationen', v_id), true) then
    select a.value into v_text from public.app_state a where a.key = v_vor || 'state:dokumentationen';
  else
    v_text := null;
  end if;
  v_wert := null;
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
  end if;
  if jsonb_typeof(v_wert -> 'eintraege') = 'array' and exists (
       select 1 from jsonb_array_elements(v_wert -> 'eintraege') e
        where jsonb_typeof(e) = 'object' and e ->> 'dateiId' = v_id
          and (e ->> 'abteilungId' = 'lohn' or lower(coalesce(e ->> 'betraege', '')) = 'true'
               -- L-D9 (lohn-droits) : l'ancienne forme, d'avant le drapeau (R33 27.10), d'une
               -- Mitarbeiter-Chronik ou d'un Unternehmensbuch : on ne sait pas, on ferme
               or (e ->> 'abteilungId' in ('mitarbeiter', 'unternehmen') and not (e ? 'betraege')))
          and coalesce(e ->> 'variante', '') <> 'ohneBetraege') then
    return public.app_state_lese_recht(v_perm);
  end if;
  return null;
end;
$function$;

