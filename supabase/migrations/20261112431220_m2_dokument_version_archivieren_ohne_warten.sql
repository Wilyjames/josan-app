-- =============================================================================
--  M2 (12.11.2026) — dokument_version_archivieren OHNE WARTEN. HINTER EINEM SCHALTER,
--  STANDARD AUS : die Migration allein ändert nichts (Bank ④ : AUS = Körper von heute).
-- =============================================================================
--  WAS
--   Prod : POST /rpc/dokument_version_archivieren 305 Aufrufe, Mittel 4 349 ms, max 7 994 ms,
--   ein 57014 (statement timeout 8 s). Gemessen (PGlite, 1,9 Mo unkomprimierbar) : die Kosten
--   folgen der ZAHL der Fiches, nicht den Bytes (720 Fiches : ~0,55 s ; 5 000 Fiches : ~2,65 s),
--   davon der Auslöser trg_97_dokumente_kopf_stand (~56 %) und der Plan ×2 (~32 %).
--   Eine einzige Funktion wird neu geschrieben (gleiche Signatur, SECURITY DEFINER,
--   search_path = public, pg_temp ; die Grants bleiben : create or replace). Unter EIN :
--   ① nach den Wachen : « for update nowait » auf die Zeile app_state(p_key) ; hält eine
--     andere Transaktion sie (lock_not_available, 55P03) : {ok:false, grund:'beschaeftigt'},
--     ohne Fehler. Nur lock_not_available wird gefangen.
--   ② dokumente_blob_stand.veraltet für p_key : {ok:false, grund:'nachzug_ausstehend'},
--     OHNE dokumente_vor_ganzer_geste und ohne Nachzug (der Takt um :00 zieht nach). Die Wache
--     von dokumente_vor_ganzer_geste (42501) bleibt, wörtlich übernommen.
--   ③ dokumente_vorversionen_plan EINMAL gelesen (CTE) : Fiche und « unlesbar » aus derselben Lesung.
--   Sonst unverändert : 42501, 22023, kollision, fiche_fehlt, gehalten, unlesbare_fiche,
--   insert dokumente_versionen, Neuschreiben, set_config, Rückgabe.
--   Kein DELETE, kein neuer Grant, kein neuer Auslöser, keine Daten.
--  SCHALTER  read_from["dokumente:archiv_ohne_warten"] = "an" (in der Funktion gelesen)
--   EIN : update public.app_config set value = value || '{"dokumente:archiv_ohne_warten": "an"}'::jsonb where key = 'read_from';
--   AUS : update public.app_config set value = value - 'dokumente:archiv_ohne_warten' where key = 'read_from';
--  ROLLBACK : den Schalter AUS stellen genügt (der AUS-Zweig ist der Körper von heute, Wort
--   für Wort). Vollständig : den Körper von 20261103171100_lotb_dokumente_blob_nachzug.sql
--   (dokument_version_archivieren) erneut abspielen.
--  Fiche : docs/schalter/dokumente-archiv-ohne-warten.md
--  Bank  : src/__tests__/m2-dok-archiv-1112/dok-archiv-ohne-warten-pglite.test.js
-- =============================================================================
do $do$
begin
  if to_regclass('public.dokumente_versionen') is null then
    raise notice 'M2 431220 : dokumente_versionen fehlt in dieser Welt, dokument_version_archivieren unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.dokument_version_archivieren(p_key text, p_id text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $body$
declare
  v_id   text := nullif(btrim(coalesce(p_id, '')), '');
  v_alt  text;
  v_neu  text;
  v_ver  bigint;
  p      record;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  -- M2 431220 : der Schalter, in der Funktion gelesen
  v_ein  boolean := coalesce((select c.value ->> 'dokumente:archiv_ohne_warten'
                                from public.app_config c where c.key = 'read_from'), '') = 'an';
begin
  if not v_ein then
-- ---- AUS : der Körper von 20261103171100, Wort für Wort ----
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_version_archivieren : clé non admise (%)', p_key using errcode = '22023';
  end if;
  -- r3638 : DIE WACHE. Was die Policy dokumente_versionen_schreiben verlangt,
  -- und dass der Aufrufer den Schlüssel selbst schreiben darf.
  if not coalesce(public.authorize('dateien.write'), false)
     or not coalesce(public.app_state_schreibbar(p_key), false) then
    raise exception 'Keine Berechtigung — dokument_version_archivieren verlangt dateien.write und das Schreibrecht auf %', p_key
      using errcode = '42501';
  end if;
  if v_id is null then
    raise exception 'dokument_version_archivieren : fiche sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_version_archivieren : version attendue manquante' using errcode = '22023';
  end if;
  -- LOT B : liegt der Text hinter den Zeilen, wird er zuerst nachgezogen
  p_version := public.dokumente_vor_ganzer_geste(p_key, p_version);

  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');

  select * into p from public.dokumente_vorversionen_plan(p_key) q where q.id = v_id;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'fiche_fehlt', 'id', v_id);
  end if;
  if p.haltegrund is not null then
    return jsonb_build_object('ok', false, 'grund', 'gehalten',
      'id', v_id, 'haltegrund', p.haltegrund);
  end if;
  if exists (select 1 from public.dokumente_vorversionen_plan(p_key) z where z.haltegrund = 'unlesbar') then
    return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche', 'id', v_id);
  end if;

  insert into public.dokumente_versionen as t
    (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
     erstellt_am, geaendert_am, daten_text, kv_version, lauf)
  values (p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
          (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
          p.daten_text, p_version, 'automatisch')
  on conflict (key, id) do update
     set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
         vorgaenger = excluded.vorgaenger, version = excluded.version,
         vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
         erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
         kv_version = excluded.kv_version, lauf = excluded.lauf, ausgelagert_am = now();

  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select e::text as t, o
            from json_array_elements(v_alt::json) with ordinality s(e, o)
           where json_typeof(e) <> 'object' or coalesce(e ->> 'id', '') <> v_id) x;

  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.papierkorb_grund', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'wurzel', p.wurzel,
    'version', v_ver, 'archiviert', 1);
