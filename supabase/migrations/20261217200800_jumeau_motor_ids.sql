-- =============================================================================
-- 20261217200800 · REPRISE 17.12.2026 (C8) — les ids d'Ablauf de plus de 40 caractères, EN PROD : 20261216400000 y est
-- appliquée depuis le 17.12 ~01h (jumeau_katalog_1216 : 58 lignes sur 8 ids longs) et concept:jumeau_ablaeufe_1216 y est AN.
-- Pose 1217-d (17.12) : le catalogue du code compte 535 Abläufe et 18 ids longs ; la liste des paires passe de 8 à 18. Les 10
-- ids neufs n'existent dans aucune base posée (ni prod ni staging) : pour eux, rien à réécrire ; 20261217201000 les insère
-- directement sous leur id moteur. Rejouée sur une base qui a la version à 8 paires : les 8 sont déjà faites, rien ne casse.
-- Le client (katalogTor, C8 lot 4) lit l'id MOTEUR (src/lib/zwilling/motorId1217.js : 31 caractères + « _ » + FNV-1a,
-- 40 caractères) ; cette migration fait passer les données serveur au même id, pour que client et serveur concordent.
--
-- LA LISTE EXPLICITE (revue C8 lot 5b, 17.12 : plus aucune recherche générique ; chaque UPDATE vise ses lignes par égalité) :
--   ① jumeau_katalog_1216.ablauf_id — écrite par la seule migration 20261216400000 (aucune fonction n'y écrit) ; clé (ablauf_id, nr).
--   ② signale_v2_plan.ablauf (« id#nr ») — écrite par la seule migration 20261216300000 (aucune fonction n'y écrit) ; égalité
--      sur l'une des 40 valeurs « id#1 » … « id#40 » (et « id » seul).
--   ③ netz_motor_stufen.element (art « ablauf » : « id » ; art « schritt » : « id#nr ») — écrite par netz_motor_stufe_setzen
--      (gestes de la Steuerung : netz_steuerung_anwenden / _zurueck, netz_stufe3_vorschlag), qui accepte tout élément
--      ^[A-Za-z0-9_:#./-]{2,160}$ SANS regarder le catalogue : un client d'avant C8 lot 4 a pu y écrire un id long. Clé
--      (art, element, aktion) : égalité, par la clé primaire. Une ligne dont la forme moteur existe déjà (même art, aktion) n'est
--      PAS touchée (notice) : c'est la plus récente qui vaut, rien n'est supprimé.
-- Ce qui n'est PAS dans la liste, et pourquoi (le code qui écrit refuse un id de plus de 40 caractères, ou n'écrit pas d'Ablauf) :
--   zwilling_regler_soll.objektiv (zwilling_regler_soll_setzen : ^ablauf_fristgerecht:[a-z0-9_]{2,40}$),
--   zwilling_frist.element (zwilling_frist_setzen, frist_eine_1216_aus_reglage : {2,40}#[1-8]),
--   netz_schutz_klassen.element (netz_schutz_einstufen : exige un modèle vivant dans tagesbericht_ablaeufe, id {2,40}),
--   netz_eskalation_*, netz_schritt_steuerung_versionen, netz_motor_vorgaenge / _aktionen, n3_ereignis_start,
--   tagesbericht_netz_vorschlaege (contrainte ablauf_id {2,40}), zwilling_stufe5 (éléments fixes : aufgabe_eskalation, nachtrag,
--   nachweis). JAMAIS réécrits : les sauvegardes (sicherung*), les journaux et historiques (*_verlauf, *_versionen, *_journal,
--   *_spur, *_anpassung), app_state*, la paie (lohn*, non lue).
-- Idempotente : rejouée, plus aucune ligne de la liste ne porte d'id long → rien. Aucun DELETE, aucun schéma changé.
-- Comptage avant / après (lecture seule, MÊME liste) : scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql.
-- Inverse : supabase/rollback/20261217200800_jumeau_motor_ids_inverse.sql.
-- =============================================================================
do $m$
declare
  p record;
  n int;
  v_summe int := 0;
  v_schritte text[];
begin
  for p in select x.lang as von, x.kurz as nach from (values
    ('d1_abwesenheit_urlaub_aenderung_entscheiden', 'd1_abwesenheit_urlaub_aenderung_f86ff231'),
    ('d1_einsatzsteuerung_planungsregeln_einstellen', 'd1_einsatzsteuerung_planungsreg_2de93a8b'),
    ('d1_einsatzsteuerung_schicht_detail_pflegen', 'd1_einsatzsteuerung_schicht_det_2bb8ee2c'),
    ('d1_einsatzsteuerung_woche_planen_und_senden', 'd1_einsatzsteuerung_woche_plane_d2f5de71'),
    ('d1_koordination_aufgabe_zuweisen_und_pruefen', 'd1_koordination_aufgabe_zuweise_14d384e5'),
    ('d1_koordination_bericht_lesen_und_bearbeiten', 'd1_koordination_bericht_lesen_u_7f6f9654'),
    ('d2_tagesbericht_netz_eskalation_einstellen', 'd2_tagesbericht_netz_eskalation_b8b6ea51'),
    ('d2_tagesbericht_netz_vorschlag_entscheiden', 'd2_tagesbericht_netz_vorschlag_bd98528a'),
    ('d4_notifications_glocke_dispo_bearbeiten__2', 'd4_notifications_glocke_dispo_b_7437cf9c'),
    ('d4_notifications_schicht_avis_entscheiden', 'd4_notifications_schicht_avis_e_367f5b0a'),
    ('d5_zwilling_regler_ausfall_vertretung_regeln', 'd5_zwilling_regler_ausfall_vert_f48d9bdd'),
    ('d5_zwilling_regler_ereignis_start_anzeige', 'd5_zwilling_regler_ereignis_sta_8defdf01'),
    ('d5_zwilling_regler_fg_szenario_uebernehmen', 'd5_zwilling_regler_fg_szenario_4e4cffb8'),
    ('d5_zwilling_regler_plan_gesendet_nachziehen', 'd5_zwilling_regler_plan_gesende_aad6ffb1'),
    ('kraftstoff_ablauf_leitstand_belegverfolgung', 'kraftstoff_ablauf_leitstand_bel_a2319517'),
    ('material_ablauf_uebergabe_nachsorge_chefin', 'material_ablauf_uebergabe_nachs_edc9ab74'),
    ('projekte_ablauf_nachtrag_nachweis_terrain', 'projekte_ablauf_nachtrag_nachwe_e6772dc7'),
    ('projekte_ablauf_projekt_doku_unterschrift', 'projekte_ablauf_projekt_doku_un_32c03a39')) as x(lang, kurz)
  loop
    select array_agg(p.von || '#' || g) into v_schritte from generate_series(1, 40) g;
    -- ① le catalogue tiré du code
    if to_regclass('public.jumeau_katalog_1216') is not null then
      update public.jumeau_katalog_1216 k set ablauf_id = p.nach
       where k.ablauf_id = p.von
         and not exists (select 1 from public.jumeau_katalog_1216 z where z.ablauf_id = p.nach and z.nr = k.nr);
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 : jumeau_katalog_1216 % → % : % ligne(s)', p.von, p.nach, n; end if;
      if exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = p.von) then
        raise notice 'C8 200800 : jumeau_katalog_1216 garde % (la forme % existe déjà pour ce pas)', p.von, p.nach;
      end if;
    end if;
    -- ② le plan SIGNALE v2
    if to_regclass('public.signale_v2_plan') is not null then
      update public.signale_v2_plan s set ablauf = p.nach || substr(s.ablauf, length(p.von) + 1)
       where s.ablauf = p.von or s.ablauf = any (v_schritte);
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 : signale_v2_plan % → % : % ligne(s)', p.von, p.nach, n; end if;
    end if;
    -- ③ les niveaux du moteur (Steuerung)
    if to_regclass('public.netz_motor_stufen') is not null then
      update public.netz_motor_stufen m set element = p.nach || substr(m.element, length(p.von) + 1)
       where ((m.art = 'ablauf' and m.element = p.von) or (m.art = 'schritt' and m.element = any (v_schritte)))
         and not exists (select 1 from public.netz_motor_stufen z where z.art = m.art and z.aktion = m.aktion
                          and z.element = p.nach || substr(m.element, length(p.von) + 1));
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 : netz_motor_stufen % → % : % ligne(s)', p.von, p.nach, n; end if;
      if exists (select 1 from public.netz_motor_stufen m where (m.art = 'ablauf' and m.element = p.von) or (m.art = 'schritt' and m.element = any (v_schritte))) then
        raise notice 'C8 200800 : netz_motor_stufen garde une ligne % (la forme % existe déjà, même art et aktion)', p.von, p.nach;
      end if;
    end if;
  end loop;
  raise notice 'C8 200800 : % ligne(s) en tout', v_summe;
end $m$;
