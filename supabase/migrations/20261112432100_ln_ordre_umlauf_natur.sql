-- =============================================================================
-- M3.ln-ordre 12.11.2026 — UMLAUF-NATUR : LES PARTS DE CIRCULATION DE
-- state:dokumente N'AJOUTENT PLUS QUE « korrektur_angefordert » À entscheidungen.
-- DERRIÈRE L'INTERRUPTEUR read_from["dokumente:umlauf_natur"] = "ein", AUS PAR DÉFAUT.
-- NUMÉRO 20261112432100 (A.mig …grz4, réserve M3, train 36). La porte W6 suit dans 20261112432110.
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
    raise notice '432100 : app_state_teilrecht fehlt — nichts';
    return;
  end if;
  if position('20261111429300 C1' in coalesce(pg_get_functiondef(
       to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')), '')) = 0 then
    raise notice '432100 : la forme « schalter » (20261111429305) manque — rien n est posé';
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
             notiz = coalesce(notiz, '') || ' · 432100 umlauf-natur : entscheidungen nur korrektur_angefordert (Schalter dokumente:umlauf_natur)'
       where grundschluessel = 'state:dokumente' and bereich = v_r.bereich;
    else
      raise notice '432100 : % trägt eine fremde entscheidungen-Regel (%), bleibt stehen', v_r.bereich, v_r.e;
    end if;
  end loop;
end
$natur$;
