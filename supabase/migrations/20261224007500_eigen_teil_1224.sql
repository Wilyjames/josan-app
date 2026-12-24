-- =============================================================================
-- 20261224007500 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LA PART PROPRE (app_state_eigen_lesen) SANS UN APPEL LOURD PAR ENTRÉE.
-- ÉCRITE SEULEMENT : COORD la pose. Aucun ordre imposé avec les autres migrations du jour.
--
-- CONSTAT : qui n'a pas le droit de lire une clé entière reçoit sa part. Pour chaque entrée de la liste, la base lançait plusieurs sous-requêtes, ou relisait
--   les identités de la personne. Au banc, tailles réelles : 40 ms pour rendre une liste vide de messages, 37 ms pour 121 Ko de confirmations.
-- CORRECTIF : app_state_ma_ich, app_state_eigen_ist et app_state_ohne_mein comptent en boucles simples ; app_state_ma_wkarte_sicht et
--   app_state_ma_projektion lisent les identités une fois ; app_state_eigen_lesen_sql regarde d'abord « wenn » (une comparaison), puis « à moi ? ».
-- MESURE (PostgreSQL 17, tailles réelles) : Mitarbeiter msgs 40 → 11 ms, conf 37 → 6, fuelreq 31 → 8 ; Einsatzleiter antraege 35 → 20.
-- CE QUI NE CHANGE PAS : la réponse, au caractère ; signatures, volatilité, search_path, SECURITY DEFINER, droits.
-- SÛRETÉ : chaque corps n'est remplacé que si son md5 est celui attendu ; sinon rien, avec un avertissement. Rejouable.
-- ROLLBACK : supabase/rollback/20261224007500_eigen_teil_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/eigen-teil-pglite.test.js
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.app_state_eigen_ist(jsonb,jsonb,text[],text,jsonb,text)
    ('public.app_state_eigen_ist(jsonb,jsonb,text[],text,jsonb,text)', 'a24ae9d2345fb8b9fda3ef8cc4f2a14a', 'plpgsql', $koerper$
declare
  a jsonb;
  f text;
  v jsonb;
  leer boolean;
begin
  -- 20261224: Schleifen statt sechs Unterabfragen je Eintrag ; dieselbe Antwort (nie NULL)
  if p_regel is null or p_regel = '{}'::jsonb then return false; end if;
  if coalesce((p_regel ->> 'schluessel')::boolean, false) and p_schluessel = any(p_ids) then return true; end if;
  if p_e is null or jsonb_typeof(p_e) <> 'object' then return false; end if;
  a := coalesce(p_regel -> 'felder', '[]');
  leer := true;
  for i in 0 .. jsonb_array_length(a) - 1 loop
    f := a ->> i;
    v := p_e -> f;
    if v is null then continue; end if;
    if jsonb_typeof(v) in ('string', 'number') and (p_e ->> f) = any(p_ids) then return true; end if;
    if nullif(p_e ->> f, '') is not null then leer := false; end if;
  end loop;
  if leer and p_name is not null then
    a := coalesce(p_regel -> 'namen', '[]');
    for i in 0 .. jsonb_array_length(a) - 1 loop
      if lower(btrim(p_e ->> (a ->> i))) = p_name then return true; end if;
    end loop;
  end if;
  if p_regel ? 'enthaelt' then
    a := coalesce(p_regel -> 'enthaelt', '[]');
    for i in 0 .. jsonb_array_length(a) - 1 loop
      v := p_e -> (a ->> i);
      if jsonb_typeof(v) = 'array' and exists (select 1 from jsonb_array_elements_text(v) x where x = any(p_ids)) then return true; end if;
    end loop;
  end if;
  if p_regel ? 'verweis' then
    a := coalesce(p_regel -> 'verweis', '[]');
    for i in 0 .. jsonb_array_length(a) - 1 loop
      f := p_e ->> (a -> i ->> 'feld');
      if nullif(f, '') is not null and coalesce(p_verweise -> (a -> i ->> 'teil'), '[]') ? f then return true; end if;
    end loop;
  end if;
  return false;
end;
$koerper$),
    -- public.app_state_eigen_lesen_sql(jsonb,text,jsonb,integer)
    ('public.app_state_eigen_lesen_sql(jsonb,text,jsonb,integer)', '7e3d822e37f5fbe09a40d0c1127a702c', 'plpgsql', $koerper$
declare
  -- Der Ausdruck (SQL-Text) von « für pf in p_pfade : x := app_state_pfad_ohne(x, null, pf, $2,
  -- p_regel) » im Lese-Fall, Zweig für Zweig ($2 = ids, nie NULL ; $3 = regel). Mehrere Pfade nur,
  -- wenn app_state_eigen_lesen_mergebar sie zusammen erlaubt. Statt eines Aufrufs je Eintrag EINE
  -- Abfrage : je « * » eine Unterabfrage über die Einträge, je Schlüssel ein Ersetzen, das Blatt als
  -- case. Der Text entsteht nur aus der Spec (Pfade als Literale zitiert), nie aus Daten.
  p     jsonb := coalesce((select jsonb_agg(x) from jsonb_array_elements(p_pfade) x where jsonb_array_length(x) > 0), '[]');
  n     int := jsonb_array_length(p);
  blatt text[];
  w     jsonb;
  rests jsonb;
  h     text;
  k     text;
  o     text := 'o' || p_t;
  a     text := 'a' || p_t;
  mein  text;
  keep  text;
  trifft text;
  faelle text;
  heads text[];
begin
  if n = 0 then return p_x; end if;
  -- ein einzelnes Blatt « k=wert » / « !liste » (nur allein, siehe mergebar)
  if n = 1 and jsonb_array_length(p -> 0) = 1 and public.app_state_eigen_lesen_blattart(p -> 0 ->> 0) <> 'weg' then
    h := p -> 0 ->> 0;
    if public.app_state_eigen_lesen_blattart(h) = 'setzen' then
      k := split_part(h, '=', 1);
      return format('(case when jsonb_typeof(%1$s) = ''object'' and %1$s ? %2$L then %1$s || jsonb_build_object(%2$L, %3$L::text) else %1$s end)',
                    p_x, k, substr(h, length(k) + 2));
    end if;
    return format('(case when jsonb_typeof(%1$s) = ''object'' then coalesce((select jsonb_object_agg(w.key, w.value) from jsonb_each(%1$s) w '
                  'where w.key = any(string_to_array(%2$L, '',''))), ''{}''::jsonb) else %1$s end)', p_x, substr(h, 2));
  end if;
  -- entfernende Blätter dieser Ebene : vertauschen mit allem anderen, alle auf einmal
  blatt := array(select x ->> 0 from jsonb_array_elements(p) x where jsonb_array_length(x) = 1);
  w := coalesce((select jsonb_agg(x) from jsonb_array_elements(p) x where jsonb_array_length(x) > 1), '[]');
  if jsonb_array_length(w) = 0 then
    return format('(case when jsonb_typeof(%1$s) = ''object'' then %1$s - %2$L::text[] else %1$s end)', p_x, blatt::text);
  end if;
  h := w -> 0 ->> 0;
  if h in ('*', '*fremd') then
    rests := (select jsonb_agg(x - 0) from jsonb_array_elements(w) x);
    trifft := (select string_agg(format('public.app_state_eigen_lesen_trifft(@E@, %L::text[])',
                                        array(select jsonb_array_elements_text(r))::text), ' or ')
                 from jsonb_array_elements(rests) r);
    -- Objekt : ein Eintrag zu mir (Schlüssel = id / mail) bleibt bei *fremd
    mein := case when h = '*fremd'
                 then format('(%1$s.key = any($2) or (''email:'' || lower(btrim(%1$s.key))) = any($2))', o)
                 else 'false' end;
    -- Liste : « *fremd » — ein Eintrag zu mir bleibt ganz ; « wenn » — nur Einträge, die es tragen
    keep := format('(%s or %s)',
      -- 20261224: « wenn » zuerst (ein Vergleich), dann erst « mein » (ein Aufruf je Eintrag) ; dasselbe Oder
      case when p_regel ? 'wenn' then format('not (%1$s.e @> ($3 -> ''wenn''))', a) else 'false' end,
      case when h <> '*fremd' then 'false'
           when p_regel ? 'eigen'
             then format('(jsonb_typeof(%1$s.e) = ''object'' and public.app_state_ohne_mein(%1$s.e, $3 -> ''eigen'', $2, $3 ->> ''name''))', a)
           else format('(jsonb_typeof(%1$s.e) = ''object'' and (coalesce(%1$s.e ->> ''id'', '''') = any($2) '
                       'or (''email:'' || lower(btrim(coalesce(%1$s.e ->> ''email'', '''')))) = any($2)))', a) end);
    return format(
      '(case jsonb_typeof(%1$s) '
      'when ''object'' then (%1$s - %6$L::text[]) || coalesce((select jsonb_object_agg(%2$s.key, %4$s) from jsonb_each(%1$s) %2$s '
      'where %2$s.key <> all(%6$L::text[]) and not coalesce(%5$s, false) and (%7$s)), ''{}''::jsonb) '
      'when ''array'' then (select coalesce(jsonb_agg(case when (%8$s) and not coalesce(%9$s, false) '
      'then %10$s else %3$s.e end order by %3$s.n), ''[]''::jsonb) from jsonb_array_elements(%1$s) with ordinality %3$s(e, n)) '
      'else %1$s end)',
      p_x, o, a,
      public.app_state_eigen_lesen_sql(rests, o || '.value', p_regel, p_t + 1),
      mein, blatt::text, replace(trifft, '@E@', o || '.value'), replace(trifft, '@E@', a || '.e'), keep,
      public.app_state_eigen_lesen_sql(rests, a || '.e', p_regel, p_t + 1));
  end if;
  -- wörtliche Schlüssel : je Schlüssel seine Reste (verschiedene Schlüssel = getrennte Teilbäume)
  heads := array(select distinct x ->> 0 from jsonb_array_elements(w) x);
  faelle := '';
  trifft := '';
  foreach k in array heads loop
    rests := (select jsonb_agg(x - 0) from jsonb_array_elements(w) x where x ->> 0 = k);
    faelle := faelle || format(' when %L then %s', k, public.app_state_eigen_lesen_sql(rests, o || '.value', p_regel, p_t + 1));
    trifft := trifft || format(' when %L then (%s)', k,
      (select string_agg(format('public.app_state_eigen_lesen_trifft(%s.value, %L::text[])', o, array(select jsonb_array_elements_text(r))::text), ' or ')
         from jsonb_array_elements(rests) r));
  end loop;
  return format('(case when jsonb_typeof(%1$s) = ''object'' then (%1$s - %2$L::text[]) || coalesce((select jsonb_object_agg(%3$s.key, case %3$s.key%4$s end) '
                'from jsonb_each(%1$s) %3$s where %3$s.key = any(%5$L::text[]) and %3$s.key <> all(%2$L::text[]) and (case %3$s.key%6$s else false end)), ''{}''::jsonb) '
                'else %1$s end)',
                p_x, blatt::text, o, faelle, heads::text, trifft);
end;
$koerper$),
    -- public.app_state_ma_ich(jsonb,text[],text[],text,text)
    ('public.app_state_ma_ich(jsonb,text[],text[],text,text)', '3f89b3d2b483f55fc1b8a3532a8b56d5', 'plpgsql', $koerper$
declare
  f text;
begin
  -- 20261224: eine Schleife statt einer Abfrage je Eintrag ; dieselbe Antwort
  if p_e is null then return case when p_id = '' and cardinality(p_idfelder) > 0 then null else false end; end if;
  if jsonb_typeof(p_e) <> 'object' then return false; end if;
  if p_id is not null and p_idfelder is not null then
    foreach f in array p_idfelder loop
      if btrim(coalesce(p_e ->> f, '')) = p_id then return true; end if;
    end loop;
  end if;
  if p_name is not null and p_namefelder is not null then
    foreach f in array p_namefelder loop
      if public.app_state_ma_namensschluessel(p_e ->> f) = p_name then return true; end if;
    end loop;
  end if;
  return false;
end;
$koerper$),
    -- public.app_state_ma_projektion(text,text,jsonb)
    ('public.app_state_ma_projektion(text,text,jsonb)', '62f391ce515b51628827e3b332ab8c85', 'plpgsql', $koerper$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if p_art = 'plan_woche' then   -- 20261223671000 : erst wählen, dann nur diese eine Sicht rechnen
    if public.app_state_b6_woche_sichtbar(p_key, v_akte.ma_name) then return public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name); end if;
    return public.app_state_b6_woche_leer(p_wert);
  end if;
  return case p_art
    when 'plan_woche'  then case when public.app_state_b6_woche_sichtbar(p_key, v_akte.ma_name)   -- 433655 B6 (14.11.2026) : semaine non envoyée → vide sous read_from["ma:schichten_nur_versendet"] = "an"
                                 then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
                                 else public.app_state_b6_woche_leer(p_wert) end
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where jsonb_typeof(m.e) = 'object' and btrim(coalesce(m.e ->> 'maId', '')) = v_akte.ma_id), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_karte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_karte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrt'       then public.app_state_ma_fahrt_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fg_vorschlaege' then case when jsonb_typeof(p_wert) = 'object'
                                    then jsonb_build_object('vorschlaege', '[]'::jsonb) else p_wert end
    when 'fg_probleme' then public.app_state_ma_fg_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- 03.11.2026 (20261103160000) : die Tankbeleg-Zuordnungen der eigenen Belege.
    when 'tankbeleg'   then public.app_state_ma_tankbeleg_sicht(v_pf, p_wert, v_akte.ma_id)
    -- DROITS-FUITES B1 (06.11.2026)
    when 'ist'         then public.app_state_ma_ist_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'wkarte'      then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, false)
    when 'wkarte_team' then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, true)
    when 'verf'        then case when jsonb_typeof(p_wert) = 'object'
                                 then coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                                                 where x.k = any ((select array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))::text[])), '{}'::jsonb)
                                 when p_wert is null then null
                                 else public.app_state_ma_leer_typ('verf', p_wert, '{}'::jsonb) end
    when 'qualis'      then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(q.e order by q.n) from jsonb_array_elements(p_wert) with ordinality q(e, n)
                                                 where jsonb_typeof(q.e) = 'object'
                                                   and btrim(coalesce(q.e ->> 'maId', '')) = any ((select array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))::text[])), '[]'::jsonb)
                                 when p_wert is null then null
                                 else public.app_state_ma_leer_typ('qualis', p_wert, '[]'::jsonb) end
    -- DROITS-FUITES B2 (06.11.2026) : la part Dispo de state:verwaltung, sans pièce médicale
    when 'verwaltung_dispo' then public.app_state_verwaltung_dispo_sicht(p_wert)
    -- NOTATION-BRETT Z-1/Z-2 (07.11.2026)
    when 'anschlaege'        then public.app_state_ma_anschlaege_sicht(p_wert)
    when 'anschlag_lesungen' then public.app_state_ma_lesungen_sicht(v_pf, p_wert,
                                    array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))
    -- LAUF 4 ln-l123 L-2 (06.11.2026)
    when 'sakrakanal'  then public.app_state_ma_sakrakanal_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'lnklaerung'  then public.app_state_ma_lnklaerung_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'lnanfragen'  then public.app_state_ma_lnanfragen_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- KV-DROITS (06.11.2026)
    when 'unterkunft'  then public.app_state_ma_unterkunft_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'hinweise'    then public.app_state_ma_hinweise_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    -- KV-DROITS A10 (07.11.2026)
    when 'chatindex'  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)
    when 'fileindex'  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)
    when 'notifstatus' then public.app_state_ma_kvd_notif_sicht(p_art, p_wert, v_akte.ma_id)
    when 'nichtkonformitaeten' then public.app_state_ma_kvd_nk_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'dokumentregister' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)
    when 'dokumentregister_zeiger' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)
    -- LOT L (11.11.2026) : les Zeitbefunde de la session seule
    when 'zeitbefunde' then public.app_state_ma_zeitbefunde_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- M1.ba-01 (12.11.2026) : Unterkunft — ses signalements
    when 'uk_probleme'  then public.app_state_ma_uk_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- M2 permis (12.11.2026) : la part Dispo de state:fuhrpark, numéro de permis masqué
    when 'fuhrpark_dispo' then public.app_state_fuhrpark_dispo_sicht(p_wert)
    when 'fileindex_dispo' then public.app_state_fileindex_dispo_sicht(p_key, p_wert)   -- 20261113432350
    -- 20261119100100 P60b (19.11.2026) : ses Bürotage confirmés, date seulement
    when 'buero'       then public.app_state_ma_buero_sicht(p_wert, array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))
    else null end;
