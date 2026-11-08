-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ③ bis — « FEHLENDE UNTERSCHRIFT ANFORDERN » :
-- ERINNERUNG ZU J+2 UND J+4, HÖCHSTENS ZWEI, ZURÜCKGEZOGEN SOBALD ERLEDIGT.
-- =============================================================================
-- ENTSCHEID (Koordinator, 05.11.2026) : die manuelle Familie ln-unterschrift:*
--  (Knopf « An die Empfänger senden » unter « Anfrage vorbereiten » im
--  LN-Postfach, src/modules/ln/unterschriftAnfordern.js) folgt DERSELBEN Regel
--  wie « LN zur Unterschrift » (20261105040200) : Erinnerung an Kalendertag J+2
--  (Berlin, ab der Anfrage), dann J+4, höchstens zwei, zurückgezogen sobald
--  unterschrieben oder abgelehnt.
--
-- DIE ANFRAGE (Client, UNVERÄNDERT) : Kennung
--  ln-unterschrift:<wurzel>:v<version>:<an>, typ ln_unterschrift_angefordert,
--  titel « Leistungsnachweis: Unterschrift fehlt », text = der (editierbare)
--  Anfragetext, ziel {tab:"heute"}, KEINE daten. wurzel = txt(dok.wurzel) ||
--  txt(dok.id) ; version = dok.version roh (fehlt → leer). Die Fassung wird
--  daher AUS DER KENNUNG gelesen (an = Spalte n.an, wurzel und version davor).
--
-- DIE ERINNERUNG — ln_unterschrift_fehlt_erinnern(p_heute), in der täglichen
--  Aufgabe ma_fristen_glocken (hier ersetzt : ein vierter Block) : für jede
--  lebende Anfrage an « ma:… », deren Fassung NICHT erledigt ist :
--    J+2 → <kennung>:erinnerung:1 ; ab J+4 → <kennung>:erinnerung:2 (die erste
--    wird zurückgezogen : eine offene Erinnerung, nicht zwei) ; keine dritte.
--    Titel « Erinnerung: » + Titel der Anfrage, Text/ziel der Anfrage,
--    daten {erinnerung: n}.
--  Sendet das Büro die Anfrage NEU mit geändertem Text (glocke_senden setzt
--  created_at neu), beginnt die Frist neu ; Erinnerungen aus der Zeit davor
--  werden zurückgezogen (höchstens zwei je Anfrage).
-- ERLEDIGT (Rückzug von Anfrage UND Erinnerungen, nicht gelöscht), wenn
--   – keine Fassung mit dieser wurzel und version in state:dokumente steht,
--   – ihr zustand unterschrieben, abgelehnt oder archiviert ist,
--   – der Empfänger unterschrieben hat (Unterschrift mit seiner maId ; ohne maId
--     und ohne geraet : sein Name, istMeineUnterschrift — wie 040200),
--   – eine neuere Version derselben Kette besteht.
--  (Die Freigabe-Bedingung von 040200 gilt hier NICHT : « Unterschrift fehlt »
--  wird auch ohne Freigabe angefragt.)
-- Quelle : app_state state:dokumente. Unlesbar oder keine Liste → nichts (n°266).
-- Notschalter ohne DDL : derselbe wie 040200, read_from["ln:unterschrift_server"] = "aus".
--
-- NICHT GEÄNDERT : der Client, ln_unterschrift_erinnern (040200), glocke_senden,
--  e6_glocke_setzen, der Takt (pg_cron « ma-fristen-glocken », 040300), kein
--  Recht, keine Policy.
--
-- ROLLBACK :
--   20261105040300 (Abschnitt ma_fristen_glocken) erneut ausführen ;
--   drop function if exists public.ln_unterschrift_fehlt_erinnern(date);
-- Bank : src/__tests__/audit-e6/e6-ln-unterschrift-fehlt-erinnerung-pglite.test.js
-- =============================================================================

