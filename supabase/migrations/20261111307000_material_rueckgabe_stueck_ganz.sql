-- ============================================================
--  20261111307000 · CORRECTIFS G3 · PARCOURS 004 (P004-01) — UNE PIÈCE SE REND ENTIÈRE.
--
--  LA FAUTE. Un Mitarbeiter dépose une Rückgabe de « 5,5 » Absperrgitter (unité Stk) : la porte
--  material_rueckgabe_einreichen l'accepte ; acceptée par le Lager, il resterait 0,5 pièce à son nom.
--  Le client refuse déjà (repository.js, rueckgabeEinreichen : « Stückzahl muss eine ganze Zahl sein ») ;
--  cette migration pose la MÊME garde à la porte serveur.
--
--  CE QUI CHANGE. La fonction est redéfinie depuis sa DERNIÈRE définition (20261031151300), copiée
--  mot pour mot : même signature, SECURITY DEFINER, search_path, grants, et toutes ses gardes. UNE
--  garde s'ajoute, après la lecture de l'article : quantité non entière + unité « Stück » → 22023.
--  Une longueur (Meter, m, lfm …) garde ses décimales. AUCUNE donnée existante n'est touchée.
--
--  INTERRUPTEUR (AUS par défaut — sans lui, la fonction se comporte exactement comme avant) :
--      app_config.read_from["material_stueck_ganz"] = "an"   (genau « an » ; jeder andere Wert = AUS)
--    bascule :  update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material_stueck_ganz":"an"}'::jsonb where key = 'read_from';
--    retour  :  update public.app_config set value = value - 'material_stueck_ganz' where key = 'read_from';
--  Runbook : docs/schalter/material-stueck-ganz.md. Banc : src/__tests__/corr-g3-divers-1111/p004-01-stueck-ganz-pglite.test.js.
--
--  ORDRE. Le code client part AVANT : il refuse déjà la demi-pièce et lit le 22023 de la porte comme
--  n'importe quel autre refus (message allemand affiché tel quel). Idempotente (create or replace).
-- ============================================================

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
  v_aid   text;
  v_rest  numeric;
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
    -- 1b/2 : nie der Name vom Gerät
    v_wer := coalesce(v_name, 'MA ' || coalesce(v_akte.ma_id, nullif(btrim(coalesce(p_rueckgabe ->> 'maId', '')), ''), auth.uid()::text));
  elsif not public.app_state_schreibbar('state:material') then
    raise exception 'Keine Berechtigung für state:material' using errcode = '42501';
  else
    select nullif(btrim(coalesce(p.name, p.email, '')), '') into v_wer from public.profiles p where p.id = auth.uid();
    v_wer := coalesce(v_wer, 'Konto ' || auth.uid()::text);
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

  -- P004-01 (11.11.2026) : EINE STÜCKZAHL IST GANZ. Nur bei Schalter « ein » ; eine Länge (Meter …) behält ihre Dezimalen.
  -- Einheit wie im Client (logic.js normEinheit) : leer / Stk / Stück / Stueck / St = Stück.
  if v_menge <> trunc(v_menge)
     and lower(btrim(coalesce(v_art ->> 'einheit', ''))) in ('', 'stk', 'stück', 'stueck', 'st')
     and coalesce((select c.value ->> 'material_stueck_ganz' = 'an' from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false) then
    raise exception 'Stückzahl muss eine ganze Zahl sein' using errcode = '22023';
  end if;

  -- nur die Felder des Einreichens, Status immer « pruefung »
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu
    from jsonb_each(p_rueckgabe) e
   where e.key in ('id', 'artikelId', 'baustelle', 'menge', 'maId', 'maName', 'fotoId', 'fotoName',
                   'einheitNr', 'notiz', 'zustand', 'createdAt');
  v_neu := v_neu || jsonb_build_object('id', v_id, 'menge', v_menge, 'status', 'pruefung',
             'createdAt', v_ts);   -- 1b/1 : die Zeit des Servers, nie die des Geräts
  if v_ma then
    v_neu := v_neu || jsonb_build_object('maName', v_wer)
             || case when v_akte.ma_id is not null and nullif(btrim(coalesce(p_rueckgabe ->> 'maId', '')), '') is null
                     then jsonb_build_object('maId', v_akte.ma_id) else '{}'::jsonb end;
  end if;

  -- 2b : unter dem for update — die Menge in Prüfung (diese + schon eingereichte) darf nicht über dem liegen,
  -- was der MA von dieser Position laut bewegungen noch trägt (und nicht über dem, was dort überhaupt draußen ist).
  v_rest := public.material_rueckgabe_rest(v_voll, v_neu ->> 'artikelId', v_neu ->> 'baustelle', v_neu ->> 'maId', v_neu ->> 'maName');
  if v_menge > v_rest then
    raise exception 'Rückgabemenge ist höher als die noch zugeordnete Menge' using errcode = '22023',
      detail = format('noch offen %s, eingereicht %s', v_rest, v_menge);
  end if;

  v_voll := v_voll || jsonb_build_object('rueckgaben', v_liste || jsonb_build_array(v_neu));
  if jsonb_typeof(p_audit) = 'object' then
    -- M3 : was die Zeile über Urheber, Zeit und Gegenstand sagt, setzt der Server
    -- 1b/3 : nur die id kommt vom Gerät (Text, ≤ 64 Zeichen, noch nicht im Journal) ; sonst eine neue
    v_aid := nullif(btrim(coalesce(case when jsonb_typeof(p_audit -> 'id') = 'string' then p_audit ->> 'id' end, '')), '');
    if v_aid is null or length(v_aid) > 64
       or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_voll -> 'audit') = 'array' then v_voll -> 'audit' else '[]'::jsonb end) x
                   where jsonb_typeof(x) = 'object' and x ->> 'id' = v_aid) then
      v_aid := 'a-' || gen_random_uuid()::text;
    end if;
    v_audit := jsonb_build_object(
      'id', v_aid, 'aktion', 'rueckgabe_eingereicht', 'zielId', v_id,
      'kategorie', v_art -> 'kategorie', 'einheitNr', v_neu -> 'einheitNr', 'zustand', v_neu -> 'zustand', 'fotoName', v_neu -> 'fotoName',
      'vorher', jsonb_build_object('status', 'bei Mitarbeiter'), 'nachher', jsonb_build_object('status', 'Rückgabe in Prüfung'),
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
  'K1-MATERIAL-FIX 31.10.2026 (+ 20261031151100 Grenzen, + 20261031151200 createdAt/Name/Journal vom Server, + 20261031151300 Mengengrenze, + 20261111307000 Stückzahl ganz hinter Schalter read_from[material_stueck_ganz]) : hängt genau eine Rückgabe (status pruefung, idempotent je id) an state:material.rueckgaben, ohne den ganzen Schlüssel vom Gerät zu schreiben. Grenzen : menge endlich, 0 < menge ≤ 100000 ; Rückgabe < 8192 Zeichen, notiz ≤ 2000 ; Journal-Urheber, maId, ts vom Server ; MA : maName = eigener Name. Rechte unverändert : MA nur eigene (danach trg_15), sonst app_state_schreibbar(state:material).';

revoke all on function public.material_rueckgabe_einreichen(jsonb, jsonb) from public, anon;
grant execute on function public.material_rueckgabe_einreichen(jsonb, jsonb) to authenticated;
