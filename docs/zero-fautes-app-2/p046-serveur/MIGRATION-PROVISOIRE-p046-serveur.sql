-- =============================================================================
--  p046 ① SERVEUR (12.11.2026, M2.reste-partiel) — NOM PROVISOIRE, numéro demandé
--  à A.mig (plage M2 420000–429999). À poser par A sous son numéro ; ce fichier
--  vit HORS de supabase/migrations tant qu'il n'a pas de numéro.
--
--  LE MIROIR DU CLIENT. Côté client (branche m2/zero-fautes-app-2-1112) :
--  verwaltung/logic.js dokumentPruefung — une pièce dont le contenu a changé
--  après son contrôle porte « pruefungOffenSeit » et redevient « ungeprueft »,
--  même si elle est antérieure au Stichtag 2026-08-04 (le Bestandsschutz ne
--  couvre plus une pièce changée). Interrupteur verwaltung:pruefung_nach_aenderung
--  (app_config.read_from = "an" ; absent = AUS = au bit près d'avant).
--
--  LES DEUX COPIES SERVEUR DE LA MÊME RÈGLE, rejouées à l'identique sauf UNE
--  branche « when » et UNE variable lue une fois :
--   ① planbar_medizinisch(jsonb)   — dernière version 20261110111100
--   ② dok_ablauf_ma_soll(date)     — dernière version 20261105050000
--  NON TOUCHÉ : signatures, volatilité, security definer, search_path, droits
--  (revoke / grant rejoués à l'identique), commentaires.
--  REJOUABLE : create or replace + revoke / grant.
--  Banc : src/__tests__/zero-fautes-app-2/p046-serveur-pruefung-nach-aenderung-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.planbar_medizinisch(p_fragen jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vw     jsonb;
  v_sd     jsonb;
  v_regel0 text;
  v_ktx    jsonb;
  v_fenster daterange := public.planbar_medizinisch_fenster();
  v_typen  jsonb := '[]'::jsonb;   -- [{id, pflicht, fuer:[clés], aus}] des types cachés qui sont une Voraussetzung
  v_ausser jsonb;                  -- HOTFIX SPERRE 10.11.2026 : les clés de Helfer, Bahnerder, SAS
  v_med    text[];
  v_docs   jsonb;                  -- maId → ses pièces de ces types, dans l'ordre du dossier, sans les supprimées
  f        jsonb;
  t        jsonb;
  d        jsonb;
  v_aus    jsonb := '[]'::jsonb;
  v_gr     jsonb;
  v_ma     text;
  v_tag    date;
  v_regel  text;
  v_ab     date;
  v_gue    boolean;
  v_pr     text;
  v_p046   boolean := coalesce((select c.value ->> 'verwaltung:pruefung_nach_aenderung' = 'an' from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);   -- p046 ① serveur (12.11.2026) : l'interrupteur, lu UNE fois
  v_zae    boolean;
  b_da     boolean;
  b_zae    boolean;
  b_gue    boolean;
  b_ab     text;
  v_motiv  text;
  v_n      int := 0;
begin
  if not public.planbar_medizinisch_berechtigt() then
    raise exception 'planbar_medizinisch : keine Berechtigung' using errcode = '42501';
  end if;
  if jsonb_typeof(p_fragen) <> 'array' then
    raise exception 'planbar_medizinisch : fragen ist keine Liste' using errcode = '22023';
  end if;
  if jsonb_array_length(p_fragen) > 5000 then
    raise exception 'planbar_medizinisch : höchstens 5000 Fragen je Aufruf' using errcode = '22023';
  end if;
  -- toutes les questions d'abord : une seule hors de l'horizon refuse l'appel entier
  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_n := v_n + 1;
    if jsonb_typeof(f) <> 'object' or btrim(coalesce(f ->> 'maId', '')) = '' or coalesce(f ->> 'datum', '') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'planbar_medizinisch : Frage % ohne maId oder Datum (JJJJ-MM-TT)', v_n using errcode = '22023';
    end if;
    begin
      v_tag := (f ->> 'datum')::date;
    exception when others then
      raise exception 'planbar_medizinisch : Frage % — Datum ungültig', v_n using errcode = '22023';
    end;
    if not (v_fenster @> v_tag) then
      raise exception 'planbar_medizinisch : Frage % — Datum % außerhalb des Zeitraums % (Lohn des Vormonats bis Planung)', v_n, v_tag, v_fenster
        using errcode = '22023';
    end if;
  end loop;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  exception when others then v_vw := null;
  end;
  begin
    select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  v_regel0 := case when v_sd ->> 'dokumentRegel' = 'auch_fehlend' then 'auch_fehlend' else 'nur_abgelaufen' end;
  v_ktx := public.app_state_fn_kontext(coalesce(v_sd, '{}'::jsonb));
  -- HOTFIX SPERRE 10.11.2026 : les fonctions que Bahnarzt et Psycho ne ferment pas, avec la même clé que `fuer`
  v_ausser := jsonb_build_array(public.app_state_fn_schluessel('HELFER', v_ktx), public.app_state_fn_schluessel('BAE', v_ktx),
                                public.app_state_fn_schluessel('SAS', v_ktx));
  -- les types dont les pièces sont cachées (médical, ou non classé), avec leurs clés — calculées ICI
  for t in select x from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) x loop
    if jsonb_typeof(t) <> 'object' then continue; end if;
    if nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch' then continue; end if;
    v_typen := v_typen || jsonb_build_array(jsonb_build_object('id', t ->> 'id', 'pflicht', public.app_state_js_wahr(t -> 'pflicht'),
      -- HOTFIX SPERRE 10.11.2026 : un Pflicht dont le nom contient « bahnarzt » ou « psycholog » (pflichtAusnahme.js)
      'aus', public.app_state_js_wahr(t -> 'pflicht')
             and translate(lower(coalesce(case when jsonb_typeof(t -> 'name') in ('string', 'number', 'boolean') then t ->> 'name' end, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)',
      'fuer', coalesce((select jsonb_agg(k order by n) from (
                 select k, min(n) as n from (
                   select public.app_state_fn_schluessel(case when jsonb_typeof(e) = 'string' then e #>> '{}' when jsonb_typeof(e) in ('number', 'boolean') then e::text else '' end, v_ktx) as k, n
                     from jsonb_array_elements(case when jsonb_typeof(t -> 'voraussetzungFuerFunktionen') = 'array' then t -> 'voraussetzungFuerFunktionen' else '[]' end)
                          with ordinality y(e, n)) z
                  where k is not null group by k) w), '[]'::jsonb)));
  end loop;
  -- istVoraussetzung sans fonctions (« pour quelqu'un ») : Pflicht, ou au moins une fonction visée
  v_typen := coalesce((select jsonb_agg(x.ty order by x.n) from jsonb_array_elements(v_typen) with ordinality x(ty, n)
                        where (x.ty ->> 'pflicht')::boolean or jsonb_array_length(x.ty -> 'fuer') > 0), '[]'::jsonb);
  v_med := array(select y.ty ->> 'id' from jsonb_array_elements(v_typen) y(ty));
  v_docs := coalesce((select jsonb_object_agg(m, ds) from (
              select x.e ->> 'mitarbeiterId' as m, jsonb_agg(x.e order by x.n) as ds
                from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array' then v_vw -> 'maDokumente' else '[]' end) with ordinality x(e, n)
               where jsonb_typeof(x.e) = 'object' and (x.e ->> 'typId') = any (v_med)
                 and not public.app_state_js_wahr(x.e -> 'deletedAt') and x.e ->> 'mitarbeiterId' is not null
               group by 1) g), '{}'::jsonb);

  for f in select x from jsonb_array_elements(p_fragen) x loop
    v_ma := btrim(f ->> 'maId');
    v_tag := (f ->> 'datum')::date;
    v_regel := v_regel0;   -- TOUR 3 (mineur d) : le régime de la maison (app:stammdaten), jamais celui du client
    v_gr := '[]'::jsonb;
    for t in select x from jsonb_array_elements(v_typen) x loop
      -- l'exemplaire qui compte : celui qui SATISFAIT s'il existe, sinon le plus récent
      b_da := false; b_zae := false; b_gue := false; b_ab := '';
      for d in select x from jsonb_array_elements(coalesce(v_docs -> v_ma, '[]')) x where x ->> 'typId' = t ->> 'id' loop
        if not public.app_state_js_wahr(d -> 'ablaufAm') then
          v_gue := true;
        else
          v_ab := public.app_state_js_tag(d -> 'ablaufAm');
          v_gue := v_ab is null or v_ab >= v_tag;
        end if;
        v_pr := case when public.app_state_js_wahr(d -> 'pruefung') and (d -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig')
                     then d -> 'pruefung' ->> 'status'
                     when v_p046 and public.app_state_js_wahr(d -> 'pruefungOffenSeit') then 'ungeprueft'   -- p046 ① : pièce changée après le contrôle = plus de Bestandsschutz
                     when left(case when public.app_state_js_wahr(d -> 'createdAt') then d ->> 'createdAt' else '' end, 10) collate "C" < '2026-08-04' collate "C"
                     then 'geprueft' else 'ungeprueft' end;
        v_zae := v_gue and v_pr = 'geprueft';
        if not b_da or (v_zae and not b_zae)
           or (v_zae = b_zae and (case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end) collate "C" > b_ab collate "C") then
          b_da := true; b_zae := v_zae; b_gue := v_gue;
          b_ab := case when public.app_state_js_wahr(d -> 'ablaufAm') then d ->> 'ablaufAm' else '' end;
        end if;
      end loop;
      v_motiv := case when b_da and not b_zae then case when b_gue then 'ungeprueft' else 'abgelaufen' end
                      when not b_da and v_regel = 'auch_fehlend' then 'fehlt'
                      else null end;
      if v_motiv is not null then
        -- betroffeneFunktionen « pour quelqu'un » : un Pflicht ferme tout (aucune nommée), sinon ses fonctions
        v_gr := v_gr || jsonb_build_array(jsonb_build_object('motiv', v_motiv,
                  'funktionen', case when (t ->> 'pflicht')::boolean then '[]'::jsonb else t -> 'fuer' end)
                  -- HOTFIX SPERRE 10.11.2026 : ce motif Pflicht ne ferme pas Helfer, Bahnerder, SAS — le client le lit
                  || case when (t ->> 'aus')::boolean then jsonb_build_object('ausser', v_ausser) else '{}'::jsonb end);
      end if;
    end loop;
    -- deux types en défaut avec le même motif sur les mêmes fonctions : un seul motif (ni type ni nombre)
    v_gr := coalesce((select jsonb_agg(distinct g) from jsonb_array_elements(v_gr) g), '[]'::jsonb);
    v_aus := v_aus || jsonb_build_array(jsonb_build_object('maId', v_ma, 'datum', f ->> 'datum',
               'planbar', jsonb_array_length(v_gr) = 0, 'gruende', v_gr));
  end loop;
  return v_aus;
end;
$$;
revoke all on function public.planbar_medizinisch(jsonb) from public, anon;
grant execute on function public.planbar_medizinisch(jsonb) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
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
end $$;
revoke all on function public.dok_ablauf_ma_soll(date) from public, anon, authenticated;
comment on function public.dok_ablauf_ma_soll(date) is
  'AUD E6 ① (05.11.2026, Regel 20261105050000) : die Glocken « Dein Dokument läuft ab / ist abgelaufen » an den Träger (dok-ablauf-ma:), die verwaltungRepository.dokumentAblaufMelden an diesem Tag senden würde — dieselben Kennungen, Empfänger, Texte, textTeile.';
