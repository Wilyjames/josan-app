-- =============================================================================
-- 20261031171600 · K1-UMZUG-U2 · REGELN AUF DER ENDLISTE + MA-RIEGEL
-- (Deploy-Review cd46da526 : B1, A-N2, B3, B6 ; B4 vermerkt). Ersetzt die drei
-- Türen aus 20261031171500 (jene Datei bleibt unverändert, eingespielt).
-- Gilt NUR mit dem Schalter EIN (read_from["schreib_zeile.<d>"]="ein") : die
-- Türen antworten bei AUS wie bisher {ok:false, grund:'aus'} ; der Weg von heute
-- (dokument_setzen, ganze Zeile, Auslöser) ist unberührt.
-- =============================================================================
--  dokumente_zeilen_setzen
--   · B1 (nachfolger) : N1 auf der ENDLISTE (Bestand außerhalb des Stapels +
--     Stapel nach Anwendung). Geprüft für jede Fiche, deren vorgaenger NEU gesetzt
--     wird (Geburt oder Umhängen per Änderung) ; verletzt, wenn die Endliste mehr
--     als einen Nachfolger dieses vorgaenger trägt und mehr als vorher. Gemessen
--     vorher : X (Nachfolger, korrekt alt) + Y (neu) im selben Stapel → zwei
--     Nachfolger ; Umhängen eines vorgaenger per Update ungeprüft.
--   · A-N2 (unterschrieben) : unter der Sperre — Mitarbeiter-Konto (dieselbe Frage
--     wie app_state_ma_sitzung, ohne neues Recht) UND alt unterschrieben/versendet
--     (zustand unterschrieben, gesendet, zurück erhalten, archiviert oder
--     unterschriften nicht leer) UND zustand oder unterschriften ändern sich →
--     {ok:false, grund:'konflikt', regel:'unterschrieben'}, nichts geschrieben.
--     ENTSCHIEDEN : das reine HINZUFÜGEN einer Unterschrift bleibt erlaubt
--     (Kundenunterschrift auf dem MA-Gerät, 20261031099500) — die MA-Wache
--     urteilt darüber wie heute.
--  akten_zeilen_setzen
--   · B3 (schluessel) : auf der Endliste — ein neu hinzugekommener Schlüssel darf
--     auch keiner ZWEITEN Änderung desselben Stapels gehören.
--  dossiers_zeilen_setzen
--   · B6 (aktives_dossier) : faktId getrimmt (btrim, leer = keine).
--  B4 : der ROLLBACK-Kommentar von 20261031171500 (Zeile 30) nennt
--     `set tuer = 'generisch'` — RICHTIG ist `set tuer = null` (KERN v2b K6 :
--     null = generisch ; ein anderer Wert sperrt kv_zeilen_setzen für dossiers).
--     Die eingespielte Datei bleibt unverändert ; der richtige Rückbau steht hier.
-- KEIN RECHT ÄNDERT SICH (INVOKER, RLS und Auslöser des Aufrufers ; keine neue
-- Funktion, kein GRANT neu), kein Schalter, keine Daten.
-- ROLLBACK : die drei Türen aus 20261031171500 wieder einspielen (create or replace).
--   Ganz zurück bis vor 20261031171500 zusätzlich :
--   drop function if exists public.dossiers_zeilen_setzen(text, jsonb) ;
--   update public.kv_zeilen_domaenen set tuer = null where domaene = 'dossiers'.
-- =============================================================================

