-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — AUDIT-MAT C1 (BLOQUANTE) : LE SALARIÉ NE SE
-- DÉCHARGE PLUS SEUL PAR LA PORTE LARGE DE state:material.bewegungen.
-- =============================================================================
-- CONSTAT (audit M2.audit-material, docs/AUDIT-1111/material.md C1 ; banc
-- src/__tests__/audit-1111/material-ma-bewegungen-eng-pglite.test.js, sous RLS) :
-- la règle MA de state:material.bewegungen (20261027035900 l.1079, « eigen »
-- élargi en 20261108100100 l.191) n'a ni nur_neu, ni contrôle de typ ou de menge.
-- Par app_state_eigen_schreiben, un MA ajoute une `rueckgabe` à son nom (acceptée)
-- ou met sa propre sortie à 0 (acceptée) : il se décharge seul, sans Prüfung ni
-- photo. Le client, lui, rend par la porte étroite material_rueckgabe_einreichen.
--
-- MESURÉ CÔTÉ CLIENT (src/modules/material) — ce que le MA écrit vraiment dans
-- bewegungen :
--   · Mitnahme (components/MaterialMaBereich.jsx:546 → repository.js
--     bewegungBuchen) : UNE ligne NEUVE typ « ausgabe », menge nombre > 0 (entier
--     pour Stück/Paar/Satz/Set, mengeGanzFehler), ≤ imLager, empfaenger/
--     empfaengerId = lui, sans quelle/stornoVon/annahmeVon/transferId.
--   · Réponse à une Übergabe (repository.js uebergabeBestaetigen) : CHANGE sa
--     remise et ajoute le reliquat (rueckgabe) et la contre-sortie d'un transfert
--     en litige — c'est le travail de la porte étroite 20261111428700
--     material_uebergabe_beantworten (branche m2/zero-p004-02-1111), non dupliquée.
--   · Rückgabe : material_rueckgabe_einreichen (rueckgaben, pas bewegungen).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée) :
--  ① app_state_ma_pruefen : une forme « schalter » — { schalter: <clé read_from>,
--     tuer: <GUC josan.*>, ein: <règle>, aus: <règle> }. La règle « ein » juge si
--     read_from[<schalter>] = 'ein' ET que l'écriture ne vient pas d'une porte
--     étroite (GUC <tuer> = txid_current(), même motif que josan.kv_zeilen_tuer) ;
--     sinon la règle « aus », MOT POUR MOT celle d'aujourd'hui. GREFFE avant
--     « elsif v_form = 'objekt' » (motif exact, unique ; présent depuis 035900).
--  ② app_state_ma_eintrag_eigen : l'art « mitnahme_menge » — menge est un NOMBRE,
--     0 < menge ≤ 100000, l'article existe dans l'inventaire écrit (que le MA ne
--     change pas : kein_neu/kein_weg, reste « gleich »), menge ≤ son bestand,
--     et entière si l'unité est comptée à la pièce (normEinheit : stk, stück,
--     stueck, st ; paar, satz, set — logic.js:142/148). GREFFE avant « if v_art = 'id' ».
--  ③ app_state_ma_schreibregel state:material, teile.bewegungen → forme
--     « schalter » (clé material.ma_bewegungen_eng, porte josan.material_tuer) :
--       aus = la règle mesurée (inchangée) ;
--       ein = nur_neu, kein_weg ; une entrée NEUVE seulement typ ausgabe, à lui
--             (empfaengerId sinon empfaenger), mitnahme_menge, sans quelle,
--             stornoVon, annahmeVon, transferId, storniert, fehlgeschlagen,
--             annahme, empfangBestaetigt, geplantFuer.
--     La ligne n'est changée que si elle porte exactement la règle mesurée.
--  ④ material_uebergabe_beantworten (428700), SI elle existe dans la base : pose
--     josan.material_tuer = txid_current() autour de SON écriture (GREFFE, motif
--     exact, unique). Absente : NOTICE, rien (elle vit sur m2/zero-p004-02-1111).
--     ⚠ Si 428700 est jouée APRÈS ce fichier, rejouer ce fichier (rejouable).
--
-- INTERRUPTEUR : app_config.read_from["material.ma_bewegungen_eng"] = "ein".
--   Absent / autre valeur = AUS = état d'aujourd'hui, mot pour mot.
--   Fiche : docs/schalter/material-ma-bewegungen-eng.md (prérequis d'EIN :
--   428700 en prod, greffée, et read_from["material:uebergabe_tuer"] = "an").
-- ROLLBACK : read_from["material.ma_bewegungen_eng"] retiré (AUS) suffit. Pour
--   défaire la règle : update app_state_ma_schreibregel set regel =
--   jsonb_set(regel, '{teile,bewegungen}', regel #> '{teile,bewegungen,aus}')
--   where muster = 'state:material' and regel #>> '{teile,bewegungen,form}' = 'schalter';
--   les greffes ①②④ sont inertes sans règle qui les nomme.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'  elsif v_form = ''objekt'' then\n';
  v_neu text := E'  /* 20261111429300 C1 : forme « schalter » — read_from[schalter] = ''ein'' et pas de porte étroite : « ein », sinon « aus » (mot pour mot l''ancienne règle) */\n'
             || E'  elsif v_form = ''schalter'' then\n'
             || E'    if coalesce((select c.value ->> (p_regel ->> ''schalter'') = ''ein'' from public.app_config c where c.key = ''read_from''), false)\n'
             || E'       and not (p_regel ? ''tuer'' and left(p_regel ->> ''tuer'', 6) = ''josan.''\n'
             || E'                and coalesce(current_setting(p_regel ->> ''tuer'', true), '''') = txid_current()::text) then\n'
             || E'      return public.app_state_ma_pruefen(coalesce(p_regel -> ''ein'', ''{"form":"gleich"}''::jsonb), p_alt, p_neu, p_id, p_name, p_ctx);\n'
             || E'    end if;\n'
             || E'    return public.app_state_ma_pruefen(coalesce(p_regel -> ''aus'', ''{"form":"gleich"}''::jsonb), p_alt, p_neu, p_id, p_name, p_ctx);\n'
             || v_alt;
begin
  if v_oid is null then
    raise notice '429300 : app_state_ma_pruefen absente dans cette base — rien';
    return;
  end if;
  if position('20261111429300 C1' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '429300 : app_state_ma_pruefen — le motif « objekt » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'  if v_art = ''id'' then\n';
  v_neu text := E'  /* 20261111429300 C1 : « mitnahme_menge » — un nombre, 0 < menge <= 100000, <= bestand de l''article, entier pour une unité à la pièce */\n'
             || E'  if v_art = ''mitnahme_menge'' then\n'
             || E'    return case when jsonb_typeof(p_e -> ''menge'') = ''number''\n'
             || E'                 and (p_e ->> ''menge'')::numeric > 0 and (p_e ->> ''menge'')::numeric <= 100000 then\n'
             || E'      exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_ctx -> ''neu'' -> ''inventar'') = ''array''\n'
             || E'                                                        then p_ctx -> ''neu'' -> ''inventar'' else ''[]''::jsonb end) a\n'
             || E'               where jsonb_typeof(a) = ''object'' and coalesce(a ->> ''id'', '''') <> '''' and a ->> ''id'' = p_e ->> ''artikelId''\n'
             || E'                 and (jsonb_typeof(a -> ''bestand'') is distinct from ''number'' or (p_e ->> ''menge'')::numeric <= (a ->> ''bestand'')::numeric)\n'
             || E'                 and (lower(btrim(coalesce(a ->> ''einheit'', ''''))) not in (''stk'', ''stück'', ''stueck'', ''st'', ''paar'', ''satz'', ''set'')\n'
             || E'                      or (p_e ->> ''menge'')::numeric = trunc((p_e ->> ''menge'')::numeric)))\n'
             || E'      else false end;\n'
             || E'  end if;\n'
             || v_alt;
begin
  if v_oid is null then
    raise notice '429300 : app_state_ma_eintrag_eigen absente dans cette base — rien';
    return;
  end if;
  if position('20261111429300 C1' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '429300 : app_state_ma_eintrag_eigen — le motif « id » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ③ ---------------------------------------------------------------------------
do $do$
declare
  v_ist jsonb;
  v_mess jsonb := '{"form":"liste","kein_weg":true,"eigen":["id:empfaengerId||ohne:empfaengerId||name:wer","id:empfaengerId||name:empfaenger||name:wer"]}'::jsonb;
  v_ein jsonb := '{"form":"liste","nur_neu":true,"kein_weg":true,
    "eigen":["id:empfaengerId||ohne:empfaengerId||name:wer","id:empfaengerId||name:empfaenger||name:wer"],
    "neu":["in:typ=ausgabe","id:empfaengerId||ohne:empfaengerId","id:empfaengerId||name:empfaenger","mitnahme_menge",
           "ohne:quelle","ohne:stornoVon","ohne:annahmeVon","ohne:transferId","ohne:storniert","ohne:fehlgeschlagen",
           "ohne:annahme","ohne:empfangBestaetigt","ohne:geplantFuer"]}'::jsonb;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice '429300 : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  select s.regel #> '{teile,bewegungen}' into v_ist from public.app_state_ma_schreibregel s where s.muster = 'state:material';
  if v_ist is null then
    raise notice '429300 : state:material sans règle bewegungen dans cette base — rien';
  elsif v_ist ->> 'form' = 'schalter' then
    null;   -- déjà posé
  elsif v_ist is distinct from v_mess then
    raise notice '429300 : state:material.bewegungen porte une autre règle que celle mesurée (%) — rien', v_ist;
  else
    update public.app_state_ma_schreibregel
       set regel = jsonb_set(regel, '{teile,bewegungen}',
                     jsonb_build_object('form', 'schalter', 'schalter', 'material.ma_bewegungen_eng',
                                        'tuer', 'josan.material_tuer', 'ein', v_ein, 'aus', v_mess)),
           notiz = coalesce(notiz, '') || ' — 429300 AUDIT-MAT C1 11.11.2026 (bewegungen : schalter material.ma_bewegungen_eng)'
     where muster = 'state:material';
  end if;
end
$do$;

-- ④ ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()\n'
             || E'   where key = ''state:material'';\n';
  v_neu text := E'  /* 20261111429300 C1 : la porte étroite se nomme à trg_15 (règle « aus » de bewegungen pour CETTE écriture) */\n'
             || E'  perform set_config(''josan.material_tuer'', txid_current()::text, true);\n'
             || v_alt
             || E'  perform set_config(''josan.material_tuer'', '''', true);\n';
begin
  if v_oid is null then
    raise notice '429300 : material_uebergabe_beantworten absente dans cette base (428700 pas encore jouée) — rien ; rejouer ce fichier après 428700';
    return;
  end if;
  if position('20261111429300 C1' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '429300 : material_uebergabe_beantworten — le motif « update app_state » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