end;
$koerper$),
    -- public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)
    ('public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)', 'fb91a5514e39e1e3add13f9d90dde941', 'plpgsql', $koerper$
declare
  v_tags text[];
  v_grund_neutral boolean := false;   -- 20261122100000 sgn (22.11.2026) : read_from["sakra:grund_neutral_1122"] = "an" → grundId du collègue = « abwesend »
  v_team jsonb;    -- « <tag>|<nk du collègue> » → ['b<bi>:t<d>:p', …] : ses Block-Tag de Sakra (TOUR 2 ⑥ : un ensemble)
  v_proj boolean := false;   -- 20261122080000 n81 (22.11.2026) : read_from["sakra:conf2_team_projektion_1122"] = "an" → Schicht du collègue réduite aux champs lus
begin
  if p_wert is null then return null; end if;
  -- 433730 A22 (14.11.2026) : un nom porté par deux fiches ne sert plus de repli sous read_from["ma:homonym_kein_namensrueckfall"] = "an"
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;
  -- TOUR 2 ③ fail-closed : un type inattendu donne une valeur vide (et une trace)
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'DROITS-FUITES B1 : carte « <tag>_<nom> » de type % — part MA vide', jsonb_typeof(p_wert);
    return '{}'::jsonb;
  end if;
  -- 960100 B6bis (29.11.2026) : une entrée « <tag>#<maId> » (planSenden.js waMaIdKey : jamais de « _ » avant le « # ») est à CETTE personne
  -- quand la maId est l'une des SIENNES (p_id, app_state_eigene_ids()) ; celle d'un autre n'est rendue à personne ; le reste suit le chemin d'avant, sans elles
  if exists (select 1 from jsonb_object_keys(p_wert) k where k ~ '^[^_#]+#') then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where x.k ~ '^[^_#]+#'
                        and substr(x.k, strpos(x.k, '#') + 1) = any ((select array_remove(array[nullif(btrim(coalesce(p_id, '')), '')], null)
                                                                     || coalesce(public.app_state_eigene_ids(), '{}'::text[]))::text[])), '{}'::jsonb)
        || coalesce(public.app_state_ma_wkarte_sicht(p_praefix,
             (select coalesce(jsonb_object_agg(x.k, x.v), '{}'::jsonb) from jsonb_each(p_wert) x(k, v) where x.k !~ '^[^_#]+#'),
             p_id, p_name, p_team), '{}'::jsonb);
  end if;
  -- 433735 A22 (14.11.2026) : sous read_from["ma:homonym_kein_namensrueckfall"] = "an", une entrée « <tag>_<maId> » est à CETTE personne ; le reste suit le chemin d'avant
  if p_id is not null and btrim(p_id) <> ''
     and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and exists (select 1 from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1 and substr(k, strpos(k, '_') + 1) = p_id) then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id), '{}'::jsonb)
        || coalesce(public.app_state_ma_wkarte_sicht(p_praefix,
             (select coalesce(jsonb_object_agg(x.k, x.v), '{}'::jsonb) from jsonb_each(p_wert) x(k, v)
               where not (strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id)),
             p_id, p_name, p_team), '{}'::jsonb);
  end if;
  if p_name is null then return '{}'::jsonb; end if;
  if not coalesce(p_team, false) then
    -- « endet:_{name} » (app_state_ma_schluessel_eigen) ; TOUR 3 : la clé de nom une fois par NOM distinct
    return coalesce((select jsonb_object_agg(x.k, x.v)
                       from jsonb_each(p_wert) x(k, v)
                       join (select a.s from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k
                                               where strpos(k, '_') > 0) a
                              where public.app_state_ma_namensschluessel(a.s) = p_name) n
                         on n.s = substr(x.k, strpos(x.k, '_') + 1)
                      where strpos(x.k, '_') > 0 and length(x.k) > length(p_name) + 1), '{}'::jsonb);
  end if;
  -- n°81 (22.11.2026) : l'interrupteur, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS, le corps d'avant.
  v_proj := coalesce((select c.value ->> 'sakra:conf2_team_projektion_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);   -- TOUR 3 : toutes les semaines (la fenêtre : repli par nom, wochen_kurz)
  -- 20261122100000 (22.11.2026) : l'interrupteur du motif neutre, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS.
  v_grund_neutral := coalesce((select c.value ->> 'sakra:grund_neutral_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team
    from jsonb_each(public.app_state_ma_wochen_kurz(p_praefix, v_tags, p_id, p_name)) w(tag, j),
         jsonb_each(w.j -> 't') t(nk, pfs);
  -- PERF-B1 (08.11.2026) : « une fois par nom distinct » — matérialisé ; sans cela le planificateur aplatit
  -- la sous-requête et calcule app_state_ma_namensschluessel deux fois par ENTRÉE (720 au banc au lieu de 60).
  return coalesce((
    with n as materialized (
      select a.s, public.app_state_ma_namensschluessel(a.s) as nk
        from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1) a)
    select jsonb_object_agg(y.k, y.v) from (
      select x.k,
             case when length(x.k) > length(p_name) + 1 and n.nk = p_name then x.v      -- « endet:_{name} » : la sienne
                  when v_team ? (split_part(x.k, '_', 1) || '|' || n.nk) and jsonb_typeof(x.v -> 'schichten') = 'object'
                  then (select case when count(*) = 0 then null
                                    else jsonb_build_object('schichten', jsonb_object_agg(s.k,
                                           -- n°81 (22.11.2026) : sous AN, la Schicht du collègue ne garde que les champs que le Sakra lit
                                           -- (conf2 : projection w1b st, ts, v, snap + aktuelleVersion ; durchfuehrung : st, grundId, maId) ;
                                           -- une valeur qui n'est pas un objet devient {} (fail-closed). AUS : s.v, comme avant.
                                           case when not v_proj then s.v
                                                when jsonb_typeof(s.v) = 'object'
                                                then coalesce((select jsonb_object_agg(f.k, f.v) from jsonb_each(s.v) f(k, v)
                                                                where f.k = any (array['st', 'ts', 'v', 'snap', 'aktuelleVersion', 'grundId', 'maId'])), '{}'::jsonb)
                                                else '{}'::jsonb end)) end
                          from (select s0.k,
                                       -- 20261122100000 (22.11.2026) : sous AN, le motif d'un constat du collègue devient « abwesend » ; AUS : la Schicht telle quelle.
                                       case when v_grund_neutral and jsonb_typeof(s0.v) = 'object' and coalesce(s0.v ->> 'grundId', '') <> ''
                                            then s0.v || '{"grundId": "abwesend"}'::jsonb else s0.v end
                                  from jsonb_each(x.v -> 'schichten') s0(k, v)) s(k, v)
                         where exists (select 1 from jsonb_array_elements_text(v_team -> (split_part(x.k, '_', 1) || '|' || n.nk)) p(pf)
                                        where left(s.k, length(p.pf)) = p.pf))
             end as v
        from jsonb_each(p_wert) x(k, v)
        join n on n.s = substr(x.k, strpos(x.k, '_') + 1)   -- TOUR 3 : une fois par nom distinct
       where strpos(x.k, '_') > 1) y
     where y.v is not null), '{}'::jsonb);
end;
$koerper$),
    -- public.app_state_ohne_mein(jsonb,jsonb,text[],text)
    ('public.app_state_ohne_mein(jsonb,jsonb,text[],text)', '4a23ac90408620ff0ba4b6e2eeec2491', 'plpgsql', $koerper$
declare
  a jsonb;
  f text;
  v jsonb;
  leer boolean;
begin
  -- 20261224: Schleifen statt Unterabfragen je Eintrag ; dieselbe Antwort (nie NULL)
  if p_e is null or jsonb_typeof(p_e) <> 'object' then return false; end if;
  a := coalesce(p_eigen -> 'felder', '[]');
  leer := true;
  for i in 0 .. jsonb_array_length(a) - 1 loop
    f := a ->> i;
    v := p_e -> f;
    if v is null then continue; end if;
    if jsonb_typeof(v) in ('string', 'number') and (p_e ->> f) = any(p_ids) then return true; end if;
    if nullif(p_e ->> f, '') is not null then leer := false; end if;
  end loop;
  if leer and p_name is not null then
    a := coalesce(p_eigen -> 'namen', '[]');
    for i in 0 .. jsonb_array_length(a) - 1 loop
      if nullif(lower(btrim(regexp_replace(coalesce(p_e ->> (a ->> i), ''), '\s+', ' ', 'g'))), '') = p_name then return true; end if;
    end loop;
  end if;
  return false;
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224007500 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224007500 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
