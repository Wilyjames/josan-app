-- =============================================================================
-- KV-DROITS (LAUF 4, lot « kv-droits », 06.11.2026) — LES RÈGLES D'ÉCRITURE MA
-- QUI LAISSAIENT PASSER UN CONTENU QU'ELLES NE JUGEAIENT PAS.
-- =============================================================================
-- CONSTAT (balayage C.aud-droits 29baf9425, BALAYAGE-REGLES-KV.md §2–§4 ;
-- alerte 20261106T211420Z-C_aud-droits-B-gu1v, points 4, 5 et 6). Mesuré au
-- banc (src/__tests__/kv-droits/kv-droits-pglite.test.js, KVD_ROT=1 : rouge) :
--  4a state:ist : 20261104080000 refuse « st = ok » posé par la MA, mais la
--     paie lit la marque comme lohn.js istMarke : clean(st), et « abgleich »
--     quand « st » manque. « st: " ok" », « abgleich: "ok" » passaient ; une
--     case « ok » de la Dispo gardait sa marque avec une autre pause.
--  4b state:wa, state:durchfuehrung (karte « norm », sans règle de clé) : norm
--     compare les cartes APRÈS normalisation des noms ; une graphie voisine
--     d'une clé d'autrui (« KW44_bert  brandt ») dont la valeur se range
--     avant celle d'origine disparaît dans la normalisation — elle entrait.
--  5  « anhaengen » sans auteur : state:chatindex (le fil d'un autre),
--     state:fileindex (la pièce d'un autre), state:material.audit (une ligne de
--     journal au nom d'un autre) ; state:eventlog, state:eventlog_tag_*,
--     state:eventlog_archiv_tag_* : inertes tant que la lecture KV est « zu »
--     (verlauf = tables), ouverts dès qu'on la rouvre (retour en dual).
--  6  repli par le NOM quand l'entrée porte pourtant un id :
--     material.bewegungen (« id:empfaengerId||name:empfaenger||name:wer ») et
--     nichtkonformitaeten.erklaerungen (fremd_wenn « id:maId||name:name ») —
--     l'homonyme (même nom, autre maId) passait par le nom.
--     fahrgemeinschaft_probleme (« name:von », nur_neu, kein_weg) : TIENT —
--     une entrée existante ne change pas ; banc vert dans les deux mondes.
--     state:antraege : tient (a9).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée) :
--  ① app_state_ist_marke(e) : la marque telle que la paie la lit (st nettoyé,
--    sinon abgleich). app_state_ist_pruefung_garde (trg_15z) : la branche MA
--    de 20261104080000 GREFFÉE (motif exact, unique) : la marque, plus la pause.
--  ② app_state_ma_pruefen, karte « norm » SANS schluessel/eigen/wert (wa,
--    durchfuehrung) : une entrée écrite ou changée doit être une valeur déjà
--    présente sous la même clé normalisée — le Nachzug (renommage), rien d'autre.
--    GREFFE avant la normalisation (motif exact, unique).
--  ③ app_state_ma_eintrag_eigen : deux arts pour les entrées d'index (chaînes
--    ou { id }) : « chat_beteiligt » (le fil chat:konv:<id> est à lui :
--    app_state_ma_lese_beteiligt) et « datei_eigen » (file:<id> est à lui :
--    app_state_ma_lese_datei). GREFFE avant le test « objet ».
--  ④ app_state_ma_schreibregel (une ligne n'est changée que si elle porte
--    exactement la règle mesurée — sinon NOTICE, rien) :
--      state:chatindex  anhaengen + eigen chat_beteiligt
--      state:fileindex  anhaengen + eigen datei_eigen
--      state:material   audit : eigen (id:maId d'abord, sinon name:wer) ;
--                       bewegungen : l'id d'abord (empfaengerId), le nom
--                       seulement sans id, name:wer inchangé
--      state:nichtkonformitaeten  erklaerungen.fremd_wenn : maId d'abord
--      state:eventlog, state:eventlog_tag_*, state:eventlog_archiv_tag_* :
--                       « gleich » (la MA écrit son journal par verlauf_anhaengen)
--    Forme « ET de OU » (tableau de chaînes, app_state_ma_eintrag_eigen) :
--    (id ∨ ¬id) ∧ (id ∨ nom) = id ∨ (¬id ∧ nom) — sans nouvelle syntaxe.
--
-- DÉCISIONS (tranchées au niveau du lot, Wortlaut puis son esprit) :
--  · state:ist : la Sakra écrit toute sa Schicht (EXT-20, Wortlaut 28.10) — on
--    ne retire pas ce droit ; on ferme ce qui ENTRE dans le Lohn sans
--    sonder.ist_freigabe (la marque « ok », sous toutes ses graphies).
--  · eventlog_stand / eventlog_archiv_stand (« frei », des compteurs) : laissés —
--    ni personne ni contenu ; à revoir avec le retour en dual.
--  · un index d'un fil ou d'une pièce NEUFS (pas encore de ligne) passe :
--    lese_beteiligt / lese_datei disent « à lui » pour une clé qui n'existe pas
--    (création), comme à la lecture.
-- NON TOUCHÉ : app_state_ma_eigene_garde (B.ps01), les WHEN (B.trig), lohn.js
--   (B.zf01), la lecture, les droits.
-- ROLLBACK : les règles d'origine (dans BALAYAGE-REGLES-KV.md, mesures/
--   ma-schreibregel-final.json) par update ; les corps d'origine de
--   app_state_ist_pruefung_garde (20261104080000), app_state_ma_pruefen et
--   app_state_ma_eintrag_eigen (20261027050000), create or replace.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ist_marke(p_e jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- lohn.js istMarke : clean(r.st != null ? r.st : r.abgleich)
  select case when jsonb_typeof(p_e) <> 'object' then ''
              when jsonb_typeof(p_e -> 'st') is not null and jsonb_typeof(p_e -> 'st') <> 'null' then btrim(p_e ->> 'st')
              else btrim(coalesce(p_e ->> 'abgleich', '')) end
$$;
revoke all on function public.app_state_ist_marke(jsonb) from public, anon, authenticated;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ist_pruefung_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'      if v_b is not null and coalesce(v_b ->> ''st'', '''') = ''ok''\n'
             || E'         and (v_a is null or coalesce(v_a ->> ''st'', '''') <> ''ok''\n'
             || E'              or (v_a -> ''von'') is distinct from (v_b -> ''von'')\n'
             || E'              or (v_a -> ''bis'') is distinct from (v_b -> ''bis'')) then\n';
  v_neu text := E'      -- KV-DROITS (06.11.2026) : la marque comme la paie la lit (st nettoyé, sinon abgleich), et la pause\n'
             || E'      if v_b is not null and public.app_state_ist_marke(v_b) = ''ok''\n'
             || E'         and (v_a is null or public.app_state_ist_marke(v_a) <> ''ok''\n'
             || E'              or (v_a -> ''von'') is distinct from (v_b -> ''von'')\n'
             || E'              or (v_a -> ''bis'') is distinct from (v_b -> ''bis'')\n'
             || E'              or (v_a -> ''pause'') is distinct from (v_b -> ''pause'')) then\n';
begin
  if position('app_state_ist_marke' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS : app_state_ist_pruefung_garde — le motif de 20261104080000 n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    if coalesce((p_regel ->> ''norm'')::boolean, false) then\n'
             || E'      v_alt := public.app_state_ma_karte_norm(v_alt);\n';
  v_neu text := E'    -- KV-DROITS (06.11.2026) : « norm » seul (wa, durchfuehrung) n''admet que le Nachzug — une valeur\n'
             || E'    -- déjà présente sous la même clé normalisée ; jamais une graphie voisine d''une clé d''autrui.\n'
             || E'    if coalesce((p_regel ->> ''norm'')::boolean, false)\n'
             || E'       and not (p_regel ? ''schluessel'') and not (p_regel ? ''eigen'') and not (p_regel ? ''wert'')\n'
             || E'       and exists (select 1 from jsonb_each(coalesce(v_neu, ''{}''::jsonb)) n(k, v)\n'
             || E'                    where n.v <> ''null''::jsonb and (v_alt -> n.k) is distinct from n.v\n'
             || E'                      and not exists (select 1 from jsonb_each(coalesce(v_alt, ''{}''::jsonb)) a(k, v)\n'
             || E'                                       where a.v = n.v\n'
             || E'                                         and public.app_state_ma_karte_norm(jsonb_build_object(a.k, 0))\n'
             || E'                                           = public.app_state_ma_karte_norm(jsonb_build_object(n.k, 0)))) then\n'
             || E'      return ''nur der Nachzug (dieselbe Eintragung unter der neuen Schreibweise) wird hier geschrieben'';\n'
             || E'    end if;\n'
             || v_alt;
begin
  if position('KV-DROITS' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS : app_state_ma_pruefen — le motif « norm » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)

-- ③ ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'  if v_p = ''nie'' or jsonb_typeof(p_e) is distinct from ''object'' then return false; end if;\n';
  v_neu text := E'  -- KV-DROITS (06.11.2026) : une entrée d''index (chaîne, ou objet { id }) est à lui si le fil / la pièce l''est.\n'
             || E'  if v_p in (''chat_beteiligt'', ''datei_eigen'') then\n'
             || E'    v_wert := btrim(coalesce(case when jsonb_typeof(p_e) = ''object'' then p_e ->> ''id''\n'
             || E'                                  when jsonb_typeof(p_e) in (''string'', ''number'') then p_e #>> ''{}'' end, ''''));\n'
             || E'    if v_wert = '''' then return false; end if;\n'
             || E'    if v_p = ''chat_beteiligt'' then return public.app_state_ma_lese_beteiligt(''chat:konv:'' || v_wert); end if;\n'
             || E'    return public.app_state_ma_lese_datei(''file:'' || v_wert);\n'
             || E'  end if;\n'
             || v_alt;
begin
  if position('chat_beteiligt' in v_def) > 0 then return; end if;
  if v_def is null or position(v_alt in v_def) = 0 then
    raise notice 'KV-DROITS : greffe sautée — fonction ou motif absent dans cette base (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'KV-DROITS : app_state_ma_eintrag_eigen — le motif « nie / objet » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)

-- ④ ---------------------------------------------------------------------------
do $do$
declare
  r record;
  v_ist jsonb;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice 'KV-DROITS : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  for r in select * from (values
      ('state:chatindex', '{"form":"anhaengen"}'::jsonb, null::text[], '{"form":"anhaengen","eigen":"chat_beteiligt"}'::jsonb),
      ('state:fileindex', '{"form":"anhaengen"}'::jsonb, null, '{"form":"anhaengen","eigen":"datei_eigen"}'::jsonb),
      ('state:material', '{"form":"anhaengen"}'::jsonb, array['teile', 'audit'],
         '{"form":"anhaengen","eigen":["id:maId||ohne:maId","id:maId||name:wer"]}'::jsonb),
      ('state:material', '"id:empfaengerId||name:empfaenger||name:wer"'::jsonb, array['teile', 'bewegungen', 'eigen'],
         '["id:empfaengerId||ohne:empfaengerId||name:wer","id:empfaengerId||name:empfaenger||name:wer"]'::jsonb),
      ('state:nichtkonformitaeten', '"id:maId||name:name"'::jsonb, array['fremd', 'teile', 'erklaerungen', 'fremd_wenn'],
         '["id:maId||ohne:maId","id:maId||name:name"]'::jsonb),
      ('state:eventlog', '{"form":"anhaengen","prefix_weg":true}'::jsonb, null, '{"form":"gleich"}'::jsonb),
      ('state:eventlog_tag_*', '{"form":"anhaengen","prefix_weg":true}'::jsonb, null, '{"form":"gleich"}'::jsonb),
      ('state:eventlog_archiv_tag_*', '{"form":"anhaengen"}'::jsonb, null, '{"form":"gleich"}'::jsonb)
    ) t(muster, alt, pfad, neu)
  loop
    select s.regel into v_ist from public.app_state_ma_schreibregel s where s.muster = r.muster;
    if v_ist is null then
      raise notice 'KV-DROITS : % sans règle MA dans cette base — rien', r.muster;
    elsif (case when r.pfad is null then v_ist else v_ist #> r.pfad end) = r.neu then
      null;   -- déjà posé
    elsif (case when r.pfad is null then v_ist else v_ist #> r.pfad end) is distinct from r.alt then
      raise notice 'KV-DROITS : % porte une autre règle que celle mesurée (%) — rien', r.muster, coalesce(r.pfad::text, '/');
    else
      update public.app_state_ma_schreibregel
         set regel = case when r.pfad is null then r.neu else jsonb_set(regel, r.pfad, r.neu) end,
             notiz = coalesce(notiz, '') || ' — KV-DROITS 06.11.2026 (' || coalesce(array_to_string(r.pfad, '.'), 'règle') || ')'
       where muster = r.muster;
    end if;
  end loop;
end
$do$;