create or replace function public.ln_unterschrift_fehlt_erinnern(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_docs jsonb; x record; d jsonb; r jsonb; m text[];
  v_ma text; v_name text; v_erledigt boolean; v_tage int; v_ver double precision;
  v_wurzel text; v_version text; v_stufe int;
  v_offen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0; v_n int;
begin
  if coalesce((select c.value ->> 'ln:unterschrift_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into strict v_docs from public.app_state a where a.key = 'state:dokumente';
    if jsonb_typeof(v_docs) <> 'array' then raise exception 'state:dokumente ist keine Liste'; end if;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));
  end;

  for x in
    select distinct on (n.quelle_id) n.quelle_id, n.an, n.typ, n.titel, n.text, n.ziel, n.daten,
           (select min(k.created_at) from public.notifications k
             where k.quelle_id = n.quelle_id and k.zurueckgezogen_am is null) as seit
      from public.notifications n
     where n.zurueckgezogen_am is null
       and n.typ = 'ln_unterschrift_angefordert'
       and n.quelle_id like 'ln-unterschrift:%'
       and n.quelle_id !~ ':erinnerung:[0-9]+$'
       and n.an like 'ma:_%'
       and right(n.quelle_id, length(n.an) + 1) = ':' || n.an
     order by n.quelle_id, n.created_at
  loop
    v_offen := v_offen + 1;
    v_ma := substr(x.an, 4);
    -- ln-unterschrift:<wurzel>:v<version>:<an> — an steht in der Spalte, wurzel und version davor
    m := regexp_match(left(x.quelle_id, length(x.quelle_id) - length(x.an) - 1), '^ln-unterschrift:(.*):v([^:]*)$');
    v_wurzel := m[1]; v_version := m[2];
    -- die Fassung : txt(wurzel) || txt(id) = wurzel und `${version ?? ""}` = version ; die letzte der Liste
    d := case when m is null then null else
         (select e from jsonb_array_elements(v_docs) with ordinality a(e, o)
           where jsonb_typeof(e) = 'object'
             and coalesce(nullif(case when jsonb_typeof(coalesce(e -> 'wurzel', 'null')) = 'null' then '' else btrim(public.uk_js_text(e -> 'wurzel')) end, ''),
                          case when jsonb_typeof(coalesce(e -> 'id', 'null')) = 'null' then '' else btrim(public.uk_js_text(e -> 'id')) end) = v_wurzel
             and (case when jsonb_typeof(coalesce(e -> 'version', 'null')) = 'null' then '' else public.uk_js_text(e -> 'version') end) = v_version
           order by o desc limit 1) end;
    v_erledigt := d is null;
    if not v_erledigt then
      v_ver := coalesce(nullif(nullif(public.uk_js_zahl(d -> 'version'), 'NaN'), 0), 1);
      select k.name into v_name from public.mitarbeiter k where k.source_key = v_ma and k.deleted_at is null limit 1;
      v_erledigt := (d ->> 'zustand') in ('unterschrieben', 'abgelehnt', 'archiviert')
        or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(d -> 'unterschriften') = 'array' then d -> 'unterschriften' else '[]' end) u
                    where jsonb_typeof(u) = 'object'
                      and (btrim(coalesce(u ->> 'maId', '')) = v_ma
                           or (btrim(coalesce(u ->> 'maId', '')) = '' and btrim(coalesce(u ->> 'geraet', '')) = ''
                               and v_name is not null and lower(btrim(u ->> 'name')) = lower(btrim(v_name)))))
        or exists (select 1 from jsonb_array_elements(v_docs) e
                    where jsonb_typeof(e) = 'object'
                      and coalesce(nullif(case when jsonb_typeof(coalesce(e -> 'wurzel', 'null')) = 'null' then '' else btrim(public.uk_js_text(e -> 'wurzel')) end, ''),
                                   case when jsonb_typeof(coalesce(e -> 'id', 'null')) = 'null' then '' else btrim(public.uk_js_text(e -> 'id')) end) = v_wurzel
                      and coalesce(nullif(nullif(public.uk_js_zahl(e -> 'version'), 'NaN'), 0), 1) > v_ver);
    end if;

    perform set_config('josan.intern', 'on', true);
    if v_erledigt then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.typ = 'ln_unterschrift_angefordert'
         and (n.quelle_id = x.quelle_id or n.quelle_id like x.quelle_id || ':erinnerung:%');
      get diagnostics v_n = row_count;
      v_zurueck := v_zurueck + v_n;
    else
      -- Erinnerungen aus der Zeit VOR der (neu gesendeten) Anfrage : zurück
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.typ = 'ln_unterschrift_angefordert'
         and n.quelle_id like x.quelle_id || ':erinnerung:%' and n.created_at < x.seit;
      get diagnostics v_n = row_count;
      v_zurueck := v_zurueck + v_n;
      v_tage := v_heute - (x.seit at time zone 'Europe/Berlin')::date;
      if v_tage >= 2 then
        v_stufe := case when v_tage >= 4 then 2 else 1 end;
        r := public.e6_glocke_setzen(x.an, x.quelle_id || ':erinnerung:' || v_stufe,
               x.typ, 'wichtig', 'Erinnerung: ' || coalesce(nullif(btrim(x.titel), ''), 'Leistungsnachweis: Unterschrift fehlt'),
               x.text, x.ziel, coalesce(x.daten, '{}'::jsonb) || jsonb_build_object('erinnerung', v_stufe));
        v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
        v_unver := v_unver + (r ->> 'unveraendert')::int;
        if v_stufe = 2 then
          perform set_config('josan.intern', 'on', true);
          update public.notifications n set zurueckgezogen_am = now()
           where n.zurueckgezogen_am is null and n.typ = 'ln_unterschrift_angefordert'
             and n.quelle_id = x.quelle_id || ':erinnerung:1';
          get diagnostics v_n = row_count;
          v_zurueck := v_zurueck + v_n;
        end if;
      end if;
    end if;
    perform set_config('josan.intern', '', true);
  end loop;
  return jsonb_build_object('lauf', 'gelaufen', 'anfragen', v_offen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.ln_unterschrift_fehlt_erinnern(date) from public, anon, authenticated;
comment on function public.ln_unterschrift_fehlt_erinnern(date) is
  'AUD E6 ③ bis (05.11.2026) : Erinnerung an die manuelle Anfrage « Fehlende Unterschrift anfordern » (ln-unterschrift:) zu J+2 und J+4, höchstens zwei ; Rückzug von Anfrage und Erinnerungen, sobald unterschrieben, abgelehnt, archiviert oder ersetzt. Notschalter : read_from["ln:unterschrift_server"] = "aus".';

-- ---------------------------------------------------------------------------
-- Der Takt : ma_fristen_glocken mit einem vierten Block (sonst unverändert)
-- ---------------------------------------------------------------------------
create or replace function public.ma_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare z jsonb := '{}'::jsonb; j jsonb;
begin
  begin j := public.dok_ablauf_ma_glocken(p_heute); z := z || jsonb_build_object('dokumente', j);
  exception when others then z := z || jsonb_build_object('dokumente', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.uw_faellig_glocken(p_heute); z := z || jsonb_build_object('unterweisung', j);
  exception when others then z := z || jsonb_build_object('unterweisung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_fehlt_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift_fehlt', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift_fehlt', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  return z;
end $$;
revoke all on function public.ma_fristen_glocken(date) from public, anon, authenticated;
comment on function public.ma_fristen_glocken(date) is
  'AUD E6 (05.11.2026) : die tägliche Aufgabe der Mitarbeiter-Fristen-Glocken — Dokument läuft ab (dok-ablauf-ma), Unterweisung fällig (uw-faellig), LN-Erinnerung (ln-zur-unterschrift:…:erinnerung), Erinnerung « Unterschrift fehlt » (ln-unterschrift:…:erinnerung, 20261105050100). Jeder Lauf in eigenem Block, jeder mit Notschalter.';
