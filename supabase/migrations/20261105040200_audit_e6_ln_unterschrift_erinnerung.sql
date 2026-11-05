-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ③ — « LEISTUNGSNACHWEIS ZUR UNTERSCHRIFT » :
-- ERINNERUNG ZU J+2 UND J+4, HÖCHSTENS ZWEI, ZURÜCKGEZOGEN SOBALD ERLEDIGT.
-- =============================================================================
-- ENTSCHEID (Inhaber → Vorschlag des Koordinators, 05.11.2026) : « LN zur
--  Unterschrift : cloche MA à la demande de signature, rappel à J+2 puis J+4,
--  deux rappels au plus, retirée dès que signé/refusé ».
--
-- DIE KETTE :
--  · DIE ANFRAGE — der Client (src/modules/ln/zurUnterschrift.js, gerufen nach
--    einer erfolgreichen Freigabe « Bereit zur Unterschrift » im LN-Postfach und
--    im Dokument-Schirm von Phase C) : eine Glocke je Empfänger der Fassung mit
--    Fiche (dokumentEmpfaenger — der Sakra jeder Schicht, sonst das Team ; die
--    Regel, die auch Heute « zur Unterschrift » liest), Kennung
--    ln-zur-unterschrift:<wurzel>:v<version>:ma:<id>, typ
--    ln_unterschrift_angefordert (im Katalog von notify), ziel {tab:"heute"},
--    daten {dokumentId, wurzel, version}.
--  · DIE ERINNERUNG — hier, in der täglichen Aufgabe (20261105040300) : für
--    jede lebende Anfrage, deren Fassung NICHT erledigt ist, an Kalendertag
--    J+2 (Berlin, gerechnet ab der Anfrage) die Kennung …:erinnerung:1, ab J+4
--    …:erinnerung:2 (die erste wird dann zurückgezogen : eine offene
--    Erinnerung, nicht zwei). Keine dritte. Titel « Erinnerung:
--    Leistungsnachweis zur Unterschrift », Text, ziel und daten der Anfrage.
--  · DER RÜCKZUG — dieselbe Aufgabe : ERLEDIGT ist eine Anfrage, wenn
--      – die Fassung fehlt (dokumentId nicht mehr in state:dokumente),
--      – ihr zustand unterschrieben, abgelehnt oder archiviert ist,
--      – der Mann sie unterschrieben hat (eine Unterschrift mit seiner maId ;
--        ohne maId und ohne geraet : sein Name, istMeineUnterschrift),
--      – eine neuere Version derselben Kette besteht (versionsOrdnung), oder
--      – die Freigabe dieser Version zurückgenommen ist (letzteFreigabe) ;
--    dann werden die Anfrage UND ihre Erinnerungen zurückgezogen (nicht gelöscht).
--  Quelle : app_state state:dokumente — der Text, den die Lot-B-Uhr jede Minute
--  nachzieht (dokumente-blob-nachzug). Unlesbar oder keine Liste → nichts (n°266).
--  Notschalter ohne DDL : read_from["ln:unterschrift_server"] = "aus".
--
-- PUSH : jede Erinnerung ist eine NEUE Zeile (empfaenger_id, push_* = null) —
--  die Kette push-dispatch stellt sie zu ; maZielTab({tab:"heute"}) = « heute »,
--  wo die Mappe « zur Unterschrift » steht.
--
-- NICHT GEÄNDERT : die Familie ln-unterschrift:* (« Fehlende Unterschrift
--  anfordern », unterschriftAnfordern.js), dokument_setzen, die Dokumente.
--
-- ROLLBACK :
--   drop function if exists public.ln_unterschrift_erinnern(date);
-- Bank : src/__tests__/audit-e6/e6-unterweisung-und-ln-glocken-pglite.test.js
-- =============================================================================

