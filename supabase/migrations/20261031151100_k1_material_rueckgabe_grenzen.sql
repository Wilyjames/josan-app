-- =============================================================================
-- K1-BAU-MAT3 · 31.10.2026 — Auflagen M3 + L1 aus dem Deploy-Review zu
-- fix/material-rueckgabe-pruefung @ 4b1c9afed (GRÜN mit Auflage, 11:03Z) und
-- A1 des K4-Prüfers (#43 6542493695).
--
-- 20261031151000 bleibt unverändert. Diese Folge-Migration ersetzt nur den
-- Körper von public.material_rueckgabe_einreichen(jsonb, jsonb) :
--
--   M3 · menge : endlich (kein NaN, kein ±Infinity), > 0 und ≤ 100000.
--        Grund für 100000 : ein Bestand im Lager wird in Stück/Meter/Liter
--        gezählt ; 100000 liegt um Größenordnungen über jeder Ausgabe an einen
--        Mitarbeiter und weit unter jedem Wert, der Summen oder Anzeigen sprengt
--        (1e9, 1e308). Die echte Grenze « nicht mehr als noch zugeordnet » prüft
--        der Client und erneut die Freigabe (rueckgabeEntscheiden).
--      · length(p_rueckgabe::text) < 8192 ; notiz ≤ 2000 Zeichen ;
--        p_audit::text < 16384 (die Journal-Zeile trägt die Rückgabe in « daten »
--        ein zweites Mal).
--      · p_audit : wer, maId, ts (und aktion, zielId, menge, baustelle,
--        artikelId, notiz, daten) setzt der Server — übergebene Werte gelten
--        nicht. wer = eigener Name der Sitzung, ts = now().
--   L1 · MA-Sitzung : maName der Rückgabe = der eigene Name (Stammdaten-Akte,
--        sonst Mitarbeiter-Tabelle, sonst Profil) ; eine leere maId wird die
--        eigene. Eine FREMDE maId bleibt 42501 (wie bisher) — jetzt von der Tür
--        selbst, nicht erst von trg_15 (A3 des Prüfers).
--
-- RECHTE UNVERÄNDERT : derselbe Weg (MA nur eigene, danach trg_15 ; sonst
-- app_state_schreibbar('state:material')). Kein neues Recht, keine Tabelle,
-- keine Rolle, keine Daten.
--
-- ROLLBACK : den Körper aus 20261031151000 erneut einspielen.
-- Bank : src/__tests__/k1/material-rueckgabe-grenzen-pglite.test.js.
-- =============================================================================
create or replace function public.material_rueckgabe_einreichen(p_rueckgabe jsonb, p_audit jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row   record;
  v_voll  jsonb;
  v_id    text;
  v_menge numeric;
  v_neu   jsonb;
  v_audit jsonb;
  v_liste jsonb;
  v_ma    boolean;
  v_akte  record;
  v_name  text;
  v_wer   text;
  v_sd    jsonb;
  v_art   jsonb;
  v_ts    text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  if auth.uid() is null then
    raise exception 'material_rueckgabe_einreichen : pas de session' using errcode = '42501';
  end if;
  if jsonb_typeof(p_rueckgabe) is distinct from 'object' then
    raise exception 'Rückgabe fehlt' using errcode = '22023';
  end if;
  -- M3 : Größe zuerst, vor jeder weiteren Arbeit
  if length(p_rueckgabe::text) >= 8192 then
    raise exception 'Rückgabe zu groß' using errcode = '22023';
  end if;
  if p_audit is not null and length(p_audit::text) >= 16384 then
    raise exception 'Journal-Zeile zu groß' using errcode = '22023';
  end if;
  if jsonb_typeof(p_rueckgabe -> 'notiz') = 'string' and length(p_rueckgabe ->> 'notiz') > 2000 then
    raise exception 'Notiz zu lang (höchstens 2000 Zeichen)' using errcode = '22023';
  end if;
  v_id := nullif(btrim(coalesce(p_rueckgabe ->> 'id', '')), '');
  if v_id is null then raise exception 'Rückgabe ohne id' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'artikelId', '')), '') is null then
    raise exception 'Artikel nicht gefunden' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'baustelle', '')), '') is null then
    raise exception 'Baustelle wählen' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'maName', '')), '') is null then
    raise exception 'Mitarbeiter fehlt' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_rueckgabe ->> 'fotoId', '')), '') is null then
    raise exception 'Foto der Rückgabe ist Pflicht' using errcode = '22023'; end if;
  begin v_menge := (p_rueckgabe ->> 'menge')::numeric; exception when others then v_menge := null; end;
  -- M3 : NaN, ±Infinity und Übergröße fallen ; NaN zuerst (NaN gilt in Postgres als größer als jede Zahl)
  if v_menge is null or v_menge = 'NaN'::numeric or v_menge in ('Infinity'::numeric, '-Infinity'::numeric) or v_menge <= 0 then
    raise exception 'Menge muss größer 0 sein' using errcode = '22023'; end if;
  if v_menge > 100000 then
    raise exception 'Menge zu groß (höchstens 100000)' using errcode = '22023'; end if;

  -- Wer darf : der MA nur für sich ; jede andere Sitzung mit dem Schreibrecht des Schlüssels.
  v_ma := public.app_state_ma_sitzung();
  if v_ma then
    select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
    if nullif(btrim(coalesce(p_rueckgabe ->> 'maId', '')), '') is not null then
      -- eine angegebene maId muss eine eigene sein (A3 : die Tür sagt dasselbe wie trg_15)
      if not (btrim(p_rueckgabe ->> 'maId') = any (public.app_state_eigene_ids())) then
        raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht nur eigene Rückgaben ein' using errcode = '42501';
      end if;
    elsif not (coalesce(lower(btrim(p_rueckgabe ->> 'maName')) = public.app_state_eigener_name(), false)
               or coalesce(public.app_state_ma_namensschluessel(p_rueckgabe ->> 'maName') = v_akte.ma_name, false)) then
      -- ohne maId : nur der eigene Name (Profil/Mitarbeiter oder Stammdaten-Akte) ; ein unbekannter Name fällt hier, nicht erst bei trg_15
      raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht nur eigene Rückgaben ein' using errcode = '42501';
    end if;
    -- L1 : der eigene Name, nie der übergebene
    begin
      select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
    exception when others then v_sd := null;
    end;
    if v_akte.ma_id is not null and jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then
      select nullif(btrim(e ->> 'name'), '') into v_name from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = v_akte.ma_id limit 1;
    end if;
    if v_name is null then
      select nullif(btrim(coalesce(m.name, p.name, '')), '') into v_name
        from public.profiles p
        left join public.mitarbeiter m
          on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id), public.ma_von_name(p.name))
       where p.id = auth.uid() limit 1;
    end if;
    v_wer := coalesce(v_name, btrim(p_rueckgabe ->> 'maName'));
  elsif not public.app_state_schreibbar('state:material') then
    raise exception 'Keine Berechtigung für state:material' using errcode = '42501';
  else
    select nullif(btrim(coalesce(p.name, p.email, '')), '') into v_wer from public.profiles p where p.id = auth.uid();
  end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:material' for update;
  if not found then raise exception 'state:material fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'state:material illisible au serveur' using errcode = '22023';
  end;
  v_liste := case when jsonb_typeof(v_voll -> 'rueckgaben') = 'array' then v_voll -> 'rueckgaben' else '[]'::jsonb end;

  -- idempotent : dieselbe Rückgabe ein zweites Mal ändert nichts
  if exists (select 1 from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' and x ->> 'id' = v_id) then
    return jsonb_build_object('ok', true, 'schon', true, 'id', v_id, 'version', v_row.version);
  end if;
  select a into v_art from jsonb_array_elements(case when jsonb_typeof(v_voll -> 'inventar') = 'array'
                                                     then v_voll -> 'inventar' else '[]'::jsonb end) a
   where jsonb_typeof(a) = 'object' and a ->> 'id' = p_rueckgabe ->> 'artikelId' limit 1;
  if v_art is null then
    raise exception 'Artikel nicht gefunden' using errcode = '22023';
  end if;

  -- nur die Felder des Einreichens, Status immer « pruefung »
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu
    from jsonb_each(p_rueckgabe) e
   where e.key in ('id', 'artikelId', 'baustelle', 'menge', 'maId', 'maName', 'fotoId', 'fotoName',
                   'einheitNr', 'notiz', 'zustand', 'createdAt');
  v_neu := v_neu || jsonb_build_object('id', v_id, 'menge', v_menge, 'status', 'pruefung',
             'createdAt', coalesce(nullif(p_rueckgabe ->> 'createdAt', ''), v_ts));
  if v_ma then
    v_neu := v_neu || jsonb_build_object('maName', v_wer)
             || case when v_akte.ma_id is not null and nullif(btrim(coalesce(p_rueckgabe ->> 'maId', '')), '') is null
                     then jsonb_build_object('maId', v_akte.ma_id) else '{}'::jsonb end;
  end if;

  v_voll := v_voll || jsonb_build_object('rueckgaben', v_liste || jsonb_build_array(v_neu));
  if jsonb_typeof(p_audit) = 'object' then
    -- M3 : was die Zeile über Urheber, Zeit und Gegenstand sagt, setzt der Server
    v_audit := p_audit || jsonb_build_object(
      'aktion', 'rueckgabe_eingereicht', 'zielId', v_id,
      'wer', v_wer, 'maId', v_neu -> 'maId', 'ts', v_ts,
      'artikelId', v_neu -> 'artikelId', 'artikel', v_art -> 'name', 'baustelle', v_neu -> 'baustelle',
      'menge', v_neu -> 'menge', 'notiz', v_neu -> 'notiz', 'fotoId', v_neu -> 'fotoId',
      'daten', v_neu || jsonb_build_object('artikelName', v_art -> 'name', 'einheit', coalesce(v_art -> 'einheit', '"Stück"'::jsonb)));
    v_voll := v_voll || jsonb_build_object('audit',
      (case when jsonb_typeof(v_voll -> 'audit') = 'array' then v_voll -> 'audit' else '[]'::jsonb end) || jsonb_build_array(v_audit));
  end if;

  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  return jsonb_build_object('ok', true, 'schon', false, 'id', v_id, 'version', coalesce(v_row.version, 0) + 1);
end;
$$;

comment on function public.material_rueckgabe_einreichen(jsonb, jsonb) is
  'K1-MATERIAL-FIX 31.10.2026 (+ 20261031151100 Grenzen) : hängt genau eine Rückgabe (status pruefung, idempotent je id) an state:material.rueckgaben, ohne den ganzen Schlüssel vom Gerät zu schreiben. Grenzen : menge endlich, 0 < menge ≤ 100000 ; Rückgabe < 8192 Zeichen, notiz ≤ 2000 ; Journal-Urheber, maId, ts vom Server ; MA : maName = eigener Name. Rechte unverändert : MA nur eigene (danach trg_15), sonst app_state_schreibbar(state:material).';

revoke all on function public.material_rueckgabe_einreichen(jsonb, jsonb) from public, anon;
grant execute on function public.material_rueckgabe_einreichen(jsonb, jsonb) to authenticated;
