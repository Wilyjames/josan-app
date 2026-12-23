-- INVERSE de 20261223651000 (SRV3-GRUND) : les deux corps d'avant, à l'identique. Aucune donnée touchée.
CREATE OR REPLACE FUNCTION public.dok_ablauf_ma_soll(p_heute date DEFAULT NULL::date)
 RETURNS TABLE(quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_s jsonb; v_docs jsonb; v_typen jsonb;
  d jsonb; t jsonb; tt jsonb; w jsonb; v_fehlt boolean;
  v_mass jsonb := '{}'::jsonb; v_bisher jsonb; v_key text;
  v_tag date; v_tage int; v_gueltig boolean; v_deckt boolean; v_st text; v_alarm boolean; v_reich text;
  v_max double precision; v_besser boolean; v_pruef text;
  v_p046 boolean := coalesce((select c.value ->> 'verwaltung:pruefung_nach_aenderung' = 'an' from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);   -- p046 ① serveur (12.11.2026)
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
      when v_p046 and public.uk_js_wahr(d -> 'pruefungOffenSeit') then 'ungeprueft'   -- p046 ① : même règle que le client (verwaltung/logic.js dokumentPruefung)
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
end $function$;
CREATE OR REPLACE FUNCTION public.dok_ablauf_ma_glocken(p_heute date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  s record; r jsonb; v_s jsonb;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_soll int := 0;
begin
  if coalesce((select c.value ->> 'dokumente:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into strict v_s from public.app_state a where a.key = 'state:verwaltung';
    if jsonb_typeof(v_s -> 'maDokumente') <> 'array' then raise exception 'maDokumente ist keine Liste'; end if;
    perform 1 from public.dok_ablauf_ma_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  for s in select * from public.dok_ablauf_ma_soll(p_heute) loop
    v_soll := v_soll + 1;
    r := public.e6_glocke_setzen(s.an, s.quelle_id, s.typ, s.prioritaet, s.titel, s.text, s.ziel, s.daten);
    v_geschr := v_geschr + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    v_fremd := v_fremd + (r ->> 'fremder_absender')::int;
    if (r ->> 'empfaenger')::int = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- veralteteAblaufMeldungen : Dokument fehlt, gelöscht oder ein anderes ablaufAm
  -- (new Map(maDokumente.map(d => [String(d.id), d])) : das LETZTE gleiche id)
  perform set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and x.typ = 'dokument_ablauf'
     and x.quelle_id ~ '^dok-ablauf-ma:[^:]+:[^:]*:[^:]+$'
     and not exists (
       select 1 from (
         select e from jsonb_array_elements(v_s -> 'maDokumente') with ordinality a(e, o)
          where jsonb_typeof(e) = 'object' and public.uk_js_text(e -> 'id') = (regexp_match(x.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1]
          order by o desc limit 1) letzt
        where not public.uk_js_wahr(letzt.e -> 'deletedAt')
          and (case when public.uk_js_wahr(letzt.e -> 'ablaufAm') then public.uk_js_text(letzt.e -> 'ablaufAm') else '' end)
              = (regexp_match(x.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1]);
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll,
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $function$;