-- ---- Ende AUS ----
  end if;

  -- ---- EIN ----
    if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
      raise exception 'dokument_version_archivieren : clé non admise (%)', p_key using errcode = '22023';
    end if;
    if not coalesce(public.authorize('dateien.write'), false)
       or not coalesce(public.app_state_schreibbar(p_key), false) then
      raise exception 'Keine Berechtigung — dokument_version_archivieren verlangt dateien.write und das Schreibrecht auf %', p_key
        using errcode = '42501';
    end if;
    if v_id is null then
      raise exception 'dokument_version_archivieren : fiche sans id' using errcode = '22023';
    end if;
    if p_version is null then
      raise exception 'dokument_version_archivieren : version attendue manquante' using errcode = '22023';
    end if;
    -- die Wache von dokumente_vor_ganzer_geste (DROITS-FUITES 4), unverändert : sie fiel unter AUS
    -- vor jedem Nachzug ; unter EIN wird jene Funktion nicht mehr gerufen, die Wache bleibt.
    if p_key = 'state:dokumente' and v_claims <> '' and coalesce(v_claims::jsonb ->> 'role', '') <> 'service_role'
       and (not coalesce(public.app_state_schreibbar(p_key), false) or public.app_state_ma_sitzung()) then
      raise exception 'Keine Berechtigung — dokumente_vor_ganzer_geste' using errcode = '42501';
    end if;
    -- ① nicht warten : hält eine andere Transaktion die Zeile, sofort zurück (kein 57014 nach 8 s)
    begin
      perform 1 from public.app_state a where a.key = p_key for update nowait;
    exception when lock_not_available then
      return jsonb_build_object('ok', false, 'grund', 'beschaeftigt');
    end;
    -- ② kein Nachzug in der Geste : der Takt (dokumente_blob_nachziehen, :00) zieht nach
    perform 1 from public.dokumente_blob_stand s where s.key = p_key and s.veraltet;
    if found then
      return jsonb_build_object('ok', false, 'grund', 'nachzug_ausstehend');
    end if;

    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_alt := coalesce(v_alt, '[]');

    -- ③ der Plan EINMAL : dieselbe Lesung für die Fiche und für « unlesbar »
    with pl as materialized (
      select q.* from public.dokumente_vorversionen_plan(p_key)
        with ordinality q(id, wurzel, version, zustand, geltend, haltegrund, bytes, daten_text, o)
    )
    select t.id, t.wurzel, t.version, t.zustand, t.geltend, t.haltegrund, t.bytes, t.daten_text,
           exists (select 1 from pl z where z.haltegrund = 'unlesbar') as unlesbar
      into p
      from (select 1) eins
      left join lateral (select x.* from pl x where x.id = v_id order by x.o limit 1) t on true;
    if p.id is null then
      return jsonb_build_object('ok', false, 'grund', 'fiche_fehlt', 'id', v_id);
    end if;
    if p.haltegrund is not null then
      return jsonb_build_object('ok', false, 'grund', 'gehalten',
        'id', v_id, 'haltegrund', p.haltegrund);
    end if;
    if p.unlesbar then
      return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche', 'id', v_id);
    end if;

    insert into public.dokumente_versionen as t
      (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
       erstellt_am, geaendert_am, daten_text, kv_version, lauf)
    values (p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
            (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
            public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
            public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
            p.daten_text, p_version, 'automatisch')
    on conflict (key, id) do update
       set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
           vorgaenger = excluded.vorgaenger, version = excluded.version,
           vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
           erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
           kv_version = excluded.kv_version, lauf = excluded.lauf, ausgelagert_am = now();

    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
      from (select e::text as t, o
              from json_array_elements(v_alt::json) with ordinality s(e, o)
             where json_typeof(e) <> 'object' or coalesce(e ->> 'id', '') <> v_id) x;

    perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
    perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
    update public.app_state a
       set value = v_neu, version = p_version + 1, updated_at = now()
     where a.key = p_key and a.version = p_version
    returning a.version into v_ver;
    perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
    perform set_config('josan.papierkorb_grund', '', true);
    if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

    return jsonb_build_object('ok', true, 'id', v_id, 'wurzel', p.wurzel,
      'version', v_ver, 'archiviert', 1);
end;
$body$
$fn$;
end
$do$;
