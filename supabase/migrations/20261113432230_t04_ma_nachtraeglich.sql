-- =============================================================================
-- 20261112418410 (numéro donné par A, travail/NUMEROS.md) · M1.ba-12 · 12.11.2026 — T04 (concept coord/bus-1111 travail/concepts/T04.md, validé par le propriétaire) :
-- KRAFTSTOFF CÔTÉ MITARBEITER — corriger ou retirer sa demande tant qu'elle n'est pas traitée,
-- déclarer « Beleg verloren ». Interrupteur AUS read_from["kraftstoff:ma_nachtraeglich"] = "ein".
-- =============================================================================
-- MESURÉ (prod 33a @bcf6e6d236) : la règle MA de state:fuelreq (20261027035900), partie anfragen :
--   neu = id:maId + status eingereicht ; une demande déposée ne change QUE son status → beleg_erhalten ;
--   kein_weg. Le MA ne peut donc ni corriger, ni retirer, ni déclarer un Beleg perdu : 42501
--   « anfragen: eigener Eintrag …: <champ>: dieser Teil wird hier nicht verändert ».
--   La Notfall-Tankung (une demande NEUVE « eingereicht ») passe déjà cette règle : rien à ouvrir pour elle.
--
-- CE QUE CE FICHIER POSE (rejouable) : app_state_ma_schreibregel state:fuelreq, teile.anfragen sous la
-- forme « schalter » (posée par 20261111429305) :
--   aus = la partie anfragen d'aujourd'hui, MOT POUR MOT (lue dans la base, pas recopiée) ;
--   ein = { form: oder, regeln: [
--     ① la partie d'aujourd'hui (déposer, Beleg reçu) ;
--     ② CORRIGER : l'ancienne ET la nouvelle entrée sont à lui, « eingereicht », sans bearbeiter, sans
--        ablehnungsgrund, sans zurueckgezogen ; seuls betragVorschlag, grund, nachtraeglich changent ;
--     ③ RETIRER : mêmes conditions (status eingereicht|abgelehnt) ; seul status → « abgelehnt » et le
--        marqueur zurueckgezogen changent. Une demande traitée (angenommen, ausgezahlt…, ou refusée par le
--        bureau, qui pose toujours un ablehnungsgrund ; ou rouverte, qui garde son bearbeiter) : refusée.
--        Archivée, jamais effacée (kein_weg) ;
--     ④ BELEG VERLOREN : sur sa demande, seul belegVerlustGemeldet change. Le Belegverlust lui-même
--        (state:fuelreq.belegverluste, anfragen[].belegVerlust) reste au Tank-Manager : règle bureau inchangée ]}.
--   Aucune entrée neuve par ②③④ (kein_neu), aucune entrée retirée (kein_weg).
-- La ligne n'est changée que si la partie anfragen est une « liste » (état mesuré) ; déjà posée : rien.
--
-- RESTE CONNU, ACCEPTÉ : sur une demande QU'IL A DÉJÀ RETIRÉE (abgelehnt, sans ablehnungsgrund ni
-- bearbeiter), le MA peut encore réécrire son propre marqueur zurueckgezogen. Le status ne revient pas
-- (② exige eingereicht des deux côtés, ③ n'écrit que « abgelehnt ») : aucun argent ne bouge.
--
-- AUS = aujourd'hui : la règle « aus » est l'ancienne partie, telle quelle. Le Tank-Manager (Dispo, trg_16
-- teilrecht) n'est pas jugé par cette règle. AUCUN droit retiré, aucune donnée réécrite, aucun DELETE,
-- aucune table, aucun trigger.
-- INTERRUPTEUR : app_config.read_from["kraftstoff:ma_nachtraeglich"] = "ein" ; absent / autre = AUS.
--   Fiche : docs/schalter/kraftstoff-ma-nachtraeglich.md.
-- BANC : src/__tests__/t04-1112/t04-ma-nachtraeglich-pglite.test.js.
-- ROLLBACK : retirer la clé (AUS). Pour retirer la forme :
--   update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,anfragen}', regel #> '{teile,anfragen,aus}')
--    where muster = 'state:fuelreq' and regel #>> '{teile,anfragen,schalter}' = 'kraftstoff:ma_nachtraeglich';
-- =============================================================================

do $do$
declare
  v_regel jsonb;
  v_alt   jsonb;
  v_pruef text;
  v_ein   jsonb;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice 'T04 : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  select pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')) into v_pruef;
  if v_pruef is null or position('20261111429300 C1' in v_pruef) = 0 then
    raise exception 'T04 : la forme « schalter » (20261111429305) manque dans app_state_ma_pruefen' using errcode = 'P0001';
  end if;
  select s.regel into v_regel from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq';
  v_alt := v_regel #> '{teile,anfragen}';
  if v_regel is null then
    raise notice 'T04 : state:fuelreq sans règle MA dans cette base — rien';
    return;
  end if;
  if v_alt ->> 'form' = 'schalter' and v_alt ->> 'schalter' = 'kraftstoff:ma_nachtraeglich' then
    return;   -- déjà posé
  end if;
  if v_alt is null or v_alt ->> 'form' is distinct from 'liste' then
    raise notice 'T04 : state:fuelreq.anfragen porte une autre règle que celle mesurée (%) — rien', v_alt;
    return;
  end if;
  v_ein := jsonb_build_object('form', 'oder', 'regeln', jsonb_build_array(
    v_alt,
    '{"form":"liste","kein_neu":true,"kein_weg":true,
      "eigen":["id:maId","in:status=eingereicht","ohne:bearbeiter","ohne:ablehnungsgrund","ohne:zurueckgezogen"],
      "eigen_regel":{"form":"objekt","teile":{"betragVorschlag":{"form":"frei"},"grund":{"form":"frei"},"nachtraeglich":{"form":"frei"}}}}'::jsonb,
    '{"form":"liste","kein_neu":true,"kein_weg":true,
      "eigen":["id:maId","in:status=eingereicht,abgelehnt","ohne:bearbeiter","ohne:ablehnungsgrund"],
      "eigen_regel":{"form":"objekt","teile":{"status":{"form":"wert_in","werte":["abgelehnt"]},"zurueckgezogen":{"form":"frei"}}}}'::jsonb,
    '{"form":"liste","kein_neu":true,"kein_weg":true,"eigen":"id:maId",
      "eigen_regel":{"form":"objekt","teile":{"belegVerlustGemeldet":{"form":"frei"}}}}'::jsonb));
  update public.app_state_ma_schreibregel
     set regel = jsonb_set(regel, '{teile,anfragen}',
                   jsonb_build_object('form', 'schalter', 'schalter', 'kraftstoff:ma_nachtraeglich', 'ein', v_ein, 'aus', v_alt)),
         notiz = coalesce(notiz, '') || ' — T04 12.11.2026 (anfragen : schalter kraftstoff:ma_nachtraeglich — corriger, retirer, Beleg verloren)'
   where muster = 'state:fuelreq';
end
$do$;
