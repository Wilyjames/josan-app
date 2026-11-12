-- =============================================================================
-- M3.ln-ordre 12.11.2026 — UMLAUF-NATUR : LES PARTS DE CIRCULATION DE
-- state:dokumente N'AJOUTENT PLUS QUE « korrektur_angefordert » À entscheidungen.
-- DERRIÈRE L'INTERRUPTEUR read_from["dokumente:umlauf_natur"] = "ein", AUS PAR DÉFAUT.
-- NUMÉRO PROVISOIRE (990100) : le numéro définitif est demandé à A.mig (bus …6osw).
-- =============================================================================
-- CONSTAT (banc src/__tests__/ln-ordre-1112/umlauf-natur-pglite.test.js, droits de
--  prod ; preuve d'origine sur la branche m3/ln-ordre-preuve-empfang-1112) :
--  v_umlauf (20261030030200:50-55) donne à entscheidungen la forme « anhaengen »,
--  qui ne regarde pas la nature (20261027050000:363-397). Les parts empfang
--  (dateien.select), dokument-senden, dokument_archivieren et qm_freigabe la
--  reprennent. Les profils qui LISENT seulement les documents (statistiker,
--  projektmanager, materialwirtschaft, unterkunft, fahrgemeinschaft,
--  qualitaetsmanagement) ajoutent donc « angenommen » sur un LN, même signé ;
--  le client lit la dernière acceptation (vertrauen.js, ablage.js) : un faux
--  « angenommen » vaut acceptation et ferme une correction ouverte.
-- CE QUE LE CLIENT ÉCRIT PAR CES PARTS (src/lib/dokument/ablage.js, portes
--  ohneWache / je) : korrekturAnfordern (destinataire) ajoute art
--  korrektur_angefordert ; versenden, geteilt, archivieren, unterschreiben,
--  anManagerZurueck, geoeffnet, heruntergeladen et kontrolleErfassen n'ajoutent
--  RIEN à entscheidungen. angenommen, freigabe, zuordnung passent par la part
--  « dateien » (torWache("dateien")), que ce fichier ne touche pas.
-- CE QUE CE FICHIER CHANGE : dans les 4 parts, teile.entscheidungen devient la
--  forme « schalter » (20261111429305) :
--    ein : {anhaengen, eigen: art = korrektur_angefordert ET anfrageArt ∈ feld,kunde,papier}
--          (la demande du MANAGER, anfrageArt = manager, passe par wacheManager → part
--          « dateien », jamais par ces parts : vertrauen.js:760, ablage.js:1130-1137)
--    aus : {anhaengen}  (mot pour mot la règle d'aujourd'hui)
--  AUS ne change donc rien. EIN : une entrée d'une autre nature est refusée
--  (42501) par ces parts.
-- PAS CHANGÉ (dit, avec raison) : la bascule de zustand vers « unterschrieben »
--  par empfang. Le client s'en sert : unterschreiben (ohneWache, destinataire)
--  fait passer le document « unterschrieben » quand toutes ses zones sont
--  signées (src/lib/dokument/unterschrift.js:521-546). La langue des règles ne
--  sait pas lier zustand à la croissance de unterschriften : RISQUE RÉSIDUEL
--  nommé (un lecteur peut geler un document envoyé sans signer), à traiter par
--  une porte serveur de signature, hors de ce fichier.
-- PAS CHANGÉ non plus : les parts dateien et dateien_umlauf (W6), sicherung, le
--  Mitarbeiter (trg_15), toute fonction, policy ou donnée. Aucune fonction neuve
--  (donc rien à révoquer).
-- GARDE : une part n'est changée que si son entscheidungen est encore
--  {"form":"anhaengen"} ; déjà posée : sautée ; autre forme : NOTICE, laissée.
-- SANS 429305 : NOTICE, rien (la forme serait « unbekannte Regel » et fermerait tout).
-- À SAVOIR : rejouer 20261030030200 (on conflict do update) remet l'ancienne
--  règle et défait ce fichier ; le rejouer ensuite le repose.
-- REJOUABLE : oui.
-- EINSCHALTEN / ZURÜCK : docs/schalter/ln-ordre-umlauf-natur.md
-- ROLLBACK ganz :
-- RB| update public.app_state_teilrecht set regel = jsonb_set(regel, '{fremd,teile,entscheidungen}', '{"form":"anhaengen"}')
-- RB| where grundschluessel = 'state:dokumente' and bereich in ('empfang','dokument-senden','dokument_archivieren','qm_freigabe')
-- RB| and regel #>> '{fremd,teile,entscheidungen,schalter}' = 'dokumente:umlauf_natur';
-- =============================================================================

do $natur$
declare
  v_ziel jsonb := '{"form":"schalter","schalter":"dokumente:umlauf_natur",
                    "ein":{"form":"anhaengen","eigen":["in:art=korrektur_angefordert","in:anfrageArt=feld,kunde,papier"]},
                    "aus":{"form":"anhaengen"}}';
  v_r record;
begin
  if to_regclass('public.app_state_teilrecht') is null then
    raise notice '990100 : app_state_teilrecht fehlt — nichts';
    return;
  end if;
  if position('20261111429300 C1' in coalesce(pg_get_functiondef(
       to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')), '')) = 0 then
    raise notice '990100 : la forme « schalter » (20261111429305) manque — rien n est posé';
    return;
  end if;
  for v_r in
    select t.bereich, t.regel #> '{fremd,teile,entscheidungen}' as e
      from public.app_state_teilrecht t
     where t.grundschluessel = 'state:dokumente'
       and t.bereich in ('empfang', 'dokument-senden', 'dokument_archivieren', 'qm_freigabe')
  loop
    if v_r.e = v_ziel then
      continue;
    elsif v_r.e = '{"form":"anhaengen"}'::jsonb then
      update public.app_state_teilrecht
         set regel = jsonb_set(regel, '{fremd,teile,entscheidungen}', v_ziel),
             notiz = coalesce(notiz, '') || ' · 990100 umlauf-natur : entscheidungen nur korrektur_angefordert (Schalter dokumente:umlauf_natur)'
       where grundschluessel = 'state:dokumente' and bereich = v_r.bereich;
    else
      raise notice '990100 : % trägt eine fremde entscheidungen-Regel (%), bleibt stehen', v_r.bereich, v_r.e;
    end if;
  end loop;
end
$natur$;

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
    raise notice '990100 ② : moteur ou forme « schalter » absents — rien';
    return;
  end if;
  -- sans les parts de 030200, state:dokumente n'est pas gardée : on n'y met pas la première part
  if not exists (select 1 from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien') then
    raise notice '990100 ② : state:dokumente sans part dateien (030200 absente) — rien';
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
    raise notice '990100 ② : la part dateien porte une règle inconnue, laissée';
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
    raise notice '990100 ② : la part dateien_umlauf porte une règle inconnue, laissée';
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
   '990100 ② W6 : sur un LN, angenommen et korrektur_angefordert — droit ln (Schalter ln:ordre_entscheid_ln).')
  on conflict (grundschluessel, bereich) do nothing;
end
$w6$;
