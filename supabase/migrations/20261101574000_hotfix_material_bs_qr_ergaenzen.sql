-- =============================================================================
-- HOTFIX material-ux · K1-BAU-MATUX (Inhaber 01.11.2026) — DER AUSGABE-QR JE
-- BAUSTELLE IST FÜR ALLE BAUSTELLEN DA, OHNE KLICK.
-- =============================================================================
-- BEFUND : der Scan (baustellenQrLogik.js bsQrTokenAusText / bsQrAufloesen)
--   erwartet `?mat=bs.<token>`, token = 10 Zeichen aus
--   'abcdefghjkmnpqrstuvwxyz23456789', und nimmt nur ein Token an, das in
--   state:material.baustellenQr eingetragen ist (unbekannt → verweigert,
--   ersetzt → « ersetzt »). Der Fälschungsschutz IST das zufällige,
--   gespeicherte Token : ein deterministischer Standard-QR ohne Speichern
--   (Variante b) wäre aus dem Namen der Baustelle nachrechenbar.
-- ENTSCHIEDEN : Variante (a). Diese Tür legt FEHLENDE Tokens serverseitig an,
--   im selben Format wie « QR-Code erzeugen » (baustellen_qr_erzeugen im
--   Client) — idempotent :
--   · nur Baustellen OHNE Eintrag (ein gesperrter Eintrag, token "", bleibt
--     gesperrt ; ein bestehendes Token wird nie ersetzt) ;
--   · ein Token wird nie zweimal vergeben (alle aktuellen und alten Tokens) ;
--   · nichts fehlt → keine Schreibung, Version unverändert ;
--   · eine Schreibung, CAS auf der gelesenen Version (Kollision → nichts).
--   Die übrigen Felder von state:material bleiben Byte für Byte (der Text wird
--   Glied für Glied neu zusammengesetzt, nicht über jsonb umsortiert).
--   Ein Audit-Eintrag je neuem Token (material_baustellen_qr_erzeugt,
--   wer = « automatisch »), wie die Client-Tür.
-- AUFRUF : der Client ruft sie höchstens EINMAL je Baustelle und Sitzung, wenn
--   die Liste der Baustellen Einträge vermisst (BaustellenQr.jsx,
--   bsQrAutoVersuch) — keine Schleife, kein Leerlauf-Schreiben.
-- SECURITY INVOKER : RLS und die Wachen von app_state urteilen wie bei jeder
--   Schreibung ; dazu ausdrücklich app_state_schreibbar('state:material')
--   (ohne Sitzung : false → abgewiesen).
--   EXECUTE nur authenticated und service_role.
-- Rechte : keine Policy, kein GRANT an Tabellen, keine Zeile von
--   role_permissions ändert sich. Daten : nichts gelöscht, nichts umgeschrieben.
-- Rejouable : create or replace.
-- ROLLBACK : drop function public.material_bs_qr_ergaenzen(jsonb);
--   (die angelegten Tokens bleiben gültig ; « Neuen QR-Code erzeugen » ersetzt sie.)
-- Banc : src/modules/material/__tests__/r3638-matux-p5-bs-qr-automatisch.test.js
-- =============================================================================

create or replace function public.material_bs_qr_ergaenzen(p_baustellen jsonb)
 returns jsonb
 language plpgsql
 volatile
 security invoker
 set search_path to 'public', 'pg_temp'
as $function$
declare
  c_abc    constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  v_wert   text;
  v_ver    bigint;
  v_qr     jsonb;
  v_belegt text[];
  v_e      jsonb;
  v_name   text;
  v_key    text;
  v_token  text;
  v_bytes  bytea;
  v_neu    jsonb := '{}'::jsonb;
  v_audit  jsonb := '[]'::jsonb;
  v_ts     text;
  v_qr_txt text;
  v_au_txt text;
  v_text   text;
  v_neuver bigint;
  i        integer;
  n        integer;
