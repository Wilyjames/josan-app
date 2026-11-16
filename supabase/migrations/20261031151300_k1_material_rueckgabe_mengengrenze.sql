-- =============================================================================
-- K1-BAU-MAT3 · 31.10.2026 — Push 2b (Deploy, Pflicht ; A2 des K4-Prüfers) :
-- DIE MENGENGRENZE AM SERVER. 20261031151000/151100/151200 bleiben unverändert.
--
-- (1) public.material_rueckgabe_rest(wert, artikel, baustelle, maId, maName) :
--     was ein MA von einer Position (Artikel × Baustelle) noch zurückgeben
--     kann = min( sein Saldo, was dort insgesamt draußen ist ) − was von ihm
--     dort schon « in Prüfung » liegt. Saldo aus bewegungen wie meinMaterial
--     (logic.js) : ausgabe an ihn (empfaenger = Name oder empfaengerId = maId)
--     minus rueckgabe/verlust/schaden durch ihn (wer = Name) ; draußen =
--     ausgabe − rueckgabe/verlust/schaden der Position, gleich wer. Die Namen
--     vergleicht normName (klein, Leerraum zusammengefasst). Bewusst eine
--     OBERGRENZE : die feinere Verteilung (traegerAnteile, QR-Einheiten) prüft
--     der Client weiter ; der Server lässt nie mehr durch als diese Grenze.
-- (2) material_rueckgabe_einreichen : prüft (1) unter dem vorhandenen
--     « for update » — zwei gleichzeitige Rückgaben 3 + 3 auf 4 ausgegebene :
--     genau eine wird angenommen.
-- (3) Freigabe (rueckgabeEntscheiden schreibt den ganzen Schlüssel) : der
--     Trigger trg_16_material_freigabe_grenze prüft jede Rückgabe, die in
--     dieser Schreibung von « pruefung » auf « akzeptiert » geht : je Position
--     darf die Summe nicht über dem liegen, was VOR der Schreibung dort
--     draußen war — derselbe Riegel wie im Client (« Material wurde bereits
--     zurückgebucht — Rückgabe bitte ablehnen »), jetzt auch am Server.
--     ENTSCHIEDEN : bei der Freigabe nur die Positionssumme, nicht der Saldo
--     je MA (Grund : der Client prüft den Träger mit traegerBestand und lässt
--     ihn bei unklarer Zuordnung offen ; eine strengere Server-Regel könnte
--     eine heute gültige Freigabe sperren). service_role bleibt unberührt.
--
-- Rechte unverändert : kein neues Recht, keine Rolle, keine Tabelle, keine Daten.
-- ROLLBACK : drop trigger trg_16_material_freigabe_grenze on public.app_state ;
--   drop function public.material_freigabe_grenze() ; den Körper der Tür aus
--   20261031151200 erneut einspielen ; drop function public.material_rueckgabe_rest(jsonb, text, text, text, text).
-- Bank : src/__tests__/k1/material-rueckgabe-grenzen-pglite.test.js (ⓙ–ⓜ).
-- =============================================================================
create or replace function public.material_name_norm(p text)
returns text
language sql
immutable
as $$ select lower(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g')) $$;

create or replace function public.material_rueckgabe_rest(p_voll jsonb, p_artikel text, p_baustelle text, p_ma_id text, p_ma_name text)
returns numeric
language sql
stable
set search_path to 'public', 'pg_temp'
as $$
  with b as (
    select x, coalesce(case when (x ->> 'menge') ~ '^-?[0-9]+(\.[0-9]+)?$' then (x ->> 'menge')::numeric end, 0) as m
      from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'bewegungen') = 'array' then p_voll -> 'bewegungen' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and x ->> 'artikelId' = p_artikel
       and public.material_name_norm(coalesce(nullif(btrim(x ->> 'baustelle'), ''), '—')) = public.material_name_norm(p_baustelle)
  ), s as (
    select
      coalesce(sum(case when x ->> 'typ' = 'ausgabe' then m when x ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -m else 0 end), 0) as draussen,
      coalesce(sum(case when x ->> 'typ' = 'ausgabe'
                         and (public.material_name_norm(x ->> 'empfaenger') = public.material_name_norm(p_ma_name)
                              or (nullif(btrim(coalesce(p_ma_id, '')), '') is not null and x ->> 'empfaengerId' = btrim(p_ma_id))) then m
                        when x ->> 'typ' in ('rueckgabe', 'verlust', 'schaden')
                         and public.material_name_norm(x ->> 'wer') = public.material_name_norm(p_ma_name) then -m
                        else 0 end), 0) as saldo
      from b
  ), p as (
    select coalesce(sum(coalesce(case when (r ->> 'menge') ~ '^-?[0-9]+(\.[0-9]+)?$' then (r ->> 'menge')::numeric end, 0)), 0) as offen
      from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'rueckgaben') = 'array' then p_voll -> 'rueckgaben' else '[]'::jsonb end) r
     where jsonb_typeof(r) = 'object' and r ->> 'status' = 'pruefung' and r ->> 'artikelId' = p_artikel
       and public.material_name_norm(r ->> 'baustelle') = public.material_name_norm(p_baustelle)
       and public.material_name_norm(r ->> 'maName') = public.material_name_norm(p_ma_name)
       and (nullif(btrim(coalesce(p_ma_id, '')), '') is null or nullif(btrim(coalesce(r ->> 'maId', '')), '') is null or r ->> 'maId' = btrim(p_ma_id))
  )
  select greatest(0, least(greatest(s.saldo, 0), greatest(s.draussen, 0)) - p.offen) from s, p