create or replace function public.ln_unterschrift_erinnern(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_docs jsonb; x record; d jsonb; r jsonb;
  v_ma text; v_name text; v_erledigt boolean; v_tage int; v_ver double precision; v_wurzel text; v_letzte text;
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
    select distinct on (n.quelle_id) n.quelle_id, n.an, n.typ, n.text, n.ziel, n.daten,
           (select min(m.created_at) from public.notifications m
             where m.quelle_id = n.quelle_id and m.zurueckgezogen_am is null) as seit
      from public.notifications n
     where n.zurueckgezogen_am is null
       and n.typ = 'ln_unterschrift_angefordert'
       and n.quelle_id like 'ln-zur-unterschrift:%'
       and n.quelle_id !~ ':erinnerung:[0-9]+$'
       and n.an like 'ma:_%'
     order by n.quelle_id, n.created_at
  loop
    v_offen := v_offen + 1;
    v_ma := substr(x.an, 4);
    d := (select e from jsonb_array_elements(v_docs) with ordinality a(e, o)
           where jsonb_typeof(e) = 'object' and public.uk_js_text(e -> 'id') = (x.daten ->> 'dokumentId')
           order by o desc limit 1);
    v_erledigt := d is null;
    if not v_erledigt then
      v_ver := coalesce(nullif(nullif(public.uk_js_zahl(d -> 'version'), 'NaN'), 0), 1);
      v_wurzel := coalesce(nullif(case when jsonb_typeof(d -> 'wurzel') = 'string' then d ->> 'wurzel' end, ''), public.uk_js_text(d -> 'id'));
      select m.name into v_name from public.mitarbeiter m where m.source_key = v_ma and m.deleted_at is null limit 1;
      -- letzteFreigabe : die letzte gültige Entscheidung freigabe/freigabe_zurueckgenommen DIESER Version
      v_letzte := (select e ->> 'art' from jsonb_array_elements(case when jsonb_typeof(d -> 'entscheidungen') = 'array' then d -> 'entscheidungen' else '[]' end)
                     with ordinality a(e, o)
                    where jsonb_typeof(e) = 'object' and (e ->> 'art') in ('freigabe', 'freigabe_zurueckgenommen')
                      and btrim(coalesce(e ->> 'am', '')) <> '' and btrim(coalesce(e ->> 'von', '')) <> ''
                      and public.uk_js_zahl(e -> 'version') = v_ver
                    order by o desc limit 1);
      v_erledigt := (d ->> 'zustand') in ('unterschrieben', 'abgelehnt', 'archiviert')
        or coalesce(v_letzte, '') <> 'freigabe'
        or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(d -> 'unterschriften') = 'array' then d -> 'unterschriften' else '[]' end) u
                    where jsonb_typeof(u) = 'object'
                      and (btrim(coalesce(u ->> 'maId', '')) = v_ma
                           or (btrim(coalesce(u ->> 'maId', '')) = '' and btrim(coalesce(u ->> 'geraet', '')) = ''
                               and v_name is not null and lower(btrim(u ->> 'name')) = lower(btrim(v_name)))))
        or exists (select 1 from jsonb_array_elements(v_docs) e
                    where jsonb_typeof(e) = 'object'
                      and coalesce(nullif(case when jsonb_typeof(e -> 'wurzel') = 'string' then e ->> 'wurzel' end, ''), public.uk_js_text(e -> 'id')) = v_wurzel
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
      v_tage := v_heute - (x.seit at time zone 'Europe/Berlin')::date;
      if v_tage >= 2 then
        r := public.e6_glocke_setzen(x.an, x.quelle_id || ':erinnerung:' || case when v_tage >= 4 then '2' else '1' end,
               x.typ, 'wichtig', 'Erinnerung: Leistungsnachweis zur Unterschrift', x.text, x.ziel,
               coalesce(x.daten, '{}'::jsonb) || jsonb_build_object('erinnerung', case when v_tage >= 4 then 2 else 1 end));
        v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
        v_unver := v_unver + (r ->> 'unveraendert')::int;
        if v_tage >= 4 then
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
revoke all on function public.ln_unterschrift_erinnern(date) from public, anon, authenticated;
comment on function public.ln_unterschrift_erinnern(date) is
  'AUD E6 ③ (05.11.2026) : Erinnerung an die LN-Anfrage « zur Unterschrift » (ln-zur-unterschrift:) zu J+2 und J+4, höchstens zwei ; Rückzug von Anfrage und Erinnerungen, sobald unterschrieben, abgelehnt, archiviert, ersetzt oder die Freigabe zurückgenommen ist. Notschalter : read_from["ln:unterschrift_server"] = "aus".';
