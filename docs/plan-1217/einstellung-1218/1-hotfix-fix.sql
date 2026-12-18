-- EINSTELLUNG 1218 — HOTFIX/FIX, code en prod, sans précondition
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 65 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- app:fix_tranche1_1208 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('app:fix_tranche1_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'app:fix_tranche1_1208' is distinct from to_jsonb('an'::text);
-- fix:eine_abwesenheit_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:eine_abwesenheit_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:eine_abwesenheit_1217' is distinct from to_jsonb('an'::text);
-- fix:glocke_prioritaet_zusage_au_1213 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:glocke_prioritaet_zusage_au_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:glocke_prioritaet_zusage_au_1213' is distinct from to_jsonb('an'::text);
-- fix:kein_falscher_null_1213 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:kein_falscher_null_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:kein_falscher_null_1213' is distinct from to_jsonb('an'::text);
-- fix:ks_glocken_badge_1213 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:ks_glocken_badge_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:ks_glocken_badge_1213' is distinct from to_jsonb('an'::text);
-- fix:nur_hauptprofil_1213 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:nur_hauptprofil_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:nur_hauptprofil_1213' is distinct from to_jsonb('an'::text);
-- fix:profile_alle_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:profile_alle_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:profile_alle_1217' is distinct from to_jsonb('an'::text);
-- fix:profile_sicht_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:profile_sicht_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:profile_sicht_1216' is distinct from to_jsonb('an'::text);
-- fix:stundenkette_wahrheit_1213 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:stundenkette_wahrheit_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:stundenkette_wahrheit_1213' is distinct from to_jsonb('an'::text);
-- fix:traeger_profil_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:traeger_profil_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:traeger_profil_1217' is distinct from to_jsonb('an'::text);
-- fix:unterkunft_lesen_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:unterkunft_lesen_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:unterkunft_lesen_1217' is distinct from to_jsonb('an'::text);
-- fix:vertretung_recht_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:vertretung_recht_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:vertretung_recht_1217' is distinct from to_jsonb('an'::text);
-- fix:vertretung_vorschlag_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fix:vertretung_vorschlag_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:vertretung_vorschlag_1217' is distinct from to_jsonb('an'::text);
-- fuhrpark:audit_fix_1208 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('fuhrpark:audit_fix_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:audit_fix_1208' is distinct from to_jsonb('an'::text);
-- hotfix:abdeckung_nenner_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:abdeckung_nenner_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:abdeckung_nenner_1215' is distinct from to_jsonb('an'::text);
-- hotfix:alt_weg_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:alt_weg_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:alt_weg_1217' is distinct from to_jsonb('an'::text);
-- hotfix:antraege_css_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:antraege_css_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:antraege_css_1217' is distinct from to_jsonb('an'::text);
-- hotfix:anzeige_1214 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:anzeige_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:anzeige_1214' is distinct from to_jsonb('an'::text);
-- hotfix:automatik_alle_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:automatik_alle_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:automatik_alle_1216' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_1216' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_c5_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_c5_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_c5_1217' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_einsatz_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_einsatz_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_einsatz_1215' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_lage_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_lage_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_lage_1215' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_regler_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_regler_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_regler_1215' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_ressourcen_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_ressourcen_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_ressourcen_1215' is distinct from to_jsonb('an'::text);
-- hotfix:chiffres_zwilling_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_zwilling_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_zwilling_1215' is distinct from to_jsonb('an'::text);
-- hotfix:du_std_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:du_std_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:du_std_1216' is distinct from to_jsonb('an'::text);
-- hotfix:eine_quelle_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:eine_quelle_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:eine_quelle_1216' is distinct from to_jsonb('an'::text);
-- hotfix:einsatz_ruhig_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:einsatz_ruhig_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:einsatz_ruhig_1215' is distinct from to_jsonb('an'::text);
-- hotfix:entlasten_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:entlasten_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:entlasten_1215' is distinct from to_jsonb('an'::text);
-- hotfix:fenster_soll_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:fenster_soll_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:fenster_soll_1216' is distinct from to_jsonb('an'::text);
-- hotfix:frist_eine_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:frist_eine_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:frist_eine_1216' is distinct from to_jsonb('an'::text);
-- hotfix:gewohnheit_ruhig_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:gewohnheit_ruhig_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:gewohnheit_ruhig_1215' is distinct from to_jsonb('an'::text);
-- hotfix:glossar_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:glossar_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:glossar_1216' is distinct from to_jsonb('an'::text);
-- hotfix:guten_tag_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:guten_tag_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:guten_tag_1215' is distinct from to_jsonb('an'::text);
-- hotfix:hebel_beleg_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:hebel_beleg_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:hebel_beleg_1215' is distinct from to_jsonb('an'::text);
-- hotfix:heute_fenster_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:heute_fenster_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:heute_fenster_1216' is distinct from to_jsonb('an'::text);
-- hotfix:kette_kopf_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:kette_kopf_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:kette_kopf_1215' is distinct from to_jsonb('an'::text);
-- hotfix:lager_zuordnen_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:lager_zuordnen_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:lager_zuordnen_1215' is distinct from to_jsonb('an'::text);
-- hotfix:leitstand_schnell_1214 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:leitstand_schnell_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:leitstand_schnell_1214' is distinct from to_jsonb('an'::text);
-- hotfix:lesbar_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:lesbar_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:lesbar_1215' is distinct from to_jsonb('an'::text);
-- hotfix:lv_huelle_gemessen_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:lv_huelle_gemessen_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:lv_huelle_gemessen_1215' is distinct from to_jsonb('an'::text);
-- hotfix:ma_mindestens_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:ma_mindestens_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:ma_mindestens_1216' is distinct from to_jsonb('an'::text);
-- hotfix:machbarkeit_paar_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:machbarkeit_paar_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:machbarkeit_paar_1215' is distinct from to_jsonb('an'::text);
-- hotfix:meine_schritte_v2_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:meine_schritte_v2_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:meine_schritte_v2_1215' is distinct from to_jsonb('an'::text);
-- hotfix:neue_baustelle_paar_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:neue_baustelle_paar_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:neue_baustelle_paar_1215' is distinct from to_jsonb('an'::text);
-- hotfix:periode_jeton_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:periode_jeton_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:periode_jeton_1215' is distinct from to_jsonb('an'::text);
-- hotfix:prognose_klar_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:prognose_klar_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:prognose_klar_1216' is distinct from to_jsonb('an'::text);
-- hotfix:pruefen_statt_verlust_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:pruefen_statt_verlust_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:pruefen_statt_verlust_1215' is distinct from to_jsonb('an'::text);
-- hotfix:regler_messung_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:regler_messung_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:regler_messung_1215' is distinct from to_jsonb('an'::text);
-- hotfix:rest_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:rest_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:rest_1215' is distinct from to_jsonb('an'::text);
-- hotfix:ruhe_wochengrenze_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:ruhe_wochengrenze_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:ruhe_wochengrenze_1215' is distinct from to_jsonb('an'::text);
-- hotfix:rund_um_die_uhr_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:rund_um_die_uhr_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:rund_um_die_uhr_1215' is distinct from to_jsonb('an'::text);
-- hotfix:signal_trous_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:signal_trous_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:signal_trous_1217' is distinct from to_jsonb('an'::text);
-- hotfix:stunden_einmal_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:stunden_einmal_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:stunden_einmal_1215' is distinct from to_jsonb('an'::text);
-- hotfix:tank_ma_premium_1214 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:tank_ma_premium_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:tank_ma_premium_1214' is distinct from to_jsonb('an'::text);
-- hotfix:telefon_premium_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:telefon_premium_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:telefon_premium_1215' is distinct from to_jsonb('an'::text);
-- hotfix:texte_1214 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:texte_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:texte_1214' is distinct from to_jsonb('an'::text);
-- hotfix:wahre_worte_1216 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:wahre_worte_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:wahre_worte_1216' is distinct from to_jsonb('an'::text);
-- hotfix:wirkung_datum_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:wirkung_datum_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:wirkung_datum_1215' is distinct from to_jsonb('an'::text);
-- hotfix:wochenplan_karten_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:wochenplan_karten_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:wochenplan_karten_1215' is distinct from to_jsonb('an'::text);
-- hotfix:zahlen_1215 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:zahlen_1215', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:zahlen_1215' is distinct from to_jsonb('an'::text);
-- ln:audit_fix_1208 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('ln:audit_fix_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:audit_fix_1208' is distinct from to_jsonb('an'::text);
-- netz:audit_fix_1208 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('netz:audit_fix_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:audit_fix_1208' is distinct from to_jsonb('an'::text);
-- verwaltung:konto_fix_1208 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('verwaltung:konto_fix_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:konto_fix_1208' is distinct from to_jsonb('an'::text);
commit;