create or replace function public.dokumente_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_cur    bigint;
  v_ver    bigint;
  v_len    int;
  a        jsonb;
  v_id     text;
  v_nj     jsonb;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_alts   jsonb[] := '{}';
  v_konf   text;
  v_j_ids  text[];
  v_j_os   bigint[];
  v_j_es   jsonb[];
  v_kb     jsonb[] := '{}';
  v_a_ids  text[];
  v_a_vg   text[];
  v_a_ka   jsonb[];
  v_regel  text;
  v_neu    text;
  v_res    jsonb;
  v_zeilen jsonb;
  v_um     jsonb;
  v_vg_neu text[];
  v_vg_alt text[];
  v_n1     boolean;
  v_kasten boolean;
  v_n2     text;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_zeilen_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dokumente') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dokumente_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- ① die Änderungen prüfen (ohne die Liste zu lesen)
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dokumente_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nj := (a ->> 'neu')::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dokumente_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, a ->> 'neu');
    v_alts := array_append(v_alts, case when jsonb_typeof(a -> 'alt') = 'object' then a -> 'alt' end);
    v_kb := array_append(v_kb, case when jsonb_typeof(a -> 'kasten_basis') = 'array' then a -> 'kasten_basis' end);
  end loop;

  -- ② die Zeile des Schlüssels, gesperrt, mit den Rechten des Aufrufers
  select s.value, s.version into v_alt, v_cur from public.app_state s where s.key = p_key for update;
  if not found or v_cur is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_zeilen_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  v_len := json_array_length(v_alt::json);

  -- ③ CAS je Fiche : EINE Lesung der Liste (erste Stelle je id)
  select coalesce(array_agg(j.id order by j.o), '{}'), coalesce(array_agg(j.o order by j.o), '{}'), coalesce(array_agg(j.e order by j.o), '{}')
    into v_j_ids, v_j_os, v_j_es
    from (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.o, t.e::jsonb as e
            from json_array_elements(v_alt::json) with ordinality t(e, o)
           where json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
           order by t.e ->> 'id', t.o) j;
  select c.id into v_konf
    from unnest(v_ids, v_alts) with ordinality c(id, alt, n)
    left join unnest(v_j_ids, v_j_es) j(id, e) on j.id = c.id
   where (j.id is null) is distinct from (c.alt is null)
      or (j.id is not null and j.e is distinct from c.alt)
   order by c.n limit 1;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf);
  end if;

  -- ③b REGELN ÜBER MEHRERE FICHES (Write-Skew), unter der Sperre, auf der ENDLISTE
  --     (Bestand außerhalb des Stapels + der Stapel nach Anwendung ; Deploy-Review cd46da526 B1).
  --     Vorgänger je Fiche des Stapels : neu und (nach dem CAS = gespeichert) alt.
  select coalesce(array_agg(nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') order by c.n), '{}'),
         coalesce(array_agg(nullif(btrim(c.alt ->> 'vorgaenger'), '') order by c.n), '{}')
    into v_vg_neu, v_vg_alt
    from unnest(v_texte, v_alts) with ordinality c(neu, alt, n);
  v_n1 := exists (select 1 from unnest(v_vg_neu, v_vg_alt) c(vn, va) where c.vn is not null and c.vn is distinct from c.va);
  v_kasten := exists (select 1 from unnest(v_ids, v_kb) c(id, kb) where c.kb is not null and not (c.id = any (v_j_ids)));
  if v_n1 or v_kasten then
    --  Die übrigen Fiches EINMAL gelesen : id, Vorgänger, Kasten (Struktur ohne id/wurzel/vorgaenger/version).
    select coalesce(array_agg(t.e ->> 'id'), '{}'), coalesce(array_agg(nullif(btrim(t.e ->> 'vorgaenger'), '')), '{}'),
           coalesce(array_agg(case when v_kasten and nullif(btrim(t.e ->> 'vorgaenger'), '') is null
                                   then public.ext28_dokument_struktur(t.e::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version' end), '{}')
      into v_a_ids, v_a_vg, v_a_ka
      from json_array_elements(v_alt::json) t(e)
     where json_typeof(t.e) = 'object' and not ((t.e ->> 'id') = any (v_ids));
  end if;
  -- N1 (B1) : höchstens EIN Nachfolger je Vorgänger IN DER ENDLISTE. Geprüft für jede Fiche, deren
  --     vorgaenger NEU gesetzt wird (Geburt ODER Umhängen per Änderung) : verletzt, wenn die Endliste
  --     mehr als einen Nachfolger dieses vorgaenger trägt UND mehr als vorher (Altbestand bleibt schreibbar).
  --     Deckt : X (bestehender Nachfolger, korrekt alt) und Y (neu) im SELBEN Stapel ; Umhängen über ein Update.
  if v_n1 then
    select c.id, 'nachfolger' into v_konf, v_regel
      from unnest(v_ids, v_vg_neu, v_vg_alt) with ordinality c(id, vn, va, n)
     where c.vn is not null and c.vn is distinct from c.va
       and (select count(*) from unnest(v_a_vg) x(v) where x.v = c.vn)
           + (select count(*) from unnest(v_vg_neu) y(v) where y.v = c.vn) > 1
       and (select count(*) from unnest(v_vg_neu) y(v) where y.v = c.vn)
           > (select count(*) from unnest(v_vg_alt) z(v) where z.v = c.vn)
     order by c.n limit 1;
  end if;
  -- Kasten (nachfuehren : eine Kette je Kasten) : eine neue Wurzel, deren Kasten schon eine
  --     ANDERE Wurzel trägt, die der Browser NICHT gelesen hatte (kasten_basis = die ids gleicher
  --     Vorlage in seiner Basis) → Konflikt. Ohne kasten_basis : keine Prüfung (alter Client).
  if v_konf is null and v_kasten then
    select c.id, 'kasten' into v_konf, v_regel
      from unnest(v_ids, v_texte, v_kb) with ordinality c(id, neu, kb, n)
     where not (c.id = any (v_j_ids)) and c.kb is not null
       and nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') is null
       and exists (select 1 from unnest(v_a_ids, v_a_ka) x(id, ka)
                    where x.ka is not null
                      and not (x.id in (select jsonb_array_elements_text(c.kb)))
                      and x.ka = public.ext28_dokument_struktur(c.neu::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version')
     order by c.n limit 1;
  end if;
  -- A-N2 (unterschrieben) : ein MITARBEITER-Konto (dieselbe Frage wie app_state_ma_sitzung : Sitzung,
  --     nicht service_role, keine Rolle in role_permissions — role_permissions ist für authenticated
  --     lesbar, aktuelle_rollen() ausführbar ; kein neues Recht) ändert an einer Fiche, die
  --     unterschrieben/versendet ist (zustand unterschrieben, gesendet, zurück erhalten, archiviert ODER
  --     unterschriften nicht leer), zustand oder unterschriften → Konflikt statt der stillen Umschreibung
  --     durch die MA-Wache. ENTSCHIEDEN : erlaubt bleibt das reine HINZUFÜGEN einer Unterschrift (jede
  --     bestehende unverändert, mindestens eine dazu ; zustand gleich oder → unterschrieben) — die
  --     Kundenunterschrift auf dem Gerät des MA (20261031099500) ; ob sie dem MA zusteht, urteilt die
  --     MA-Wache wie heute.
  if v_konf is null then
    select c.id into v_n2
      from unnest(v_ids, v_texte, v_alts) with ordinality c(id, neu, alt, n)
     where c.alt is not null
       and (c.alt ->> 'zustand' in ('unterschrieben', 'gesendet', 'zurück erhalten', 'archiviert')
            or (jsonb_typeof(c.alt -> 'unterschriften') = 'array' and jsonb_array_length(c.alt -> 'unterschriften') > 0))
       and ((c.neu::jsonb -> 'zustand') is distinct from (c.alt -> 'zustand')
            or (c.neu::jsonb -> 'unterschriften') is distinct from (c.alt -> 'unterschriften'))
       and not (jsonb_typeof(c.neu::jsonb -> 'unterschriften') = 'array'
                and jsonb_array_length(c.neu::jsonb -> 'unterschriften')
                    > (case when jsonb_typeof(c.alt -> 'unterschriften') = 'array' then jsonb_array_length(c.alt -> 'unterschriften') else 0 end)
                and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(c.alt -> 'unterschriften') = 'array'
                                                                       then c.alt -> 'unterschriften' else '[]'::jsonb end) u(a)
                                 where not exists (select 1 from jsonb_array_elements(c.neu::jsonb -> 'unterschriften') w(b) where w.b = u.a))
                and ((c.neu::jsonb -> 'zustand') is not distinct from (c.alt -> 'zustand')
                     or c.neu::jsonb ->> 'zustand' = 'unterschrieben'))
     order by c.n limit 1;
    if v_n2 is not null
       and coalesce(current_setting('request.jwt.claims', true), '') <> ''
       and coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') <> 'service_role'
       and not exists (select 1 from public.role_permissions rp where rp.rolle::text = any (public.aktuelle_rollen())) then
      v_konf := v_n2; v_regel := 'unterschrieben';
    end if;
  end if;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf, 'regel', v_regel);
  end if;

  -- ④ schreiben : eine Fiche über die Tür von heute, mehrere in EINEM Update
  if array_length(v_ids, 1) = 1 then
    v_res := public.dokument_setzen(p_key, v_texte[1], v_cur);
    if not coalesce((v_res ->> 'ok')::boolean, false) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
    v_ver := (v_res ->> 'version')::bigint;
  else
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
      from (select coalesce(c.neu, t.e::text) as t, t.o
              from json_array_elements(v_alt::json) with ordinality t(e, o)
              left join (select j.o, c2.neu from unnest(v_j_ids, v_j_os) j(id, o)
                           join unnest(v_ids, v_texte) c2(id, neu) on c2.id = j.id) c on c.o = t.o
            union all
            select c3.neu, v_len + c3.n
              from unnest(v_ids, v_texte) with ordinality c3(id, neu, n)
             where not (c3.id = any (v_j_ids))) x;
    update public.app_state s
       set value = v_neu, version = v_cur + 1, updated_at = now()
     where s.key = p_key and s.version = v_cur
    returning s.version into v_ver;
    if v_ver is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
  end if;

  -- ⑤ der GESPEICHERTE Text jeder Fiche (eine Lesung) : Buchung und Rückmeldung der umgeschriebenen
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2, json_array_elements(a2.value::json) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
                        order by t.e ->> 'id', t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'dokumente',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dokumente', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.dokumente_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dokumente_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.dokumente_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:dokumente Fiche je Zeile ; Schluessel gesperrt, CAS je Fiche ueber alt (eine Lesung), eine Fiche ueber dokument_setzen, mehrere in EINEM Update (Ausloeser wie die ganze Liste heute), gespeicherter Text gebucht und umgeschriebene zurueck ; Regeln nachfolger (Endliste)/kasten/unterschrieben (MA) unter der Sperre ; Schalter schreib_zeile.dokumente (20261031171600).';

create or replace function public.akten_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_db     bigint;
  v_sub    text;
  v_ver    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_pos    bigint;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeilen jsonb;
  v_um     jsonb;
  v_idf    text;
  v_alts   jsonb[] := '{}';
  v_konf   text;
begin
  if p_key is distinct from 'state:akten' then
    raise exception 'akten_zeilen_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('akten') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'akten_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- Befund 6 : das id-Feld aus der Anmeldung (spec->0->>'id'), sonst nummer
  v_idf := coalesce(nullif((public.kv_zeilen_domaene(p_key)).spec -> 0 ->> 'id', ''), 'nummer');
  select s.value, s.version into v_alt, v_db from public.app_state s where s.key = p_key for update;
  if not found or v_db is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '{}');
  if json_typeof(v_alt::json) <> 'object' then
    raise exception 'akten_zeilen_setzen : der Wert ist kein Objekt' using errcode = '22023';
  end if;
  select w::text into v_sub from json_each(v_alt::json) t(k, w) where k = 'eintraege' limit 1;
  v_sub := coalesce(v_sub, '[]');
  if json_typeof(v_sub::json) <> 'array' then
    raise exception 'akten_zeilen_setzen : eintraege ist keine Liste' using errcode = '22023';
  end if;

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'akten_zeilen_setzen : teil leer, nummer gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> v_idf, '') <> v_id then
      raise exception 'akten_zeilen_setzen : nummer des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> v_idf = v_id order by o limit 1;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    -- die Liste zeichengenau neu nähen : die Stelle ersetzen, sonst anhängen
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
    v_alts := array_append(v_alts, case when jsonb_typeof(a -> 'alt') = 'object' then a -> 'alt' end);
  end loop;

  -- REGEL schluessel (Write-Skew) auf der ENDLISTE (B3) : ein NEU hinzugekommener Schlüssel (n:/a:/p:)
  --     gehört keiner ANDEREN Akte der Liste nach Anwendung des ganzen Stapels — auch nicht einer
  --     zweiten Änderung desselben Stapels (eine Gruppe, eine Akte ; akteKonsolidieren : « mehrdeutig »).
  select c.id into v_konf
    from unnest(v_ids, v_texte, v_alts) with ordinality c(id, neu, alt, n)
   where exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(c.neu::jsonb -> 'schluessel') = 'array' then c.neu::jsonb -> 'schluessel' else '[]'::jsonb end) k(s)
                  where not (k.s in (select jsonb_array_elements_text(case when jsonb_typeof(c.alt -> 'schluessel') = 'array' then c.alt -> 'schluessel' else '[]'::jsonb end)))
                    and exists (select 1 from json_array_elements(v_sub::json) t(e)
                                 where json_typeof(t.e) = 'object' and coalesce(t.e ->> v_idf, '') <> c.id
                                   and jsonb_typeof(t.e::jsonb -> 'schluessel') = 'array' and (t.e::jsonb -> 'schluessel') ? k.s))
   order by c.n limit 1;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf, 'regel', 'schluessel');
  end if;

  update public.app_state s
     set value = public.kv_eintrag_text(v_alt, 'objekt', 'eintraege', v_sub), version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'akten_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  -- Befund 5 : der GESPEICHERTE Text jedes Eintrags (eine Lesung) — gebucht, die umgeschriebenen zurück
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> v_idf) t.e ->> v_idf as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2,
                              json_array_elements(coalesce(a2.value::json -> 'eintraege', '[]'::json)) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> v_idf) = any (v_ids)
                        order by t.e ->> v_idf, t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'akten',
    'zeilen', public.kv_zeilen_buchen(p_key, 'akten', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.akten_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.akten_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.akten_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:akten Akte je Zeile (Kern kv_zeilen, CAS je Zeile ueber das id-Feld der Anmeldung (nummer)), Schluessel gesperrt, Regel schluessel auf der Endliste (eine Gruppe, eine Akte), KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.akten (20261031171600).';



-- dossiers : die eigene Tür (Liste an der Wurzel, Eintrag über id) mit der Regel aktives_dossier (faktId getrimmt)
create or replace function public.dossiers_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_db     bigint;
  v_sub    text;
  v_ver    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_pos    bigint;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeilen jsonb;
  v_um     jsonb;
  v_f      text;
begin
  if p_key is distinct from 'state:dossiers' then
    raise exception 'dossiers_zeilen_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dossiers') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dossiers_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  select s.value, s.version into v_alt, v_db from public.app_state s where s.key = p_key for update;
  if not found or v_db is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dossiers_zeilen_setzen : der Wert ist keine Liste' using errcode = '22023';
  end if;
  v_sub := v_alt;
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dossiers_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dossiers_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
  end loop;

  -- REGEL aktives_dossier (Write-Skew) : je faktId höchstens EIN Dossier, das nicht erledigt ist —
  -- faktId GETRIMMT (B6 : « f-1 » und « f-1 » mit Leerzeichen sind dieselbe Fakturierung) ;
  -- verletzt, wenn DIESE Schreibung die Zahl über 1 hebt (Altbestand mit mehr als 1 bleibt schreibbar).
  select x.f into v_f
    from (select distinct nullif(btrim(t::jsonb ->> 'faktId'), '') as f from unnest(v_texte) t) x
   where x.f is not null
     and (select count(*) from json_array_elements(v_sub::json) e
           where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt') > 1
     and (select count(*) from json_array_elements(v_sub::json) e
           where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
         > (select count(*) from json_array_elements(v_alt::json) e
             where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
   limit 1;
  if v_f is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '',
      'id', (select i from unnest(v_ids, v_texte) z(i, t) where nullif(btrim(t::jsonb ->> 'faktId'), '') = v_f limit 1), 'regel', 'aktives_dossier');
  end if;

  update public.app_state s
     set value = v_sub, version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'dossiers_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2, json_array_elements(a2.value::json) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
                        order by t.e ->> 'id', t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'dossiers',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dossiers', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.dossiers_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dossiers_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.dossiers_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:dossiers Dossier je Zeile (Kern kv_zeilen, CAS je Zeile ueber alt), Schluessel gesperrt, Regel aktives_dossier (je faktId, getrimmt, hoechstens eines nicht erledigt), KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.dossiers (20261031171600).';
