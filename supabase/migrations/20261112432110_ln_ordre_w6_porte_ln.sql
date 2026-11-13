-- =============================================================================
-- M3.ln-ordre 12.11.2026 — 20261112432110 (A.mig …grz4, train 36) : W6, LA PORTE « ln ».
-- À POSER APRÈS 20261112432100 (umlauf-natur). Fiche : docs/schalter/ln-ordre-umlauf-natur.md.
-- Banc : src/__tests__/ln-ordre-1112/umlauf-natur-pglite.test.js (les deux fichiers ensemble).
-- =============================================================================
-- ② W6 · LA DÉCISION SUR UN LN APPARTIENT AU DROIT « ln » (D1 du propriétaire).
--    INTERRUPTEUR PROPRE : read_from["ln:ordre_entscheid_ln"] = "ein" (le même que
--    l'écran W6, src/modules/ln/lnOrdre.js, qui lit « an » ou « ein »). AUS par défaut.
-- =============================================================================
-- UN LN = vorlage qui commence par « LNW- » (lnwVordruck.js:318-342 : LNW-INFRAGO,
--  LNW-FWD, LNW-FSG, LNW-PAPIER). Les autres documents : rien ne change.
-- CE QUI CHANGE sous « ein » :
--  · part dateien (document non gelé) : sur un LN, entscheidungen n'accepte plus que
--    zuordnung, freigabe, freigabe_zurueckgenommen (règle « eigen_regel » de la liste,
--    choisie quand la fiche est un LN non gelé des deux côtés) ; le reste reste libre.
--  · part dateien_umlauf (document gelé, schreiben.dateien) : sur un LN, idem, le
--    reste comme v_umlauf.
--  · part NEUVE « ln » (schreiben.ln ; prod : administrator, geschaeftsfuehrung,
--    ln_manager, einsatzleiter) : sur un LN, ajoute angenommen et
--    korrektur_angefordert (+ geaendertAm), rien d'autre. AUS : « gleich » (ne
--    laisse rien passer de plus).
-- QUI PERD sous « ein » (prod) : teamleiter, verwaltung, lohn, kraftstoff, fuhrpark —
--  Annehmen et Korrektur (manager) sur un LN ; ils gardent le dépôt, la zuordnung, la
--  freigabe. Archivieren : inchangé ici (part dokument_archivieren : administrator,
--  geschaeftsfuehrung, qui ont « ln »).
-- GARDE : dateien / dateien_umlauf ne sont changées que si leur règle est celle de
--  030200 mot pour mot (comparaison jsonb) ; la part ln : ON CONFLICT DO NOTHING.
-- ROLLBACK ② :
-- RB| update public.app_state_teilrecht set regel = regel -> 'aus'
-- RB| where grundschluessel = 'state:dokumente' and bereich in ('dateien','dateien_umlauf')
-- RB| and regel ->> 'schalter' = 'ln:ordre_entscheid_ln';
-- RB| delete from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'ln';
-- =============================================================================
do $w6$
declare
  v_offen  text := 'in:zustand=Entwurf,zu ergänzen,gesendet,zurück erhalten,abgelehnt||ohne:zustand';
  v_ln     text := 'praefixe:vorlage=LNW-';
  v_nur_mgr jsonb := '{"form":"anhaengen","eigen":"in:art=zuordnung,freigabe,freigabe_zurueckgenommen"}';
  v_umlauf jsonb := '{"form":"objekt","rest":{"form":"gleich"},"teile":{
     "umlauf":{"form":"anhaengen"},"entscheidungen":{"form":"anhaengen"},
     "unterschriften":{"form":"anhaengen"},"verlauf":{"form":"anhaengen"},
     "ausgabe":{"form":"frei"},"verteilt":{"form":"frei"},"sammelverantwortlicher":{"form":"frei"},
     "rueckgabe":{"form":"frei"},"rueckmeldung":{"form":"frei"},"geaendertAm":{"form":"frei"}}}';
  v_dateien jsonb;
  v_umlauf_regel jsonb;
  v_alt jsonb;
begin
  if to_regclass('public.app_state_teilrecht') is null
     or position('20261111429300 C1' in coalesce(pg_get_functiondef(
          to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')), '')) = 0 then
    raise notice '432110 : moteur ou forme « schalter » absents — rien';
    return;
  end if;
  -- sans les parts de 030200, state:dokumente n'est pas gardée : on n'y met pas la première part
  if not exists (select 1 from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien') then
    raise notice '432110 : state:dokumente sans part dateien (030200 absente) — rien';
    return;
  end if;
  v_dateien := jsonb_build_object('form', 'liste', 'id', 'id', 'neu', 'immer', 'kein_weg', true,
     'weg', v_offen, 'fremd_wenn', v_offen, 'fremd', '{"form":"frei"}'::jsonb);
  v_umlauf_regel := jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true, 'fremd', v_umlauf);

  select regel into v_alt from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien';
  if v_alt = v_dateien then
    update public.app_state_teilrecht
       set regel = jsonb_build_object('form', 'schalter', 'schalter', 'ln:ordre_entscheid_ln',
             'ein', v_dateien || jsonb_build_object('eigen', jsonb_build_array(v_ln, v_offen),
                       'eigen_regel', jsonb_build_object('form', 'objekt', 'rest', '{"form":"frei"}'::jsonb,
                                                          'teile', jsonb_build_object('entscheidungen', v_nur_mgr))),
             'aus', v_dateien)
     where grundschluessel = 'state:dokumente' and bereich = 'dateien';
  elsif v_alt ->> 'schalter' is distinct from 'ln:ordre_entscheid_ln' then
    raise notice '432110 : la part dateien porte une règle inconnue, laissée';
  end if;

  select regel into v_alt from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien_umlauf';
  if v_alt = v_umlauf_regel then
    update public.app_state_teilrecht
       set regel = jsonb_build_object('form', 'schalter', 'schalter', 'ln:ordre_entscheid_ln',
             'ein', v_umlauf_regel || jsonb_build_object('eigen', jsonb_build_array(v_ln),
                       'eigen_regel', jsonb_set(v_umlauf, '{teile,entscheidungen}', v_nur_mgr)),
             'aus', v_umlauf_regel)
     where grundschluessel = 'state:dokumente' and bereich = 'dateien_umlauf';
  elsif v_alt ->> 'schalter' is distinct from 'ln:ordre_entscheid_ln' then
    raise notice '432110 : la part dateien_umlauf porte une règle inconnue, laissée';
  end if;

  insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
  ('state:dokumente', 'ln', 'schreiben.ln',
   jsonb_build_object('form', 'schalter', 'schalter', 'ln:ordre_entscheid_ln',
     'ein', jsonb_build_object('form', 'liste', 'id', 'id', 'kein_neu', true, 'kein_weg', true,
              'fremd_wenn', v_ln,
              'fremd', jsonb_build_object('form', 'objekt', 'rest', '{"form":"gleich"}'::jsonb, 'teile', jsonb_build_object(
                 'entscheidungen', '{"form":"anhaengen","eigen":"in:art=angenommen,korrektur_angefordert"}'::jsonb,
                 'geaendertAm', '{"form":"frei"}'::jsonb))),
     'aus', '{"form":"gleich"}'::jsonb),
   '432110 W6 : sur un LN, angenommen et korrektur_angefordert — droit ln (Schalter ln:ordre_entscheid_ln).')
  on conflict (grundschluessel, bereich) do nothing;
end
$w6$;
