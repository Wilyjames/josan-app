-- =============================================================================
-- SRV3-GRUND · 20261223651000 · DIE NACHTGLOCKE « DOKUMENT LÄUFT AB », GLEICHES ERGEBNIS, OHNE DAS QUADRAT (23.12.2026)
-- =============================================================================
-- CONSTAT : la tâche ma-fristen-glocken prend 7,5 s en production. Reproduit sur PostgreSQL 17.6 à sa taille (571 documents,
--  32 types, données inventées) : 3 à 4 s, presque tout dans dok_ablauf_ma_soll et dok_ablauf_ma_glocken.
-- CAUSES : ① un objet jsonb de tous les gagnants, documents compris, recopié à chaque document ; ② le Soll calculé deux fois ;
--  ③ pour chaque avis ouvert, toute la liste des documents relue ; ④ la liste des types parcourue pour chaque document.
-- CORRECTION : ① groupes par clé, un seul gagnant en main ; ② une fois ; ③ et ④ une carte faite une fois. Les règles ne
--  changent pas d'un mot. Mêmes lignes, même ordre, mêmes écritures (banc : ancien et nouveau corps comparés).
-- N'AGIT QUE si les deux corps en place sont ceux attendus (md5) ; sinon avertissement, rien de changé.
-- DROITS, search_path, signature : inchangés (create or replace). Aucune donnée touchée.
-- RÜCKWEG : supabase/rollback/20261223651000_dok_ablauf_schnell_1223_inverse.sql
-- BANC : src/__tests__/srv3-grund-1223/dok-ablauf-schnell-pglite.test.js
-- =============================================================================
do $srv3$
declare a text; b text;
begin
  select md5(replace(p.prosrc, E'\r', '')) into a from pg_proc p where p.oid = to_regprocedure('public.dok_ablauf_ma_soll(date)');
  select md5(replace(p.prosrc, E'\r', '')) into b from pg_proc p where p.oid = to_regprocedure('public.dok_ablauf_ma_glocken(date)');
  if a = 'aa9a30ac8810975171aefbdb4495cf86' and b = '4acf213e1c1dedcc78a7e50873eb9d0b' then raise notice 'SRV3 651000 : déjà posée'; return; end if;
  if a is distinct from '35145a3ce6f4033254fa5e8b851bacb8' or b is distinct from '93c264e3334d221173e0f1b3a4c8e204' then
    raise warning 'SRV3 651000 : corps inattendu (% / %), rien de changé', a, b; return;
  end if;
  execute $neu1$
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
  v_sieger jsonb[] := '{}'; v_bisher jsonb; v_key text; v_key_vor text; v_karte jsonb := '{}'::jsonb;   -- SRV3 20261223651000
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
  -- SRV3 20261223651000 : les documents arrivent GROUPÉS par clé (dans la clé : l'ordre de la liste, comme avant) ; seul le
  -- meilleur du groupe courant est gardé, au lieu d'un objet de tous les gagnants recopié à chaque document. L'ordre des
  -- groupes est celui de jsonb_each (longueur en octets, puis octets) : mêmes lignes, même ordre.
  select coalesce(jsonb_object_agg(x ->> 'id', x order by o), '{}'::jsonb) into v_karte
    from jsonb_array_elements(v_typen) with ordinality a(x, o) where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'id') = 'string';
  for d, v_key in
    select z.x, z.k from (select x, o, public.uk_js_text(x -> 'mitarbeiterId') || '|' || public.uk_js_text(x -> 'typId') as k
                            from (select x, o from jsonb_array_elements(v_docs) with ordinality a(x, o) where jsonb_typeof(x) = 'object' offset 0) y
                           where not public.uk_js_wahr(x -> 'deletedAt')) z
     order by octet_length(z.k), z.k collate "C", z.o
  loop
    if v_key is distinct from v_key_vor then
      if v_bisher is not null then v_sieger := array_append(v_sieger, v_bisher); end if;
      v_bisher := null; v_key_vor := v_key;
    end if;
    t := null;                                                              -- new Map(typen) : der LETZTE gleiche Schlüssel gewinnt
    if jsonb_typeof(d -> 'typId') = 'string' then t := v_karte -> (d ->> 'typId'); else   -- SRV3 : la carte des types, faite une fois
    for tt in select x from jsonb_array_elements(v_typen) x loop
      if jsonb_typeof(tt) = 'object' and (tt -> 'id') is not distinct from (d -> 'typId') then t := tt; end if;
    end loop;
    end if;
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
      v_bisher := jsonb_build_object(
        'dok', d, 'deckt', v_deckt, 'alarm', v_alarm, 'reich', v_reich, 'st', v_st, 'tage', v_tage,
        'typ', coalesce(t, 'null'::jsonb), 'fehlt', v_fehlt, 'neu', v_neu, 'kennung', v_kennung);
    end if;
  end loop;

  if v_bisher is not null then v_sieger := array_append(v_sieger, v_bisher); end if;
  for e in select u.m from unnest(v_sieger) with ordinality u(m, o) order by u.o loop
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
end $function$
$neu1$;
  execute $neu2$
CREATE OR REPLACE FUNCTION public.dok_ablauf_ma_glocken(p_heute date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  s record; r jsonb; v_s jsonb; v_liste jsonb[];   -- SRV3 20261223651000
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_soll int := 0;
begin
  if coalesce((select c.value ->> 'dokumente:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into strict v_s from public.app_state a where a.key = 'state:verwaltung';
    if jsonb_typeof(v_s -> 'maDokumente') <> 'array' then raise exception 'maDokumente ist keine Liste'; end if;
    v_liste := array(select to_jsonb(z) from public.dok_ablauf_ma_soll(p_heute) z);   -- SRV3 : le Soll une seule fois
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  for s in select u.z ->> 'an' as an, u.z ->> 'quelle_id' as quelle_id, u.z ->> 'typ' as typ, u.z ->> 'prioritaet' as prioritaet, u.z ->> 'titel' as titel,
                  u.z ->> 'text' as text, u.z -> 'ziel' as ziel, u.z -> 'daten' as daten from unnest(v_liste) with ordinality u(z, o) order by u.o loop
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
  -- SRV3 : le dernier document de chaque id, préparé UNE fois (avant : toute la liste relue pour chaque avis)
  with letzt as materialized (
    select distinct on (k) k, public.uk_js_wahr(e -> 'deletedAt') as weg,
           case when public.uk_js_wahr(e -> 'ablaufAm') then public.uk_js_text(e -> 'ablaufAm') else '' end as ablauf
      from (select e, o, public.uk_js_text(e -> 'id') as k from jsonb_array_elements(v_s -> 'maDokumente') with ordinality a(e, o) where jsonb_typeof(e) = 'object') y
     order by k, o desc)
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and x.typ = 'dokument_ablauf'
     and x.quelle_id ~ '^dok-ablauf-ma:[^:]+:[^:]*:[^:]+$'
     and not exists (select 1 from letzt l where l.k = (regexp_match(x.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1]
                        and not l.weg and l.ablauf = (regexp_match(x.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1]);
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll,
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $function$
$neu2$;
end $srv3$;