$$;
revoke all on function public.material_rueckgabe_rest(jsonb, text, text, text, text) from public, anon;
comment on function public.material_rueckgabe_rest(jsonb, text, text, text, text) is
  'K1-BAU-MAT3 31.10.2026 (Push 2b) : was ein MA von Artikel × Baustelle noch zurückgeben kann — min(Saldo aus bewegungen, draußen an der Position) minus seine Rückgaben in Prüfung. Obergrenze für material_rueckgabe_einreichen.';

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
  'K1-MATERIAL-FIX 31.10.2026 (+ 20261031151100 Grenzen, + 20261031151200 createdAt/Name/Journal vom Server, + 20261031151300 Mengengrenze) : hängt genau eine Rückgabe (status pruefung, idempotent je id) an state:material.rueckgaben, ohne den ganzen Schlüssel vom Gerät zu schreiben. Grenzen : menge endlich, 0 < menge ≤ 100000 ; Rückgabe < 8192 Zeichen, notiz ≤ 2000 ; Journal-Urheber, maId, ts vom Server ; MA : maName = eigener Name. Rechte unverändert : MA nur eigene (danach trg_15), sonst app_state_schreibbar(state:material).';

revoke all on function public.material_rueckgabe_einreichen(jsonb, jsonb) from public, anon;
grant execute on function public.material_rueckgabe_einreichen(jsonb, jsonb) to authenticated;


-- (3) Freigabe : die Positionssumme der in DIESER Schreibung freigegebenen Rückgaben
create or replace function public.material_freigabe_grenze()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  neu jsonb; alt jsonb := null; z record;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' or jsonb_typeof(neu -> 'rueckgaben') <> 'array' then return new; end if;
  -- der gespeicherte Wert (das Upsert des Clients kommt zuerst als INSERT, ohne OLD)
  begin select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null; end;
  if alt is null or jsonb_typeof(alt) <> 'object' or jsonb_typeof(alt -> 'rueckgaben') <> 'array' then return new; end if;
  for z in
    with frei as (
      select n ->> 'artikelId' as artikel, public.material_name_norm(n ->> 'baustelle') as bs, min(n ->> 'baustelle') as baustelle,
             sum(coalesce(case when (n ->> 'menge') ~ '^-?[0-9]+(\.[0-9]+)?$' then (n ->> 'menge')::numeric end, 0)) as menge
        from jsonb_array_elements(neu -> 'rueckgaben') n
        join jsonb_array_elements(alt -> 'rueckgaben') a on jsonb_typeof(a) = 'object' and a ->> 'id' = n ->> 'id'
       where jsonb_typeof(n) = 'object' and n ->> 'status' = 'akzeptiert' and a ->> 'status' = 'pruefung'
       group by 1, 2
    )
    select f.artikel, f.baustelle, f.menge,
           (select coalesce(sum(case when x ->> 'typ' = 'ausgabe' then 1 else -1 end
                                * coalesce(case when (x ->> 'menge') ~ '^-?[0-9]+(\.[0-9]+)?$' then (x ->> 'menge')::numeric end, 0)), 0)
              from jsonb_array_elements(case when jsonb_typeof(alt -> 'bewegungen') = 'array' then alt -> 'bewegungen' else '[]'::jsonb end) x
             where jsonb_typeof(x) = 'object' and x ->> 'artikelId' = f.artikel
               and x ->> 'typ' in ('ausgabe', 'rueckgabe', 'verlust', 'schaden')
               and public.material_name_norm(coalesce(nullif(btrim(x ->> 'baustelle'), ''), '—')) = f.bs) as draussen
      from frei f
  loop
    if z.menge > greatest(z.draussen, 0) then
      raise exception using errcode = '23514',
        message = 'Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen',
        detail = format('%s · %s : freigegeben %s, draußen %s', z.artikel, z.baustelle, z.menge, greatest(z.draussen, 0));
    end if;
  end loop;
  return new;
end
$$;
revoke all on function public.material_freigabe_grenze() from public, anon;
comment on function public.material_freigabe_grenze() is
  'K1-BAU-MAT3 31.10.2026 (Push 2b) : eine Freigabe (pruefung → akzeptiert) in state:material darf je Artikel × Baustelle nicht mehr freigeben, als vor der Schreibung dort draußen war. Client-Riegel : rueckgabeEntscheiden (material/repository.js).';

drop trigger if exists trg_16_material_freigabe_grenze on public.app_state;
create trigger trg_16_material_freigabe_grenze
  before insert or update on public.app_state
  for each row when (new.key in ('state:material', 'demo:state:material'))
  execute function public.material_freigabe_grenze();
