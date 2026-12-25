-- =============================================================================
-- 20261224018900 · LES NIVEAUX RÉGLÉS SUR L'ORDRE DU CHEF (25.12.2026, « tu as mon autorisation, selon ta proposition »). À poser par COORD.
-- =============================================================================
-- CONSTAT (production, 25.12., docs/plan-1217/compte4/reprise-1224/NIVEAUX-LISTE-1225.md) : 89 lignes du catalogue et 32 Abläufe à 2 (« Vorschlagen »),
--   presque tous des projets ; cinq décisions de paie sans aucun niveau.
-- CE QUE ÇA POSE : 3 = « nach Ja ausführen ». Une personne dit toujours Ja ; le droit de chacun reste jugé par la porte.
--   ① 86 lignes du catalogue : 2 → 3. Restent à 2 : Projekt löschen: verlangt das Wort LÖSCHEN, ein Ja reicht dafür nicht; Unterschreiben: die Unterschrift leistet die Person selbst; Punkt vor Ort geprüft: das sagt nur, wer dort war.
--   ② 4 Abläufe qui ont une porte : 2 → 3 (D1.befehle.nachtragEinreichen, D1.befehle.nachtragEntscheiden, D2.bautagebuch.freigabe, D2.ln.nachtragAbrechnen).
--      Les 28 autres restent à 2 : leur pas n'a pas de porte que le Zwilling puisse ouvrir seul (le Ja y passe par Wily ou par l'écran).
--   ③ Ersatzkette (D1.app.ersatzKette), sans niveau propre : 3, seulement si le niveau de son Bereich donne moins.
--   ④ cinq Abläufe de paie : 3, jamais plus. Rien de l'Abschluss ni de DATEV. Clé vernetzung:wirkung_lohn_1217 éteinte : rien.
-- JAMAIS ICI : 4 ou 5, autopilot:geld_1214, Lexoffice, un effacement, un droit, un calcul de paie.
-- SEUL un niveau encore à 2 (① ②) ou absent (③ ④) est touché : ce que quelqu'un a réglé depuis reste. Plafond du serveur plus bas : laissé, et dit.
-- La valeur d'avant est gardée dans zwilling_regler_verlauf. Rejouable.
-- INVERSE : supabase/rollback/20261224018900_niveaux_chef_1225_inverse.sql
-- BANC : src/__tests__/josan-handeln-1223/niveaux-1225-pglite.test.js · ESSAI AVANT/APRÈS : docs/plan-1217/compte4/niveaux-1225-TEST.sql
-- =============================================================================
do $$
declare
  c_grund constant text := 'Anordnung des Chefs, 25.12.2026 (20261224018900)';
  v_id text;
  v_alt jsonb;
  v_n int := 0;
  v_deckel int;