begin
  if p_baustellen is null or jsonb_typeof(p_baustellen) <> 'array' or jsonb_array_length(p_baustellen) = 0 then
    return jsonb_build_object('ok', true, 'neu', 0);
  end if;
  if jsonb_array_length(p_baustellen) > 500 then
    raise exception 'material_bs_qr_ergaenzen : höchstens 500 Baustellen' using errcode = '22023';
  end if;
  if not public.app_state_schreibbar('state:material') then
    raise exception 'material_bs_qr_ergaenzen : kein Schreibrecht für Material' using errcode = '42501';
  end if;

  select a.value, a.version into v_wert, v_ver from public.app_state a where a.key = 'state:material' for update;
  if not found or v_wert is null or json_typeof(v_wert::json) <> 'object' then
    return jsonb_build_object('ok', false, 'grund', 'kein_material');
  end if;
  v_qr := v_wert::jsonb -> 'baustellenQr';
  if v_qr is null or jsonb_typeof(v_qr) <> 'object' then v_qr := '{}'::jsonb; end if;

  select coalesce(array_agg(t), '{}') into v_belegt from (
    select e ->> 'token' as t from jsonb_each(v_qr) x(k, e) where jsonb_typeof(e) = 'object'
    union all
    select jsonb_array_elements_text(e -> 'alt') from jsonb_each(v_qr) x(k, e)
     where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'alt') = 'array'
  ) s where coalesce(t, '') <> '';

  v_ts := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  for v_e in select * from jsonb_array_elements(p_baustellen) loop
    continue when jsonb_typeof(v_e) <> 'object';
    v_name := btrim(regexp_replace(coalesce(v_e ->> 'name', ''), '\s+', ' ', 'g'));
    v_key  := coalesce(v_e ->> 'schluessel', '');
    -- Der Schlüssel ist der des Clients (bsQrSchluessel : Name, klein, ein Leerzeichen) ;
    -- er muss zum Namen passen, sonst wird nichts angelegt.
    continue when v_name = '' or v_key = '' or length(v_key) > 200 or lower(v_key) <> lower(v_name);
    continue when v_qr ? v_key or v_neu ? v_key;
    v_token := '';
    for n in 1..24 loop
      v_bytes := decode(md5(gen_random_uuid()::text || clock_timestamp()::text || n::text), 'hex');
      v_token := '';
      for i in 0..9 loop
        v_token := v_token || substr(c_abc, (get_byte(v_bytes, i) % 31) + 1, 1);
      end loop;
      exit when not (v_token = any (v_belegt));
      v_token := '';
    end loop;
    continue when v_token = '';
    v_belegt := v_belegt || v_token;
    v_neu := v_neu || jsonb_build_object(v_key, jsonb_build_object(
      'baustelle', v_name, 'token', v_token, 'erzeugtAm', v_ts, 'erzeugtVon', 'automatisch',
      'automatisch', true, 'alt', '[]'::jsonb));
    v_audit := v_audit || jsonb_build_array(jsonb_build_object(
      'id', 'bsqr-' || v_ts || '-' || right(v_token, 4), 'aktion', 'material_baustellen_qr_erzeugt',
      'baustelle', v_name, 'wer', 'automatisch', 'ts', v_ts,
      'vorher', jsonb_build_object('token', '—'), 'nachher', jsonb_build_object('token', '…' || right(v_token, 4))));
  end loop;

  if v_neu = '{}'::jsonb then
    return jsonb_build_object('ok', true, 'neu', 0, 'version', v_ver);
  end if;

  -- Glied für Glied : die bestehenden Einträge in ihrem Text, die neuen dahinter.
  select '{' || concat_ws(',',
      (select string_agg(to_json(k)::text || ':' || v::text, ',' order by o)
         from json_each(case when json_typeof(v_wert::json -> 'baustellenQr') = 'object' then v_wert::json -> 'baustellenQr' else '{}'::json end)
         with ordinality t(k, v, o)),
      (select string_agg(to_json(k)::text || ':' || v::text, ',' order by k) from jsonb_each(v_neu) t(k, v))) || '}'
    into v_qr_txt;
  select '[' || concat_ws(',',
      (select string_agg(e::text, ',' order by o)
         from json_array_elements(case when json_typeof(v_wert::json -> 'audit') = 'array' then v_wert::json -> 'audit' else '[]'::json end)
         with ordinality t(e, o)),
      (select string_agg(e::text, ',' order by o) from jsonb_array_elements(v_audit) with ordinality t(e, o))) || ']'
    into v_au_txt;
  select '{' || concat_ws(',',
      (select string_agg(to_json(k)::text || ':' ||
                case when k = 'baustellenQr' then v_qr_txt when k = 'audit' then v_au_txt else v::text end, ',' order by o)
         from json_each(v_wert::json) with ordinality t(k, v, o)),
      case when not (v_wert::jsonb ? 'baustellenQr') then '"baustellenQr":' || v_qr_txt end,
      case when not (v_wert::jsonb ? 'audit') then '"audit":' || v_au_txt end) || '}'
    into v_text;

  update public.app_state a
     set value = v_text, version = v_ver + 1, updated_at = now()
   where a.key = 'state:material' and a.version = v_ver
  returning a.version into v_neuver;
  if v_neuver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'neu', (select count(*) from jsonb_object_keys(v_neu)), 'version', v_neuver);
end;
$function$;

revoke all on function public.material_bs_qr_ergaenzen(jsonb) from public, anon;
grant execute on function public.material_bs_qr_ergaenzen(jsonb) to authenticated, service_role;
comment on function public.material_bs_qr_ergaenzen(jsonb) is
  'Hotfix material-ux (01.11.2026) : legt FEHLENDE Ausgabe-QR-Tokens je Baustelle in state:material.baustellenQr an (Format wie QR-Code erzeugen), idempotent, CAS, Text der übrigen Felder unverändert ; SECURITY INVOKER (RLS, app_state_schreibbar).';
