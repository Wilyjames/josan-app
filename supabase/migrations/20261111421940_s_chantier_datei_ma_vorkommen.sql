-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-24 (dat-05, Teil Mitarbeiter ; Entscheidung
-- M2.chef-serveur 12:40Z). Folgt 20261111421920.
-- =============================================================================
-- BEFUND : app_state_ma_lese_datei (Richter einer Datei für den Mitarbeiter) entschlüsselt
--  state:antraege und state:personalakte FÜR JEDEN SCHLÜSSEL als jsonb, ohne Vorfilter.
--  Banc (pglite, 60 Schlüssel file:, Blobs 2,7 Mo) : 873 ms, davon ~550 ms diese Entschlüsselung.
-- WAS (gleiche Urteile, kein Schalter) :
--  · app_state_datei_segmente bekommt zwei Spalten :
--      echappements : der Blob enthält \u oder \/ (dann kann eine Id als jsonb-Wert darin
--                     stehen, ohne im Text als "id" zu erscheinen) ;
--      json_ok      : der Blob lässt sich als jsonb lesen (sonst wirft der Richter heute
--                     eine Ausnahme, die den ganzen Block überspringt — das bleibt so).
--    Beide beim Bau gesetzt ; die heutigen Blobs werden neu gebaut.
--  · app_state_datei_kommt_vor_wert(quelle, id) : wie app_state_datei_kommt_vor, aber null
--    (= unbekannt → Blob lesen wie heute), wenn echappements, nicht json_ok, ein Stand von
--    vor 421940 (Spalten null) oder die Id ", \ oder ein Steuerzeichen enthält. Ohne diese
--    Fälle gilt GENAU : ein jsonb-Textwert = id ⇔ "id" steht im Text ⇒ id ∈ segmente.
--  · app_state_ma_lese_datei : derselbe Körper, nur die Entschlüsselung von state:antraege
--    und state:personalakte hinter coalesce(kommt_vor_wert, true) ; sonst v_j := null
--    (= heute : keine Übereinstimmung).
-- NICHT HIER : app_state_ma_datei (LN, Qualis, ~269 ms im Banc) — nur notiert.
-- RECHTE : unverändert. SPERRE : kurz (alter table). REJOUABLE : ja.
-- ROLLBACK : app_state_ma_lese_datei aus der Migration davor ; drop function
--  app_state_datei_kommt_vor_wert(text, text) ; die zwei Spalten bleiben harmlos.
-- Bank : src/__tests__/m2-s-chantier/datei-ma-vorkommen-pglite.test.js
-- =============================================================================

alter table public.app_state_datei_segmente add column if not exists echappements boolean;
alter table public.app_state_datei_segmente add column if not exists json_ok boolean;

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
revoke all on function public.app_state_datei_kommt_vor_wert(text, text) from public, anon;
grant execute on function public.app_state_datei_kommt_vor_wert(text, text) to authenticated, service_role;

select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte']) k;

-- der Richter des Mitarbeiters : geltender Körper, nur die zwei Entschlüsselungen hinter dem Vorfilter
create or replace function public.app_state_ma_lese_datei(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_akte record;
  v_neu  boolean;
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_j    jsonb;
  v_doc  text;
begin
  if v_gk not like 'file:%' then return false; end if;
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil = auth.uid()) then
    return true;
  end if;
  if v_gk like 'file:dokp-%' and public.c15_e16_dokp_beteiligt(p_key) then return true; end if;
  -- une pièce NEUVE (ni ligne KV, ni objet du bucket) : rien à lire, et son dépôt doit passer
  -- (WITH CHECK du bucket kv-dateien, qui juge avant que la garde n'inscrive l'auteur).
  if not exists (select 1 from public.app_state a where a.key = p_key) then
    if to_regclass('storage.objects') is null then return true; end if;
    execute 'select not exists (select 1 from storage.objects o where o.name = $1)' into v_neu using p_key;
    if v_neu then return true; end if;
  end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  -- ses LN, ses Qualis, ses Anträge : la même règle que l'écriture (sans rien écrire : p_neu_zeile = false).
  if (v_akte.ma_id is not null or v_akte.ma_name is not null)
     and public.app_state_ma_datei(p_key, false, v_akte.ma_id, v_akte.ma_name) is null then
    return true;
  end if;
  -- son Antrag (AU, Urlaub…) au nom de son compte ; ses pièces de Personalakte (tous types).
  v_id := substr(v_gk, length('file:') + 1);
  begin
    -- 421940 : der Blob wird nur entschlüsselt, wenn die Id darin als Wert vorkommen KANN
    if coalesce(public.app_state_datei_kommt_vor_wert(v_vor || 'state:antraege', v_id), true) then
      select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:antraege';
    else
      v_j := null;
    end if;
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id
           and ((nullif(e ->> 'maId', '') is not null and e ->> 'maId' = any(public.app_state_eigene_ids()))
                or public.app_state_ma_namensschluessel(e ->> 'name') = public.app_state_ma_namensschluessel(public.app_state_eigener_name()))) then
      return true;
    end if;
    -- 421940 : der Blob wird nur entschlüsselt, wenn die Id darin als Wert vorkommen KANN
    if coalesce(public.app_state_datei_kommt_vor_wert(v_vor || 'state:personalakte', v_id), true) then
      select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:personalakte';
    else
      v_j := null;
    end if;
    if jsonb_typeof(v_j -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_j -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:verwaltung';
        if jsonb_typeof(v_j -> 'maDokumente') = 'array' and exists (select 1 from jsonb_array_elements(v_j -> 'maDokumente') x
             where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc
               and x ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())) then
          return true;
        end if;
      end if;
    end if;
  exception when others then null;
  end;
  -- sa fiche de paie (state:lohn, maId = lui) / son document médical : les juges des fichiers.
  return coalesce(public.app_state_datei_urteil(p_key), false) or coalesce(public.app_state_datei_gesundheit(p_key), false);
end;
$function$;