begin
  if to_regclass('public.zwilling_autonomie') is null or to_regclass('public.zwilling_regler_verlauf') is null then
    raise notice '20261224018900 : Regler fehlt, nichts gesetzt'; return;
  end if;
  -- ① Katalog
  foreach v_id in array array[
    '816767e15f', '570320b9c1', '4e19221872', '3a8b9f99c7', 'a833080193', '853c43d63c', '0f9497ef8b', 'c9b1068d9e',
    'd5dbb5a417', '6761d90a32', '493fea68a3', '7c1b0325f8', '872eb3a926', 'fc586ddb5c', '6d7add5cc7', 'adfcb2da0e',
    '97d18d708e', '7fa320b8b6', '9084a07869', '7291efb3c5', '5099db80cb', '3f0cadfeec', 'e73f5c47b3', '6beb79b3cf',
    '50ef629914', 'b610deae35', 'd3544fb8c3', '06517ae3b5', 'b1f574de96', '4d9bd84ed1', 'e0af30d848', 'f56da55361',
    'c28db2ac59', '3df4591396', '6b697c96c7', '3c1c852982', '9b8e0ebcc7', '83e1cf3eae', 'd2b04934e9', '4a6424522d',
    '81f3da902f', '112c60b418', 'ad9168dc7e', '65f82afde3', 'a436ffb92a', '639043d34e', '3dd71b4e9e', '413f0f6447',
    'bbb6f7b758', '9e15cdfdf7', 'f877e14838', '71d12d2f6c', 'b87759d370', 'b265b9521c', '42a37ff10b', '8684311cef',
    '39f918624a', 'c7d733be5c', '66c4797f9d', 'd074bd5e4a', '4b664b13a7', 'bb8cac2e06', '832d2c85f3', 'a88b7464d6',
    '1d60410632', '9d7f4da8f4', 'c0a4ed0c3b', '03beb571c6', 'bfd06620ce', '2c932f0355', '74fc3a2d4b', 'e1a59bdf5c',
    '448011314a', '54a03d37eb', '22c0501f3d', '20ec9c726b', '398e14b27e', '4a1f8ba8c2', 'df4db68d75', '5a1189fdb8',
    '3e2996050e', '77e6bf8e25', '3d96065cf2', 'ac83524b58', '14ea195683', '1fdeddccb5'] loop
    if not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = v_id and a.stufe = 2) then continue; end if;
    if public.zwilling_autonomie_grenze(v_id) < 3 then raise notice '% : Grenze unter 3, bleibt bei 2', v_id; continue; end if;
    select to_jsonb(a) into v_alt from public.zwilling_autonomie a where a.katalog_id = v_id;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', v_id, jsonb_build_object('stufe', 2, 'zeile', v_alt), jsonb_build_object('stufe', 3), c_grund, null, 'chefin');
    update public.zwilling_autonomie set stufe = 3, geaendert_am = now(), geaendert_von = null where katalog_id = v_id;
    v_n := v_n + 1;
  end loop;
  raise notice '20261224018900 : % Katalogzeilen auf 3', v_n;

  if to_regclass('public.zwilling_ablauf_stufe') is null or to_regclass('public.zwilling_ablauf_deckel') is null then return; end if;
  v_n := 0;
  -- ② Abläufe mit einer Tür
  foreach v_id in array array['D1.befehle.nachtragEinreichen', 'D1.befehle.nachtragEntscheiden', 'D2.bautagebuch.freigabe', 'D2.ln.nachtragAbrechnen'] loop
    select to_jsonb(s) into v_alt from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id and s.stufe = 2;
    if v_alt is null then continue; end if;
    select d.deckel into v_deckel from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id;
    if coalesce(v_deckel, 4) < 3 then raise notice '% : Grenze %, bleibt bei 2', v_id, v_deckel; continue; end if;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', 'ablauf:' || v_id, jsonb_build_object('stufe', 2, 'zeile', v_alt), jsonb_build_object('stufe', 3, 'quelle', 'eigen'), c_grund, null, 'chefin');
    update public.zwilling_ablauf_stufe set stufe = 3, quelle = 'eigen', gesetzt_von = null, gesetzt_am = now(), grund = c_grund where ablauf_id = v_id;
    v_n := v_n + 1;
  end loop;
  -- ③ Ersatzkette · ④ Lohn : bisher ohne eigene Stufe
  foreach v_id in array array['D1.app.ersatzKette', 'DL.lohn.kraftstoffAbzugEntscheiden', 'DL.lohn.fuhrparkAbzugEntscheiden', 'DL.lohn.vorschussAbziehen', 'DL.lohn.klaerungFall', 'DL.lohn.sammelFreigabe'] loop
    if not exists (select 1 from public.zwilling_ablauf_kette k where k.ablauf_id = v_id) or exists (select 1 from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id) then continue; end if;
    if v_id = 'D1.app.ersatzKette' then
      if coalesce((select d.deckel from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id), 1) < 3 then raise notice '% : Grenze unter 3', v_id; continue; end if;
      if coalesce((public.vernetzung_stufe(v_id) ->> 'wirksam')::int, 0) >= 3 then continue; end if;
    elsif not public.vernetzung_wirkung_an('lohn') then
      raise notice '% : vernetzung:wirkung_lohn_1217 ist aus, nichts gesetzt', v_id; continue;
    end if;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', 'ablauf:' || v_id, jsonb_build_object('stufe', null, 'zeile', null), jsonb_build_object('stufe', 3, 'quelle', 'eigen'), c_grund, null, 'chefin');
    insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (v_id, 3, 'eigen', null, now(), c_grund);
    v_n := v_n + 1;
  end loop;
  raise notice '20261224018900 : % Abläufe auf 3', v_n;
end $$;
