-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ① bis — DIE ERNEUERUNG BRINGT DIE GLOCKE ZUM
-- SCHWEIGEN, GLEICH IN WELCHER REIHENFOLGE DIE LISTE STEHT.
-- =============================================================================
-- BEFUND (Lot E6, Bank e6-dokument-ablauf-ma-glocken-pglite, Fall d3/d3b) :
--  zwei Exemplare desselben Typs für dieselbe Person, beide DECKEND (gültig UND
--  geprüft) : d3 (läuft am 08.11. ab, in der Warnfrist → alarmiert) und seine
--  Erneuerung d3b (bis 2028, alarmiert nicht). Die Regel von laeuftAbListe
--  verlangte zwischen zwei deckenden Exemplaren GLEICHEN Alarm, bevor die
--  Reichweite zählte : stand d3b NACH d3 in der Liste, blieb d3 maßgeblich und
--  « Dein Dokument läuft ab » läutete trotz Erneuerung ; stand d3b davor,
--  schwieg die Glocke. dok_ablauf_ma_soll (20261105040000) bildete dasselbe ab.
--
-- REGEL (Client und Server, Zeichen für Zeichen dieselbe ; logic.js
--  laeuftAbListe) : je `${mitarbeiterId}|${typId}` macht das Exemplar das
--  Gesetz, das
--   1. DECKT (gültig UND geprüft) — vor jedem, das nicht deckt ;
--   2. unter deckenden : am weitesten reicht (ablaufAm, ohne Datum = 9999-12-31) ;
--   3. unter nicht deckenden : alarmiert (abgelaufen / läuft ab), dann am
--      weitesten reicht ;
--   4. bei gleicher Reichweite : das jüngere (createdAt, dann id, Textvergleich).
--  Ergebnis unabhängig von der Reihenfolge der Liste (Ausnahme : zwei
--  Einträge mit derselben id UND demselben createdAt — dann der erste, wie bisher).
--
-- WAS : nur public.dok_ablauf_ma_soll(date) wird ersetzt (create or replace,
--  gleiche Signatur, gleiche Rechte). dok_ablauf_ma_glocken, e6_glocke_setzen,
--  der Takt (040300) bleiben unverändert. Der Client trägt dieselbe Regel im
--  selben Commit (src/modules/verwaltung/logic.js laeuftAbListe).
--
-- WIRKUNG beim nächsten Lauf : eine bereits gesendete Glocke eines Exemplars,
--  das nicht mehr maßgeblich ist, wird NICHT zurückgezogen (der Rückzug folgt
--  wie beim Client veralteteAblaufMeldungen : Dokument fehlt/gelöscht/anderes
--  ablaufAm) ; es kommt nur keine neue Stufe dazu.
--
-- ROLLBACK : 20261105040000 (Abschnitt ① dok_ablauf_ma_soll) erneut ausführen.
-- Bank : src/__tests__/audit-e6/e6-dokument-ablauf-ma-glocken-pglite.test.js
--  (« ① bis », beide Reihenfolgen, Client und Server).
-- =============================================================================

