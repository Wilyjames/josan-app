-- =============================================================================
-- 20261223680000 · L'INTERRUPTEUR GÉNÉRAL DE LA PLANSPERRE EST VU AU PASSAGE SUIVANT (P1-GARDES, 24.12.2026).
-- NUR GESCHRIEBEN : COORD2 la pose, après 20261223653000.
--
-- CONSTAT (banc src/__tests__/c2-sperre-1223/haupt-serveur-pglite.test.js, rouge) : 20261223152000 avait mis la clé plansperre.haupt_1223 et la fonction
--   plansperre_haupt_ein dans l'empreinte lue par le passage de cinq minutes. 20261223653000 a remplacé cette empreinte par une empreinte PAR PERSONNE
--   et les a oubliées. Le bouton de l'écran va bien : il recalcule lui-même. Mais une clé changée à la main dans la base n'était vue
--   qu'après jusqu'à six heures ; pendant ce temps, « planbar » et les fonctions fermées disaient encore l'ancien réglage.
-- ICI : les deux noms entrent dans waechter_ablauf_stand_je_ma_1223, par remplacement exact dans le texte en place. Rien d'autre ne change :
--   même signature, mêmes droits, aucune clé, aucune table, aucune donnée. Rejouable. Au premier passage, chaque personne est rejugée une fois.
-- GARDE : 653000 pas posée : rien à faire (l'ancienne empreinte les contient). Texte inattendu : rien n'est posé, avec un avertissement.
-- INVERSE : supabase/rollback/20261223680000_plansperre_haupt_je_person_1224_inverse.sql · Banc : src/__tests__/c2-sperre-1223/haupt-je-person-pglite.test.js
-- CONTRÔLE (true, avant : false), lecture seule :
--   select position('plansperre.haupt_1223' in prosrc) > 0 from pg_proc where oid = to_regprocedure('public.waechter_ablauf_stand_je_ma_1223()');
-- =============================================================================
do $p1$
declare
  v_oid oid := to_regprocedure('public.waechter_ablauf_stand_je_ma_1223()');
  v_def text;
  v_schluessel constant text := 'c.value -> ''plansperre.je_funktion'',';
  v_funktion constant text := '''dokument_typ_gedeckt'',';
begin
  if v_oid is null then raise notice '20261223680000 : 20261223653000 pas posée, rien à faire'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('plansperre.haupt_1223' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_schluessel, ''))) <> length(v_schluessel) or (length(v_def) - length(replace(v_def, v_funktion, ''))) <> length(v_funktion) then
    raise warning '20261223680000 : texte inattendu (waechter_ablauf_stand_je_ma_1223), rien posé'; return;
  end if;
  execute replace(replace(v_def, v_schluessel, v_schluessel || ' c.value -> ''plansperre.haupt_1223'','), v_funktion, v_funktion || ' ''plansperre_haupt_ein'',');
end
$p1$;