create or replace function public.dok_ablauf_ma_soll(p_heute date default null)
returns table (quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_s jsonb; v_docs jsonb; v_typen jsonb;
  d jsonb; t jsonb; tt jsonb; w jsonb; v_fehlt boolean;
  v_mass jsonb := '{}'::jsonb; v_bisher jsonb; v_key text;
  v_tag date; v_tage int; v_gueltig boolean; v_deckt boolean; v_st text; v_alarm boolean; v_reich text;
  v_max double precision; v_besser boolean; v_pruef text;
  v_neu text; v_kennung text; v_juenger boolean; v_bdeckt boolean; v_balarm boolean; v_breich text;
  e record; v_stufe double precision; v_stufe_txt text; v_weg boolean; v_ma text; v_iso date;
  v_typname text; v_datum text; v_ablauf text;
begin
  -- Quelle wie die Passe (norm(sGet(VERWALTUNG_KEY))) ; ein unlesbarer Wert wirft (→ ③ tut nichts)
  select a.value::jsonb into v_s from public.app_state a where a.key = 'state:verwaltung';
  v_docs := case when jsonb_typeof(v_s -> 'maDokumente') = 'array' then v_s -> 'maDokumente' else '[]' end;
  v_typen := case when jsonb_typeof(v_s -> 'dokumentTypen') = 'array' then v_s -> 'dokumentTypen' else '[]' end;

  -- laeuftAbListe : das maßgebliche Exemplar je `${mitarbeiterId}|${typId}`
  for d in select x from jsonb_array_elements(v_docs) x loop
    if jsonb_typeof(d) <> 'object' then continue; end if;
    if public.uk_js_wahr(d -> 'deletedAt') then continue; end if;
    v_key := public.uk_js_text(d -> 'mitarbeiterId') || '|' || public.uk_js_text(d -> 'typId');
    t := null;                                                              -- new Map(typen) : der LETZTE gleiche Schlüssel gewinnt
    for tt in select x from jsonb_array_elements(v_typen) x loop
      if jsonb_typeof(tt) = 'object' and (tt -> 'id') is not distinct from (d -> 'typId') then t := tt; end if;
    end loop;
    v_fehlt := t is null or not (t ? 'warnungTage');
    w := case when t is null then null else t -> 'warnungTage' end;
    v_tag := case when public.uk_js_wahr(d -> 'ablaufAm') then public.e6_js_berlin_tag(d -> 'ablaufAm') end;
    v_tage := v_tag - v_heute;
    v_gueltig := not public.uk_js_wahr(d -> 'ablaufAm') or v_tage is null or v_tage >= 0;   -- tageBis null >= 0 : wahr
    v_pruef := case
      when jsonb_typeof(d -> 'pruefung') = 'object' and (d -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig')
           and jsonb_typeof(d -> 'pruefung' -> 'status') = 'string' then d -> 'pruefung' ->> 'status'
      when left(case when public.uk_js_wahr(d -> 'createdAt') then public.uk_js_text(d -> 'createdAt') else '' end, 10) collate "C" < '2026-08-04' then 'geprueft'
      else 'ungeprueft' end;
    v_deckt := v_gueltig and v_pruef = 'geprueft';
    -- dokumentStatus(ablaufAm, t && t.warnungTage)
    if not public.uk_js_wahr(d -> 'ablaufAm') or v_tage is null then v_st := 'unbefristet';
    elsif v_tage < 0 then v_st := 'abgelaufen';
    else
      v_max := public.e6_warn_max(w, v_fehlt);
      v_st := case when v_max is not null and v_tage <= v_max then 'laeuft_ab' else 'gueltig' end;
    end if;
    v_alarm := v_st in ('abgelaufen', 'laeuft_ab');
    v_reich := case when public.uk_js_wahr(d -> 'ablaufAm') then public.uk_js_text(d -> 'ablaufAm') else '9999-12-31' end;
    -- 20261105050000 : ordnungsunabhängig (logic.js laeuftAbListe, gleiche Regel) —
    -- zwei DECKENDE : das weiter reichende, bei gleicher Reichweite das jüngere
    -- (createdAt, dann id) ; keines deckt : das alarmierende, sonst wie oben.
    v_neu := case when public.uk_js_wahr(d -> 'createdAt') then public.uk_js_text(d -> 'createdAt') else '' end;
    v_kennung := case when public.uk_js_wahr(d -> 'id') then public.uk_js_text(d -> 'id') else '' end;
    v_bisher := v_mass -> v_key;
    if v_bisher is null then
      v_besser := true;
    else
      v_bdeckt := (v_bisher ->> 'deckt')::boolean;
      v_balarm := (v_bisher ->> 'alarm')::boolean;
      v_breich := v_bisher ->> 'reich';
      v_juenger := v_neu collate "C" > (v_bisher ->> 'neu') collate "C"
        or (v_neu = (v_bisher ->> 'neu') and v_kennung collate "C" > (v_bisher ->> 'kennung') collate "C");
      v_besser := (v_deckt and not v_bdeckt)
        or (v_deckt and v_bdeckt
            and (v_reich collate "C" > v_breich collate "C" or (v_reich = v_breich and v_juenger)))
        or (not v_deckt and not v_bdeckt and v_alarm and not v_balarm)
        or (not v_deckt and not v_bdeckt and v_alarm = v_balarm
            and (v_reich collate "C" > v_breich collate "C" or (v_reich = v_breich and v_juenger)));
    end if;
    if v_besser then
      v_mass := v_mass || jsonb_build_object(v_key, jsonb_build_object(
        'dok', d, 'deckt', v_deckt, 'alarm', v_alarm, 'reich', v_reich, 'st', v_st, 'tage', v_tage,
        'typ', coalesce(t, 'null'::jsonb), 'fehlt', v_fehlt, 'neu', v_neu, 'kennung', v_kennung));
    end if;
  end loop;

  for e in select value as m from jsonb_each(v_mass) loop
    v_st := e.m ->> 'st';
    if v_st not in ('laeuft_ab', 'abgelaufen') then continue; end if;
    d := e.m -> 'dok';
    t := case when jsonb_typeof(e.m -> 'typ') = 'object' then e.m -> 'typ' end;
    v_weg := v_st = 'abgelaufen';
    -- maFehlt : !!mitarbeiterId && !maById.has(mitarbeiterId) — dann nur das Büro ; ohne mitarbeiterId : niemand
    if not public.uk_js_wahr(d -> 'mitarbeiterId') then continue; end if;
    v_ma := public.uk_js_text(d -> 'mitarbeiterId');
    if not exists (select 1 from public.mitarbeiter m where m.source_key = v_ma and m.deleted_at is null) then continue; end if;
    -- warnStufe
    if v_weg then v_stufe := null; v_stufe_txt := 'abgelaufen';
    else
      v_stufe := public.e6_warn_stufe(case when t is null then null else t -> 'warnungTage' end, (e.m ->> 'fehlt')::boolean, (e.m ->> 'tage')::int);
      v_stufe_txt := case when v_stufe is null then '0'
                          when v_stufe = trunc(v_stufe) then trunc(v_stufe)::bigint::text else v_stufe::text end;
    end if;
    -- maAblaufFaellig(ablaufAm, weg ? 0 : stufe) : Tag des Übertritts >= Stichtag
    v_ablauf := case when public.uk_js_wahr(d -> 'ablaufAm') then public.uk_js_text(d -> 'ablaufAm') else '' end;
    v_iso := public.uk_js_tag(left(v_ablauf, 10));
    if v_iso is null then continue; end if;
    if not v_weg and coalesce(v_stufe, 0) > 0 then v_iso := v_iso - trunc(v_stufe)::int; end if;
    if to_char(v_iso, 'YYYY-MM-DD') collate "C" < '2026-09-05' then continue; end if;   -- MA_ABLAUF_STICHTAG
    v_typname := case when t is not null and public.uk_js_wahr(t -> 'name') then public.uk_js_text(t -> 'name') else '?' end;
    v_datum := case when v_ablauf <> '' then public.uk_js_berlin_datum(d -> 'ablaufAm') else '—' end;
    quelle_id := 'dok-ablauf-ma:' || public.uk_js_text(d -> 'id') || ':' || v_ablauf || ':' || v_stufe_txt;
    an := 'ma:' || v_ma;
    typ := 'dokument_ablauf';
    prioritaet := 'wichtig';                                                -- « hoch » / « wichtig » → wichtig (glocke_senden, n°344)
    titel := case when v_weg then 'Dein Dokument ist abgelaufen' else 'Dein Dokument läuft ab' end;
    text := case when v_weg
      then v_typname || ' — abgelaufen seit ' || v_datum || ' · nicht mehr planbar'
      else v_typname || ' — gültig bis ' || v_datum || ' · Bitte lade das neue Dokument in deiner Personalakte hoch.' end;
    ziel := '{"tab": "profil"}'::jsonb;
    daten := jsonb_build_object('textTeile', case when v_weg
      then jsonb_build_array(jsonb_build_object('v', v_typname), jsonb_build_object('v', '—'), jsonb_build_object('t', 'abgelaufen seit'),
             jsonb_build_object('v', v_datum), jsonb_build_object('v', '·'), jsonb_build_object('t', 'nicht mehr planbar'))
      else jsonb_build_array(jsonb_build_object('v', v_typname), jsonb_build_object('v', '—'), jsonb_build_object('t', 'gültig bis'),
             jsonb_build_object('v', v_datum), jsonb_build_object('v', '·'),
             jsonb_build_object('t', 'Bitte lade das neue Dokument in deiner Personalakte hoch.')) end);
    return next;
  end loop;
end $$;
revoke all on function public.dok_ablauf_ma_soll(date) from public, anon, authenticated;
comment on function public.dok_ablauf_ma_soll(date) is
  'AUD E6 ① (05.11.2026, Regel 20261105050000) : die Glocken « Dein Dokument läuft ab / ist abgelaufen » an den Träger (dok-ablauf-ma:), die verwaltungRepository.dokumentAblaufMelden an diesem Tag senden würde — dieselben Kennungen, Empfänger, Texte, textTeile.';
