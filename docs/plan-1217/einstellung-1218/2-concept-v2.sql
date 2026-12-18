-- EINSTELLUNG 1218 — CONCEPT/V2, code en prod, sans précondition
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 731 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- abwesenheit:aenderung_nach_genehmigung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:aenderung_nach_genehmigung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:aenderung_nach_genehmigung' is distinct from to_jsonb('an'::text);
-- abwesenheit:au_fehlt_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:au_fehlt_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:au_fehlt_server_1130' is distinct from to_jsonb('an'::text);
-- abwesenheit:auswirkungen_urlaub · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:auswirkungen_urlaub', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:auswirkungen_urlaub' is distinct from to_jsonb('an'::text);
-- abwesenheit:kollision_zukunft_abgelehnt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:kollision_zukunft_abgelehnt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:kollision_zukunft_abgelehnt' is distinct from to_jsonb('an'::text);
-- abwesenheit:krank_df_zuruecknehmen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:krank_df_zuruecknehmen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:krank_df_zuruecknehmen' is distinct from to_jsonb('an'::text);
-- abwesenheit:selbstrueckzug · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:selbstrueckzug', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:selbstrueckzug' is distinct from to_jsonb('an'::text);
-- abwesenheit:waechter_nicht_beim_lesen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('abwesenheit:waechter_nicht_beim_lesen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'abwesenheit:waechter_nicht_beim_lesen_1121' is distinct from to_jsonb('an'::text);
-- anforderungen.antwort_vor_ort · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anforderungen.antwort_vor_ort', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anforderungen.antwort_vor_ort' is distinct from to_jsonb('an'::text);
-- anforderungen.austritt_filter · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anforderungen.austritt_filter', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anforderungen.austritt_filter' is distinct from to_jsonb('an'::text);
-- anschlaege:anforderung_aus_aushang_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anschlaege:anforderung_aus_aushang_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anschlaege:anforderung_aus_aushang_1130' is distinct from to_jsonb('an'::text);
-- anschlaege:anforderung_schliessen_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anschlaege:anforderung_schliessen_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anschlaege:anforderung_schliessen_1130' is distinct from to_jsonb('an'::text);
-- anschlaege:erstellt_spur_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anschlaege:erstellt_spur_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anschlaege:erstellt_spur_1123' is distinct from to_jsonb('an'::text);
-- anschlaege:nur_besetzte_rollen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('anschlaege:nur_besetzte_rollen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'anschlaege:nur_besetzte_rollen' is distinct from to_jsonb('an'::text);
-- antraege.form_check · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege.form_check', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'antraege.form_check' is distinct from to_jsonb('ein'::text);
-- antraege.sonstige_tabelle_garde · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege.sonstige_tabelle_garde', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'antraege.sonstige_tabelle_garde' is distinct from to_jsonb('ein'::text);
-- antraege.tausch_nur_entscheider · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege.tausch_nur_entscheider', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'antraege.tausch_nur_entscheider' is distinct from to_jsonb('ein'::text);
-- antraege:gespraech_teamleiter · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:gespraech_teamleiter', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:gespraech_teamleiter' is distinct from to_jsonb('an'::text);
-- antraege:gespraech_termin_2_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:gespraech_termin_2_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:gespraech_termin_2_1201' is distinct from to_jsonb('an'::text);
-- antraege:gespraech_termin_3_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:gespraech_termin_3_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:gespraech_termin_3_1201' is distinct from to_jsonb('an'::text);
-- antraege:gespraech_termin_ma_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:gespraech_termin_ma_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:gespraech_termin_ma_1130' is distinct from to_jsonb('an'::text);
-- antraege:ma_antrag_maid_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:ma_antrag_maid_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:ma_antrag_maid_1122' is distinct from to_jsonb('an'::text);
-- antraege:motiv_nur_entscheider · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('antraege:motiv_nur_entscheider', to_jsonb('an'::text)) where key = 'read_from' and value -> 'antraege:motiv_nur_entscheider' is distinct from to_jsonb('an'::text);
-- arbeitsunfall:bearbeitung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('arbeitsunfall:bearbeitung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'arbeitsunfall:bearbeitung_1130' is distinct from to_jsonb('an'::text);
-- arbeitsunfall:foto_nur_verbandbuch · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('arbeitsunfall:foto_nur_verbandbuch', to_jsonb('an'::text)) where key = 'read_from' and value -> 'arbeitsunfall:foto_nur_verbandbuch' is distinct from to_jsonb('an'::text);
-- arbeitsunfall:nk_auto_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('arbeitsunfall:nk_auto_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'arbeitsunfall:nk_auto_1130' is distinct from to_jsonb('an'::text);
-- arbeitsunfall:unfall_ohne_fileindex · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('arbeitsunfall:unfall_ohne_fileindex', to_jsonb('an'::text)) where key = 'read_from' and value -> 'arbeitsunfall:unfall_ohne_fileindex' is distinct from to_jsonb('an'::text);
-- assistent:handbuch_deutsch_titel_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('assistent:handbuch_deutsch_titel_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'assistent:handbuch_deutsch_titel_1121' is distinct from to_jsonb('an'::text);
-- assistent:verfuegbarkeit_antwort_glocke_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('assistent:verfuegbarkeit_antwort_glocke_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'assistent:verfuegbarkeit_antwort_glocke_1130' is distinct from to_jsonb('an'::text);
-- assistent:verfuegbarkeit_fenster_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('assistent:verfuegbarkeit_fenster_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'assistent:verfuegbarkeit_fenster_1130' is distinct from to_jsonb('an'::text);
-- audit:kennzahlen_schirm · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('audit:kennzahlen_schirm', to_jsonb('an'::text)) where key = 'read_from' and value -> 'audit:kennzahlen_schirm' is distinct from to_jsonb('an'::text);
-- audit:mappe_pdf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('audit:mappe_pdf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'audit:mappe_pdf' is distinct from to_jsonb('an'::text);
-- audit:nk_abschluss_ma · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('audit:nk_abschluss_ma', to_jsonb('an'::text)) where key = 'read_from' and value -> 'audit:nk_abschluss_ma' is distinct from to_jsonb('an'::text);
-- audit:parcours_gefuehrt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('audit:parcours_gefuehrt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'audit:parcours_gefuehrt' is distinct from to_jsonb('an'::text);
-- autopilot:geld_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('autopilot:geld_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'autopilot:geld_1214' is distinct from to_jsonb('an'::text);
-- autopilot:komm_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('autopilot:komm_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'autopilot:komm_1214' is distinct from to_jsonb('an'::text);
-- autopilot:terrain_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('autopilot:terrain_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'autopilot:terrain_1214' is distinct from to_jsonb('an'::text);
-- autopilot:verw_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('autopilot:verw_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'autopilot:verw_1214' is distinct from to_jsonb('an'::text);
-- bautagebuch:abgelehnt_entwurf_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bautagebuch:abgelehnt_entwurf_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bautagebuch:abgelehnt_entwurf_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung.stellvertretend_nur_app · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung.stellvertretend_nur_app', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'bestaetigung.stellvertretend_nur_app' is distinct from to_jsonb('ein'::text);
-- bestaetigung:abgelehnt_ohne_ersatz_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:abgelehnt_ohne_ersatz_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:abgelehnt_ohne_ersatz_1130' is distinct from to_jsonb('an'::text);
-- bestaetigung:erinnerung_ep_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:erinnerung_ep_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:erinnerung_ep_server' is distinct from to_jsonb('an'::text);
-- bestaetigung:erinnerung_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:erinnerung_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:erinnerung_server' is distinct from to_jsonb('an'::text);
-- bestaetigung:gehalten_chatzeile_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:gehalten_chatzeile_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:gehalten_chatzeile_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:gehalten_glocke_erledigt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:gehalten_glocke_erledigt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:gehalten_glocke_erledigt_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:gehalten_verlauf_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:gehalten_verlauf_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:gehalten_verlauf_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:gehalten_woche_glocke_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:gehalten_woche_glocke_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:gehalten_woche_glocke_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:kollision_gehalten_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:kollision_gehalten_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:kollision_gehalten_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:plan_tor_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:plan_tor_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:plan_tor_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:planungsfaelle_alle_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:planungsfaelle_alle_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:planungsfaelle_alle_1130' is distinct from to_jsonb('an'::text);
-- bestaetigung:planungsfall_erinnerung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:planungsfall_erinnerung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:planungsfall_erinnerung_1130' is distinct from to_jsonb('an'::text);
-- bestaetigung:schicht_ohne_ende_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:schicht_ohne_ende_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:schicht_ohne_ende_1201' is distinct from to_jsonb('an'::text);
-- bestaetigung:zellname_fiche_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:zellname_fiche_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:zellname_fiche_1121' is distinct from to_jsonb('an'::text);
-- bestaetigung:zuruecknehmen_refus_bleibt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:zuruecknehmen_refus_bleibt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:zuruecknehmen_refus_bleibt_1121' is distinct from to_jsonb('an'::text);
-- buero:alter_monat_sperre · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('buero:alter_monat_sperre', to_jsonb('an'::text)) where key = 'read_from' and value -> 'buero:alter_monat_sperre' is distinct from to_jsonb('an'::text);
-- buero:datev_vermerk_monat · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('buero:datev_vermerk_monat', to_jsonb('an'::text)) where key = 'read_from' and value -> 'buero:datev_vermerk_monat' is distinct from to_jsonb('an'::text);
-- buero:monat_uebernehmen_sammel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('buero:monat_uebernehmen_sammel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'buero:monat_uebernehmen_sammel' is distinct from to_jsonb('an'::text);
-- business:bg_unfallanzeige_frist_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('business:bg_unfallanzeige_frist_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'business:bg_unfallanzeige_frist_1213' is distinct from to_jsonb('an'::text);
-- business:fz_panne_werkstatt_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('business:fz_panne_werkstatt_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'business:fz_panne_werkstatt_1213' is distinct from to_jsonb('an'::text);
-- business:fz_tuev_sortie_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('business:fz_tuev_sortie_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'business:fz_tuev_sortie_1213' is distinct from to_jsonb('an'::text);
-- business:ln_kw_fehlt_alle_modi_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('business:ln_kw_fehlt_alle_modi_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'business:ln_kw_fehlt_alle_modi_1213' is distinct from to_jsonb('an'::text);
-- business:nachweis_abgelaufen_sperre_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('business:nachweis_abgelaufen_sperre_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'business:nachweis_abgelaufen_sperre_1213' is distinct from to_jsonb('an'::text);
-- c15:e23 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('c15:e23', to_jsonb('an'::text)) where key = 'read_from' and value -> 'c15:e23' is distinct from to_jsonb('an'::text);
-- chantier:foto_eigen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chantier:foto_eigen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chantier:foto_eigen' is distinct from to_jsonb('an'::text);
-- chantier:ln_anfrage_empfaenger · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chantier:ln_anfrage_empfaenger', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chantier:ln_anfrage_empfaenger' is distinct from to_jsonb('an'::text);
-- chantier:ln_gf_pruefen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chantier:ln_gf_pruefen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chantier:ln_gf_pruefen' is distinct from to_jsonb('an'::text);
-- chantier:spiegel_fest · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chantier:spiegel_fest', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chantier:spiegel_fest' is distinct from to_jsonb('an'::text);
-- chantier:spiegel_lesen_wie_kv · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chantier:spiegel_lesen_wie_kv', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chantier:spiegel_lesen_wie_kv' is distinct from to_jsonb('an'::text);
-- chat:abteilung_gesten_eigene · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chat:abteilung_gesten_eigene', to_jsonb('an'::text)) where key = 'read_from' and value -> 'chat:abteilung_gesten_eigene' is distinct from to_jsonb('an'::text);
-- chat:nach_abschluss · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('chat:nach_abschluss', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'chat:nach_abschluss' is distinct from to_jsonb('ein'::text);
-- cockpit:metier · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('cockpit:metier', to_jsonb('an'::text)) where key = 'read_from' and value -> 'cockpit:metier' is distinct from to_jsonb('an'::text);
-- concept:ablaeufe_v2_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:ablaeufe_v2_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:ablaeufe_v2_1216' is distinct from to_jsonb('an'::text);
-- concept:dispo_nach_stunden_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:dispo_nach_stunden_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:dispo_nach_stunden_1214' is distinct from to_jsonb('an'::text);
-- concept:faden_premium_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:faden_premium_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:faden_premium_1214' is distinct from to_jsonb('an'::text);
-- concept:impakt_vor_speichern_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:impakt_vor_speichern_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:impakt_vor_speichern_1214' is distinct from to_jsonb('an'::text);
-- concept:jumeau_ablaeufe_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:jumeau_ablaeufe_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:jumeau_ablaeufe_1216' is distinct from to_jsonb('an'::text);
-- concept:kette_im_leitstand_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:kette_im_leitstand_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:kette_im_leitstand_1214' is distinct from to_jsonb('an'::text);
-- concept:leitstand_kette_reste_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:leitstand_kette_reste_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:leitstand_kette_reste_1214' is distinct from to_jsonb('an'::text);
-- concept:lv_waechter_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:lv_waechter_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:lv_waechter_1214' is distinct from to_jsonb('an'::text);
-- concept:plan_unterkunft_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:plan_unterkunft_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:plan_unterkunft_1214' is distinct from to_jsonb('an'::text);
-- concept:signale_v2_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:signale_v2_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:signale_v2_1216' is distinct from to_jsonb('an'::text);
-- concept:vernetzung_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:vernetzung_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:vernetzung_1217' is distinct from to_jsonb('an'::text);
-- concept:ziel_hebel_klick_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('concept:ziel_hebel_klick_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:ziel_hebel_klick_1214' is distinct from to_jsonb('an'::text);
-- d8:arbzg_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:arbzg_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:arbzg_zeilen' is distinct from to_jsonb('an'::text);
-- d8:buero_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:buero_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:buero_zeilen' is distinct from to_jsonb('an'::text);
-- d8:ohne_zuweisungen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:ohne_zuweisungen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:ohne_zuweisungen' is distinct from to_jsonb('an'::text);
-- d8:zuweisungen_zu · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:zuweisungen_zu', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:zuweisungen_zu' is distinct from to_jsonb('an'::text);
-- datei:eigene_mit_rolle · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datei:eigene_mit_rolle', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datei:eigene_mit_rolle' is distinct from to_jsonb('an'::text);
-- datei:groesse_4mb · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datei:groesse_4mb', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datei:groesse_4mb' is distinct from to_jsonb('an'::text);
-- datencenter:fakt_ohne_ids · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datencenter:fakt_ohne_ids', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datencenter:fakt_ohne_ids' is distinct from to_jsonb('an'::text);
-- datencenter:plan_erledigt_bleibt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datencenter:plan_erledigt_bleibt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datencenter:plan_erledigt_bleibt' is distinct from to_jsonb('an'::text);
-- datencenter:zeiger_zeile_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datencenter:zeiger_zeile_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datencenter:zeiger_zeile_1123' is distinct from to_jsonb('an'::text);
-- datum:klartext_gespeicherte_texte_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('datum:klartext_gespeicherte_texte_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'datum:klartext_gespeicherte_texte_1121' is distinct from to_jsonb('an'::text);
-- diag:fehler_zaehler · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('diag:fehler_zaehler', to_jsonb('an'::text)) where key = 'read_from' and value -> 'diag:fehler_zaehler' is distinct from to_jsonb('an'::text);
-- diagnose:fehlerlog_maske · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('diagnose:fehlerlog_maske', to_jsonb('an'::text)) where key = 'read_from' and value -> 'diagnose:fehlerlog_maske' is distinct from to_jsonb('an'::text);
-- dispo:nachricht_grenze · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dispo:nachricht_grenze', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dispo:nachricht_grenze' is distinct from to_jsonb('an'::text);
-- doku:bautagebuch · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('doku:bautagebuch', to_jsonb('an'::text)) where key = 'read_from' and value -> 'doku:bautagebuch' is distinct from to_jsonb('an'::text);
-- dokument:akte_mit_checkliste · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokument:akte_mit_checkliste', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokument:akte_mit_checkliste' is distinct from to_jsonb('an'::text);
-- dokument:freigabe_je_fassung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokument:freigabe_je_fassung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokument:freigabe_je_fassung' is distinct from to_jsonb('an'::text);
-- dokument:nachfuehren_auf_kommando · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokument:nachfuehren_auf_kommando', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokument:nachfuehren_auf_kommando' is distinct from to_jsonb('an'::text);
-- dokument:unterschrift_nach_freigabe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokument:unterschrift_nach_freigabe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokument:unterschrift_nach_freigabe' is distinct from to_jsonb('an'::text);
-- dokumente:archiv_nachholen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:archiv_nachholen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:archiv_nachholen' is distinct from to_jsonb('an'::text);
-- dokumente:archiv_ohne_warten · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:archiv_ohne_warten', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:archiv_ohne_warten' is distinct from to_jsonb('an'::text);
-- dokumente:blob · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:blob', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:blob' is distinct from to_jsonb('an'::text);
-- dokumente:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:fristen_server' is distinct from to_jsonb('an'::text);
-- dokumente:ma_direkt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:ma_direkt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:ma_direkt' is distinct from to_jsonb('an'::text);
-- durchfuehrung.abschluss_pruefung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.abschluss_pruefung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.abschluss_pruefung' is distinct from to_jsonb('an'::text);
-- durchfuehrung.befehl_ueberschreibungen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.befehl_ueberschreibungen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.befehl_ueberschreibungen' is distinct from to_jsonb('an'::text);
-- durchfuehrung.haken_mit_grund · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.haken_mit_grund', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.haken_mit_grund' is distinct from to_jsonb('an'::text);
-- durchfuehrung.kontrolle_cadenas · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.kontrolle_cadenas', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.kontrolle_cadenas' is distinct from to_jsonb('an'::text);
-- durchfuehrung.masse_gesehen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.masse_gesehen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.masse_gesehen' is distinct from to_jsonb('an'::text);
-- durchfuehrung.wiederoeffnen_mit_grund · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung.wiederoeffnen_mit_grund', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung.wiederoeffnen_mit_grund' is distinct from to_jsonb('an'::text);
-- durchfuehrung:krank_zurueck_melden · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung:krank_zurueck_melden', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung:krank_zurueck_melden' is distinct from to_jsonb('an'::text);
-- durchfuehrung:plan_tor_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('durchfuehrung:plan_tor_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'durchfuehrung:plan_tor_1121' is distinct from to_jsonb('an'::text);
-- eigen_eintrag.chats_autor · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('eigen_eintrag.chats_autor', to_jsonb('an'::text)) where key = 'read_from' and value -> 'eigen_eintrag.chats_autor' is distinct from to_jsonb('an'::text);
-- einsatzsteuerung:avis_eine_pro_woche_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('einsatzsteuerung:avis_eine_pro_woche_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'einsatzsteuerung:avis_eine_pro_woche_1204' is distinct from to_jsonb('an'::text);
-- einsatzsteuerung:avis_nur_offen_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('einsatzsteuerung:avis_nur_offen_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'einsatzsteuerung:avis_nur_offen_1128' is distinct from to_jsonb('an'::text);
-- einsatzsteuerung:entfernt_wieder_senden_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('einsatzsteuerung:entfernt_wieder_senden_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'einsatzsteuerung:entfernt_wieder_senden_1121' is distinct from to_jsonb('an'::text);
-- entscheidungen:nur_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('entscheidungen:nur_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'entscheidungen:nur_recht' is distinct from to_jsonb('an'::text);
-- entscheidungen:quelle_label · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('entscheidungen:quelle_label', to_jsonb('an'::text)) where key = 'read_from' and value -> 'entscheidungen:quelle_label' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:adresse_gilt_ab · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:adresse_gilt_ab', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:adresse_gilt_ab' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:fahrer_nicht_selbst_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:fahrer_nicht_selbst_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:fahrer_nicht_selbst_1123' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:geklaert_id_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:geklaert_id_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:geklaert_id_1123' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:handfahrten_glocken_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:handfahrten_glocken_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:handfahrten_glocken_1121' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:handfahrten_ma · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:handfahrten_ma', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:handfahrten_ma' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:handfahrten_ma_profil · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:handfahrten_ma_profil', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:handfahrten_ma_profil' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:keine_schreibung_ohne_lesung_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:keine_schreibung_ohne_lesung_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:keine_schreibung_ohne_lesung_1122' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:plaetze_deckel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:plaetze_deckel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:plaetze_deckel' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:retraits_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:retraits_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:retraits_1121' is distinct from to_jsonb('an'::text);
-- fahrgemeinschaft:vorschlag_glocke_weg_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fahrgemeinschaft:vorschlag_glocke_weg_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fahrgemeinschaft:vorschlag_glocke_weg_1121' is distinct from to_jsonb('an'::text);
-- fehler:klartext_breit · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fehler:klartext_breit', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fehler:klartext_breit' is distinct from to_jsonb('an'::text);
-- fehler:leere_liste_erneut_laden · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fehler:leere_liste_erneut_laden', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fehler:leere_liste_erneut_laden' is distinct from to_jsonb('an'::text);
-- flotte:fuelwk_treffpunkt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('flotte:fuelwk_treffpunkt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'flotte:fuelwk_treffpunkt' is distinct from to_jsonb('an'::text);
-- fuhrpark:abzug_glocke_zurueck_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:abzug_glocke_zurueck_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:abzug_glocke_zurueck_1121' is distinct from to_jsonb('an'::text);
-- fuhrpark:akte_journal_1124 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:akte_journal_1124', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:akte_journal_1124' is distinct from to_jsonb('an'::text);
-- fuhrpark:akte_unterkunft_1124 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:akte_unterkunft_1124', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:akte_unterkunft_1124' is distinct from to_jsonb('an'::text);
-- fuhrpark:akte_wochenplan_1124 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:akte_wochenplan_1124', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:akte_wochenplan_1124' is distinct from to_jsonb('an'::text);
-- fuhrpark:aktueller_ma_schreiben · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:aktueller_ma_schreiben', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:aktueller_ma_schreiben' is distinct from to_jsonb('an'::text);
-- fuhrpark:an_leitung_erinnerung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:an_leitung_erinnerung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:an_leitung_erinnerung_1130' is distinct from to_jsonb('an'::text);
-- fuhrpark:anfrage_glocke_weg_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:anfrage_glocke_weg_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:anfrage_glocke_weg_1121' is distinct from to_jsonb('an'::text);
-- fuhrpark:bedarf_glocke · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:bedarf_glocke', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:bedarf_glocke' is distinct from to_jsonb('an'::text);
-- fuhrpark:bedarf_glocke_nur_voll · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:bedarf_glocke_nur_voll', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:bedarf_glocke_nur_voll' is distinct from to_jsonb('an'::text);
-- fuhrpark:bussgeld_abzug · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:bussgeld_abzug', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:bussgeld_abzug' is distinct from to_jsonb('an'::text);
-- fuhrpark:emoji_lot4_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:emoji_lot4_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:emoji_lot4_1205' is distinct from to_jsonb('an'::text);
-- fuhrpark:ereignis_idempotent · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:ereignis_idempotent', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:ereignis_idempotent' is distinct from to_jsonb('an'::text);
-- fuhrpark:fahrzeug_akte · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fahrzeug_akte', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fahrzeug_akte' is distinct from to_jsonb('an'::text);
-- fuhrpark:fahrzeug_notiz_eng · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fahrzeug_notiz_eng', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fahrzeug_notiz_eng' is distinct from to_jsonb('an'::text);
-- fuhrpark:fs_sperre_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fs_sperre_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fs_sperre_server_1130' is distinct from to_jsonb('an'::text);
-- fuhrpark:fuehrerschein_60_server_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_60_server_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fuehrerschein_60_server_1204' is distinct from to_jsonb('an'::text);
-- fuhrpark:fuehrerschein_d2_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_d2_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fuehrerschein_d2_1204' is distinct from to_jsonb('an'::text);
-- fuhrpark:fuehrerschein_nur_lesen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_nur_lesen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fuehrerschein_nur_lesen' is distinct from to_jsonb('an'::text);
-- fuhrpark:fuehrerschein_tl_el · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_tl_el', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fuehrerschein_tl_el' is distinct from to_jsonb('an'::text);
-- fuhrpark:fz04_tuev_grenzen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:fz04_tuev_grenzen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:fz04_tuev_grenzen' is distinct from to_jsonb('an'::text);
-- fuhrpark:gf11_reparatur_freigabe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:gf11_reparatur_freigabe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:gf11_reparatur_freigabe' is distinct from to_jsonb('an'::text);
-- fuhrpark:glocke_gegenteil_zurueck_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:glocke_gegenteil_zurueck_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:glocke_gegenteil_zurueck_1121' is distinct from to_jsonb('an'::text);
-- fuhrpark:glocke_lot2_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:glocke_lot2_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:glocke_lot2_1205' is distinct from to_jsonb('an'::text);
-- fuhrpark:glocke_lot3_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:glocke_lot3_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:glocke_lot3_1205' is distinct from to_jsonb('an'::text);
-- fuhrpark:glocke_ohne_uebergabe_1124 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:glocke_ohne_uebergabe_1124', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:glocke_ohne_uebergabe_1124' is distinct from to_jsonb('an'::text);
-- fuhrpark:protokoll_datum · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:protokoll_datum', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:protokoll_datum' is distinct from to_jsonb('an'::text);
-- fuhrpark:protokoll_josan_formular · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:protokoll_josan_formular', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:protokoll_josan_formular' is distinct from to_jsonb('an'::text);
-- fuhrpark:schaden_handfahrt_zaehlt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:schaden_handfahrt_zaehlt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:schaden_handfahrt_zaehlt_1121' is distinct from to_jsonb('an'::text);
-- fuhrpark:schaden_jedes_fahrzeug · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:schaden_jedes_fahrzeug', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:schaden_jedes_fahrzeug' is distinct from to_jsonb('an'::text);
-- fuhrpark:schaden_monat_zu_warnung_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:schaden_monat_zu_warnung_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:schaden_monat_zu_warnung_1121' is distinct from to_jsonb('an'::text);
-- fuhrpark:schaden_nur_eigenes_fahrzeug · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:schaden_nur_eigenes_fahrzeug', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:schaden_nur_eigenes_fahrzeug' is distinct from to_jsonb('an'::text);
-- fuhrpark:team_sicht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:team_sicht', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'fuhrpark:team_sicht' is distinct from to_jsonb('ein'::text);
-- fuhrpark:tuev_60_server_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:tuev_60_server_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:tuev_60_server_1204' is distinct from to_jsonb('an'::text);
-- fuhrpark:tuev_periode_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:tuev_periode_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:tuev_periode_server_1130' is distinct from to_jsonb('an'::text);
-- fuhrpark:tuev_sperre_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:tuev_sperre_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:tuev_sperre_server_1130' is distinct from to_jsonb('an'::text);
-- fuhrpark:unfall_verletzt_hinweis_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:unfall_verletzt_hinweis_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:unfall_verletzt_hinweis_1130' is distinct from to_jsonb('an'::text);
-- fuhrpark:versicherung_frist_glocke_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('fuhrpark:versicherung_frist_glocke_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fuhrpark:versicherung_frist_glocke_1130' is distinct from to_jsonb('an'::text);
-- funktion.code_normalisieren · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('funktion.code_normalisieren', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'funktion.code_normalisieren' is distinct from to_jsonb('ein'::text);
-- funktion.sipo_425 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('funktion.sipo_425', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'funktion.sipo_425' is distinct from to_jsonb('ein'::text);
-- funktion:sas_infrago_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('funktion:sas_infrago_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'funktion:sas_infrago_1213' is distinct from to_jsonb('an'::text);
-- geraet:berechtigungen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('geraet:berechtigungen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'geraet:berechtigungen' is distinct from to_jsonb('an'::text);
-- gf:abteilung_steuerung_unten_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('gf:abteilung_steuerung_unten_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'gf:abteilung_steuerung_unten_1122' is distinct from to_jsonb('an'::text);
-- gf:cockpit_periode · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('gf:cockpit_periode', to_jsonb('an'::text)) where key = 'read_from' and value -> 'gf:cockpit_periode' is distinct from to_jsonb('an'::text);
-- gf:kachel_nicht_gemessen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('gf:kachel_nicht_gemessen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'gf:kachel_nicht_gemessen' is distinct from to_jsonb('an'::text);
-- glocke:absage_zurueckziehen_1124 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:absage_zurueckziehen_1124', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:absage_zurueckziehen_1124' is distinct from to_jsonb('an'::text);
-- glocke:eigene_zeile_ersetzbar_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:eigene_zeile_ersetzbar_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:eigene_zeile_ersetzbar_1121' is distinct from to_jsonb('an'::text);
-- glocke:erinnerung_homonym_refus · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:erinnerung_homonym_refus', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:erinnerung_homonym_refus' is distinct from to_jsonb('an'::text);
-- glocke:erledigt_raeumt_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:erledigt_raeumt_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:erledigt_raeumt_1123' is distinct from to_jsonb('an'::text);
-- glocke:keine_auferstehung_1064 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:keine_auferstehung_1064', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:keine_auferstehung_1064' is distinct from to_jsonb('an'::text);
-- glocke:meneurs_keine_auferstehung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:meneurs_keine_auferstehung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:meneurs_keine_auferstehung_1130' is distinct from to_jsonb('an'::text);
-- glocke:noetig_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:noetig_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:noetig_1208' is distinct from to_jsonb('an'::text);
-- glocke:panel_v2 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:panel_v2', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:panel_v2' is distinct from to_jsonb('an'::text);
-- glocke:push_noetig_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:push_noetig_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:push_noetig_1208' is distinct from to_jsonb('an'::text);
-- glocke:retrait_attend_envoi_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:retrait_attend_envoi_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:retrait_attend_envoi_1121' is distinct from to_jsonb('an'::text);
-- glocke:stichtag_accuse_knopf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:stichtag_accuse_knopf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:stichtag_accuse_knopf' is distinct from to_jsonb('an'::text);
-- glocke:team_alle · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:team_alle', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:team_alle' is distinct from to_jsonb('an'::text);
-- glocke:team_gruppe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:team_gruppe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:team_gruppe' is distinct from to_jsonb('an'::text);
-- glocke:uebernehmen_keine_auferstehung_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:uebernehmen_keine_auferstehung_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:uebernehmen_keine_auferstehung_1201' is distinct from to_jsonb('an'::text);
-- glocke:union_nur_offen_1210 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('glocke:union_nur_offen_1210', to_jsonb('an'::text)) where key = 'read_from' and value -> 'glocke:union_nur_offen_1210' is distinct from to_jsonb('an'::text);
-- heute:fg_abgefahren_weg · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('heute:fg_abgefahren_weg', to_jsonb('an'::text)) where key = 'read_from' and value -> 'heute:fg_abgefahren_weg' is distinct from to_jsonb('an'::text);
-- josan.deutsch_zuerst · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan.deutsch_zuerst', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'josan.deutsch_zuerst' is distinct from to_jsonb('ein'::text);
-- josan.gedaechtnis · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan.gedaechtnis', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'josan.gedaechtnis' is distinct from to_jsonb('ein'::text);
-- josan.lernen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan.lernen', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'josan.lernen' is distinct from to_jsonb('ein'::text);
-- josan.ma_heute · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan.ma_heute', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'josan.ma_heute' is distinct from to_jsonb('ein'::text);
-- josan:antwort_breit_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:antwort_breit_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:antwort_breit_1213' is distinct from to_jsonb('an'::text);
-- josan:antwort_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:antwort_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:antwort_premium_1213' is distinct from to_jsonb('an'::text);
-- josan:assistent_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:assistent_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:assistent_premium_1213' is distinct from to_jsonb('an'::text);
-- josan:eine_skala_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:eine_skala_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:eine_skala_1213' is distinct from to_jsonb('an'::text);
-- josan:frage_lesbar_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:frage_lesbar_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:frage_lesbar_1121' is distinct from to_jsonb('an'::text);
-- josan:katalog_ziel_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:katalog_ziel_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:katalog_ziel_1214' is distinct from to_jsonb('an'::text);
-- josan:nachricht_vorab_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:nachricht_vorab_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:nachricht_vorab_1121' is distinct from to_jsonb('an'::text);
-- josan:ort_teilname_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:ort_teilname_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:ort_teilname_1121' is distinct from to_jsonb('an'::text);
-- josan:plan_updater_warten_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:plan_updater_warten_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:plan_updater_warten_1122' is distinct from to_jsonb('an'::text);
-- josan:plan_vorab_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:plan_vorab_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:plan_vorab_1121' is distinct from to_jsonb('an'::text);
-- josan:voll_handeln_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:voll_handeln_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:voll_handeln_1213' is distinct from to_jsonb('an'::text);
-- josan:wissen_kette_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:wissen_kette_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:wissen_kette_1213' is distinct from to_jsonb('an'::text);
-- josan:wissen_voll_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:wissen_voll_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:wissen_voll_1213' is distinct from to_jsonb('an'::text);
-- josan:wochentag_frage_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:wochentag_frage_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:wochentag_frage_1121' is distinct from to_jsonb('an'::text);
-- josan:zeit_wort_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:zeit_wort_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:zeit_wort_1121' is distinct from to_jsonb('an'::text);
-- josan:ziel_antrag_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('josan:ziel_antrag_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'josan:ziel_antrag_1121' is distinct from to_jsonb('an'::text);
-- kasten:sonstiges_auch_mit_typ · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kasten:sonstiges_auch_mit_typ', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kasten:sonstiges_auch_mit_typ' is distinct from to_jsonb('an'::text);
-- ketten.ja_an_ersatz · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ketten.ja_an_ersatz', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ketten.ja_an_ersatz' is distinct from to_jsonb('an'::text);
-- ketten.vorbereitet_nicht_laeuft · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ketten.vorbereitet_nicht_laeuft', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ketten.vorbereitet_nicht_laeuft' is distinct from to_jsonb('an'::text);
-- ketten:bestaetigung_nach_senden_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ketten:bestaetigung_nach_senden_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ketten:bestaetigung_nach_senden_1130' is distinct from to_jsonb('an'::text);
-- ketten:ersatz_abgelehnt_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ketten:ersatz_abgelehnt_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ketten:ersatz_abgelehnt_1130' is distinct from to_jsonb('an'::text);
-- komm:abwesenheit_maske · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('komm:abwesenheit_maske', to_jsonb('an'::text)) where key = 'read_from' and value -> 'komm:abwesenheit_maske' is distinct from to_jsonb('an'::text);
-- komm:alle_sehen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('komm:alle_sehen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'komm:alle_sehen' is distinct from to_jsonb('an'::text);
-- komm:antraege_ansicht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('komm:antraege_ansicht', to_jsonb('eigene'::text)) where key = 'read_from' and value -> 'komm:antraege_ansicht' is distinct from to_jsonb('eigene'::text);
-- komm:quittung_einmal_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('komm:quittung_einmal_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'komm:quittung_einmal_1130' is distinct from to_jsonb('an'::text);
-- komm:zuruecknehmen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('komm:zuruecknehmen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'komm:zuruecknehmen' is distinct from to_jsonb('an'::text);
-- konto.eine_fiche_ein_konto · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('konto.eine_fiche_ein_konto', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'konto.eine_fiche_ein_konto' is distinct from to_jsonb('ein'::text);
-- koordination:befund_wiederkehr · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:befund_wiederkehr', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:befund_wiederkehr' is distinct from to_jsonb('an'::text);
-- koordination:bericht_kennzahlen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:bericht_kennzahlen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:bericht_kennzahlen' is distinct from to_jsonb('an'::text);
-- koordination:eskalation_ab_uebergabe_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:eskalation_ab_uebergabe_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:eskalation_ab_uebergabe_1130' is distinct from to_jsonb('an'::text);
-- koordination:eskalation_episode_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:eskalation_episode_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:eskalation_episode_1130' is distinct from to_jsonb('an'::text);
-- koordination:eskalation_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:eskalation_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:eskalation_server_1130' is distinct from to_jsonb('an'::text);
-- koordination:uebergabe_am_garde_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('koordination:uebergabe_am_garde_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'koordination:uebergabe_am_garde_1130' is distinct from to_jsonb('an'::text);
-- kraftstoff:alarm_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:alarm_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:alarm_server' is distinct from to_jsonb('an'::text);
-- kraftstoff:anforderung_schliessen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:anforderung_schliessen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:anforderung_schliessen' is distinct from to_jsonb('an'::text);
-- kraftstoff:anfrage_glocke_weg_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:anfrage_glocke_weg_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:anfrage_glocke_weg_1121' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_ablehnen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_ablehnen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_ablehnen' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_nur_eigene · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_nur_eigene', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_nur_eigene' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_stellvertretend · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_stellvertretend', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_stellvertretend' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_teilannahme_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_teilannahme_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_teilannahme_1128' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_verlust_warnung_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_verlust_warnung_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_verlust_warnung_1121' is distinct from to_jsonb('an'::text);
-- kraftstoff:beleg_zuschneiden_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_zuschneiden_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:beleg_zuschneiden_1208' is distinct from to_jsonb('an'::text);
-- kraftstoff:chat_zuruecknehmen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:chat_zuruecknehmen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:chat_zuruecknehmen' is distinct from to_jsonb('an'::text);
-- kraftstoff:chat_zuruecknehmen_knopf_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:chat_zuruecknehmen_knopf_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:chat_zuruecknehmen_knopf_1121' is distinct from to_jsonb('an'::text);
-- kraftstoff:chronologisch_heute_zuerst · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:chronologisch_heute_zuerst', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:chronologisch_heute_zuerst' is distinct from to_jsonb('an'::text);
-- kraftstoff:design_1211 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:design_1211', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:design_1211' is distinct from to_jsonb('an'::text);
-- kraftstoff:geld_einsatzleitung_maske · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:geld_einsatzleitung_maske', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:geld_einsatzleitung_maske' is distinct from to_jsonb('an'::text);
-- kraftstoff:konto_verwaist_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:konto_verwaist_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:konto_verwaist_1119' is distinct from to_jsonb('an'::text);
-- kraftstoff:ma_nachtraeglich · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:ma_nachtraeglich', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'kraftstoff:ma_nachtraeglich' is distinct from to_jsonb('ein'::text);
-- kraftstoff:mehrere_belege_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:mehrere_belege_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:mehrere_belege_1201' is distinct from to_jsonb('an'::text);
-- kraftstoff:notfall_beleg_uebernehmen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:notfall_beleg_uebernehmen', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'kraftstoff:notfall_beleg_uebernehmen' is distinct from to_jsonb('ein'::text);
-- kraftstoff:offline_vorbehalt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:offline_vorbehalt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:offline_vorbehalt_1121' is distinct from to_jsonb('an'::text);
-- kraftstoff:offline_wartet_netz · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:offline_wartet_netz', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'kraftstoff:offline_wartet_netz' is distinct from to_jsonb('ein'::text);
-- kraftstoff:pruefung_glocke_immer · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:pruefung_glocke_immer', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'kraftstoff:pruefung_glocke_immer' is distinct from to_jsonb('ein'::text);
-- kraftstoff:rueckzahlung_ausnahme · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:rueckzahlung_ausnahme', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'kraftstoff:rueckzahlung_ausnahme' is distinct from to_jsonb('ein'::text);
-- kraftstoff:server_eingang · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:server_eingang', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:server_eingang' is distinct from to_jsonb('an'::text);
-- kraftstoff:start_abweichung_grund_1210 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:start_abweichung_grund_1210', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:start_abweichung_grund_1210' is distinct from to_jsonb('an'::text);
-- kraftstoff:tag_absage_grund_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:tag_absage_grund_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:tag_absage_grund_1119' is distinct from to_jsonb('an'::text);
-- kraftstoff:wochen_archiv · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('kraftstoff:wochen_archiv', to_jsonb('an'::text)) where key = 'read_from' and value -> 'kraftstoff:wochen_archiv' is distinct from to_jsonb('an'::text);
-- leerstand:eine_regel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('leerstand:eine_regel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'leerstand:eine_regel' is distinct from to_jsonb('an'::text);
-- lesen:fehler_gnade · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('lesen:fehler_gnade', to_jsonb('an'::text)) where key = 'read_from' and value -> 'lesen:fehler_gnade' is distinct from to_jsonb('an'::text);
-- lesen:frische_15s · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('lesen:frische_15s', to_jsonb('an'::text)) where key = 'read_from' and value -> 'lesen:frische_15s' is distinct from to_jsonb('an'::text);
-- lesen:spiegel_konto_marke · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('lesen:spiegel_konto_marke', to_jsonb('an'::text)) where key = 'read_from' and value -> 'lesen:spiegel_konto_marke' is distinct from to_jsonb('an'::text);
-- lesen:team_buendel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('lesen:team_buendel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'lesen:team_buendel' is distinct from to_jsonb('an'::text);
-- ln.als_erhalten_p062 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln.als_erhalten_p062', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln.als_erhalten_p062' is distinct from to_jsonb('an'::text);
-- ln.box_manuell_nur_ln · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln.box_manuell_nur_ln', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln.box_manuell_nur_ln' is distinct from to_jsonb('an'::text);
-- ln:abgelehnt_schliesst_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:abgelehnt_schliesst_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:abgelehnt_schliesst_1121' is distinct from to_jsonb('an'::text);
-- ln:abrechenbar_glocke_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:abrechenbar_glocke_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:abrechenbar_glocke_1130' is distinct from to_jsonb('an'::text);
-- ln:anforderung_schliessen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:anforderung_schliessen', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'ln:anforderung_schliessen' is distinct from to_jsonb('ein'::text);
-- ln:anfrage_ma_erfuellt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:anfrage_ma_erfuellt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:anfrage_ma_erfuellt_1121' is distinct from to_jsonb('an'::text);
-- ln:anmahnen_bestaetigen_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:anmahnen_bestaetigen_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:anmahnen_bestaetigen_1122' is distinct from to_jsonb('an'::text);
-- ln:annehmen_nach_zuordnung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:annehmen_nach_zuordnung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:annehmen_nach_zuordnung' is distinct from to_jsonb('an'::text);
-- ln:anschreiben_sperre · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:anschreiben_sperre', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:anschreiben_sperre' is distinct from to_jsonb('an'::text);
-- ln:auf_kommando · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:auf_kommando', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:auf_kommando' is distinct from to_jsonb('an'::text);
-- ln:bestellung_gebiert · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:bestellung_gebiert', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:bestellung_gebiert' is distinct from to_jsonb('an'::text);
-- ln:buero_kopf_1212 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:buero_kopf_1212', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:buero_kopf_1212' is distinct from to_jsonb('an'::text);
-- ln:digital_hinweis · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:digital_hinweis', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:digital_hinweis' is distinct from to_jsonb('an'::text);
-- ln:digital_ohne_dokument_zaehlt_nicht_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:digital_ohne_dokument_zaehlt_nicht_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:digital_ohne_dokument_zaehlt_nicht_1208' is distinct from to_jsonb('an'::text);
-- ln:dossier_monatssperre · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:dossier_monatssperre', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'ln:dossier_monatssperre' is distinct from to_jsonb('ein'::text);
-- ln:drehen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:drehen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:drehen' is distinct from to_jsonb('an'::text);
-- ln:erinnern_nur_offen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:erinnern_nur_offen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:erinnern_nur_offen_1121' is distinct from to_jsonb('an'::text);
-- ln:folge_ln · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:folge_ln', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:folge_ln' is distinct from to_jsonb('an'::text);
-- ln:foto_pdf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:foto_pdf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:foto_pdf' is distinct from to_jsonb('an'::text);
-- ln:gesten_ehrlich_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:gesten_ehrlich_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:gesten_ehrlich_1121' is distinct from to_jsonb('an'::text);
-- ln:glocken_nach_entscheidung_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:glocken_nach_entscheidung_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:glocken_nach_entscheidung_1121' is distinct from to_jsonb('an'::text);
-- ln:in_korrektur_glocke_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:in_korrektur_glocke_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:in_korrektur_glocke_1130' is distinct from to_jsonb('an'::text);
-- ln:klaerung_frist_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:klaerung_frist_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:klaerung_frist_1130' is distinct from to_jsonb('an'::text);
-- ln:kompass_nur_gelesen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:kompass_nur_gelesen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:kompass_nur_gelesen' is distinct from to_jsonb('an'::text);
-- ln:ma_eingang_glocke_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ma_eingang_glocke_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ma_eingang_glocke_1128' is distinct from to_jsonb('an'::text);
-- ln:mail_baustelle_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_baustelle_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_baustelle_1204' is distinct from to_jsonb('an'::text);
-- ln:mail_ms_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_ms_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_ms_1203' is distinct from to_jsonb('an'::text);
-- ln:mail_nummer_pflicht_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_nummer_pflicht_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_nummer_pflicht_1204' is distinct from to_jsonb('an'::text);
-- ln:mail_regeln_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_regeln_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_regeln_1204' is distinct from to_jsonb('an'::text);
-- ln:mail_signatur_pflicht_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_signatur_pflicht_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_signatur_pflicht_1204' is distinct from to_jsonb('an'::text);
-- ln:mail_verlauf_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:mail_verlauf_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:mail_verlauf_1204' is distinct from to_jsonb('an'::text);
-- ln:menage · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:menage', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:menage' is distinct from to_jsonb('an'::text);
-- ln:nummer_geburt_rolle_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:nummer_geburt_rolle_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:nummer_geburt_rolle_1204' is distinct from to_jsonb('an'::text);
-- ln:nummer_kopf_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:nummer_kopf_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:nummer_kopf_1204' is distinct from to_jsonb('an'::text);
-- ln:ordre_css · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_css', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_css' is distinct from to_jsonb('an'::text);
-- ln:ordre_entscheid_ln · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_entscheid_ln', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_entscheid_ln' is distinct from to_jsonb('an'::text);
-- ln:ordre_kopf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_kopf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_kopf' is distinct from to_jsonb('an'::text);
-- ln:ordre_profil · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_profil', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_profil' is distinct from to_jsonb('an'::text);
-- ln:ordre_reiter · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_reiter', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_reiter' is distinct from to_jsonb('an'::text);
-- ln:ordre_unterschrift · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_unterschrift', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_unterschrift' is distinct from to_jsonb('an'::text);
-- ln:ordre_zutun · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:ordre_zutun', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:ordre_zutun' is distinct from to_jsonb('an'::text);
-- ln:papier_haken_ln_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:papier_haken_ln_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:papier_haken_ln_1128' is distinct from to_jsonb('an'::text);
-- ln:papier_pruefen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:papier_pruefen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:papier_pruefen' is distinct from to_jsonb('an'::text);
-- ln:pflicht_liste · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:pflicht_liste', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:pflicht_liste' is distinct from to_jsonb('an'::text);
-- ln:pflicht_liste_typ · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:pflicht_liste_typ', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:pflicht_liste_typ' is distinct from to_jsonb('an'::text);
-- ln:planx_zu_pruefen_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:planx_zu_pruefen_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:planx_zu_pruefen_1130' is distinct from to_jsonb('an'::text);
-- ln:postfach_tafel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:postfach_tafel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:postfach_tafel' is distinct from to_jsonb('an'::text);
-- ln:rechnung_aufheben_nr_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:rechnung_aufheben_nr_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:rechnung_aufheben_nr_1206' is distinct from to_jsonb('an'::text);
-- ln:rechnung_rueckweg · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:rechnung_rueckweg', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:rechnung_rueckweg' is distinct from to_jsonb('an'::text);
-- ln:sakra_aendern · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:sakra_aendern', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:sakra_aendern' is distinct from to_jsonb('an'::text);
-- ln:struktur_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:struktur_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:struktur_1203' is distinct from to_jsonb('an'::text);
-- ln:unterschrift_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:unterschrift_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:unterschrift_server' is distinct from to_jsonb('an'::text);
-- ln:versand_spur_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:versand_spur_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:versand_spur_1204' is distinct from to_jsonb('an'::text);
-- ln:versand_text_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:versand_text_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:versand_text_1204' is distinct from to_jsonb('an'::text);
-- ln:versand_vorschau_voll_1212 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:versand_vorschau_voll_1212', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:versand_vorschau_voll_1212' is distinct from to_jsonb('an'::text);
-- ln:vorbereitet_nur_auf_wunsch · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:vorbereitet_nur_auf_wunsch', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:vorbereitet_nur_auf_wunsch' is distinct from to_jsonb('an'::text);
-- ma.heute · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma.heute', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma.heute' is distinct from to_jsonb('an'::text);
-- ma.kopf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma.kopf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma.kopf' is distinct from to_jsonb('an'::text);
-- ma.psa_unterschrift_streng · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma.psa_unterschrift_streng', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma.psa_unterschrift_streng' is distinct from to_jsonb('an'::text);
-- ma:arbeitsunfall · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:arbeitsunfall', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:arbeitsunfall' is distinct from to_jsonb('an'::text);
-- ma:buerotage_anzeige · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:buerotage_anzeige', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:buerotage_anzeige' is distinct from to_jsonb('an'::text);
-- ma:heute_karte · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:heute_karte', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:heute_karte' is distinct from to_jsonb('an'::text);
-- ma:homonym_kein_namensrueckfall · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:homonym_kein_namensrueckfall', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:homonym_kein_namensrueckfall' is distinct from to_jsonb('an'::text);
-- ma:mein_zwilling_sichtbar_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:mein_zwilling_sichtbar_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:mein_zwilling_sichtbar_1214' is distinct from to_jsonb('an'::text);
-- ma:meine_dokumente · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:meine_dokumente', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:meine_dokumente' is distinct from to_jsonb('an'::text);
-- ma:meine_meldungen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:meine_meldungen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:meine_meldungen' is distinct from to_jsonb('an'::text);
-- ma:meine_meldungen_profil · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:meine_meldungen_profil', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:meine_meldungen_profil' is distinct from to_jsonb('an'::text);
-- ma:nav_grossziel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:nav_grossziel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:nav_grossziel' is distinct from to_jsonb('an'::text);
-- ma:profil_p57a · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:profil_p57a', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:profil_p57a' is distinct from to_jsonb('an'::text);
-- ma:profil_pw_hinweis_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:profil_pw_hinweis_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:profil_pw_hinweis_1119' is distinct from to_jsonb('an'::text);
-- ma:refus_glocke_msgs_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:refus_glocke_msgs_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:refus_glocke_msgs_1121' is distinct from to_jsonb('an'::text);
-- ma:schichten_nur_versendet · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:schichten_nur_versendet', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:schichten_nur_versendet' is distinct from to_jsonb('an'::text);
-- ma:schutz_kontoart · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:schutz_kontoart', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:schutz_kontoart' is distinct from to_jsonb('an'::text);
-- ma:status_ehrlich · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:status_ehrlich', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:status_ehrlich' is distinct from to_jsonb('an'::text);
-- ma:stunden_nach_fiche_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:stunden_nach_fiche_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:stunden_nach_fiche_1121' is distinct from to_jsonb('an'::text);
-- ma:wa_ohne_verbergen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:wa_ohne_verbergen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:wa_ohne_verbergen' is distinct from to_jsonb('an'::text);
-- ma:wochenplan_knopf_ehrlich_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:wochenplan_knopf_ehrlich_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:wochenplan_knopf_ehrlich_1121' is distinct from to_jsonb('an'::text);
-- ma:zwilling_einfach_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ma:zwilling_einfach_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ma:zwilling_einfach_1213' is distinct from to_jsonb('an'::text);
-- material.ma_verlust_melden · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material.ma_verlust_melden', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'material.ma_verlust_melden' is distinct from to_jsonb('ein'::text);
-- material:ausgabe_ablage_foto · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:ausgabe_ablage_foto', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:ausgabe_ablage_foto' is distinct from to_jsonb('an'::text);
-- material:baustellen_qr · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:baustellen_qr', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:baustellen_qr' is distinct from to_jsonb('an'::text);
-- material:bestand_streng · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:bestand_streng', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:bestand_streng' is distinct from to_jsonb('an'::text);
-- material:entwurf_veraltet_pruefen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:entwurf_veraltet_pruefen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:entwurf_veraltet_pruefen' is distinct from to_jsonb('an'::text);
-- material:fehlschlag_wache_nur_schreiber · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:fehlschlag_wache_nur_schreiber', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:fehlschlag_wache_nur_schreiber' is distinct from to_jsonb('an'::text);
-- material:miete_ende_server_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:miete_ende_server_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:miete_ende_server_1204' is distinct from to_jsonb('an'::text);
-- material:miete_formular_zeigen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:miete_formular_zeigen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:miete_formular_zeigen' is distinct from to_jsonb('an'::text);
-- material:miete_glocke_server_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:miete_glocke_server_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:miete_glocke_server_1130' is distinct from to_jsonb('an'::text);
-- material:miete_menge_spalte · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:miete_menge_spalte', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:miete_menge_spalte' is distinct from to_jsonb('an'::text);
-- material:miete_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:miete_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:miete_zeilen' is distinct from to_jsonb('an'::text);
-- material:stueck_familien · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:stueck_familien', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:stueck_familien' is distinct from to_jsonb('an'::text);
-- material:transfer_grau_mit_grund · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:transfer_grau_mit_grund', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:transfer_grau_mit_grund' is distinct from to_jsonb('an'::text);
-- material:uebergabe_tuer · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:uebergabe_tuer', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:uebergabe_tuer' is distinct from to_jsonb('an'::text);
-- material:verlust_nachtraeglich · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:verlust_nachtraeglich', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:verlust_nachtraeglich' is distinct from to_jsonb('an'::text);
-- material:verlust_verschuldet_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('material:verlust_verschuldet_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'material:verlust_verschuldet_1130' is distinct from to_jsonb('an'::text);
-- mitarbeiter.delete_zu · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('mitarbeiter.delete_zu', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'mitarbeiter.delete_zu' is distinct from to_jsonb('ein'::text);
-- n3:q2_reste_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('n3:q2_reste_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'n3:q2_reste_1213' is distinct from to_jsonb('an'::text);
-- nav:ordnung_premium_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('nav:ordnung_premium_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'nav:ordnung_premium_1214' is distinct from to_jsonb('an'::text);
-- netz:app_config_wache · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:app_config_wache', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:app_config_wache' is distinct from to_jsonb('an'::text);
-- netz:audit_bild_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:audit_bild_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:audit_bild_1205' is distinct from to_jsonb('an'::text);
-- netz:cockpit_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:cockpit_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:cockpit_1202' is distinct from to_jsonb('an'::text);
-- netz:cockpit_alle_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:cockpit_alle_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:cockpit_alle_1204' is distinct from to_jsonb('an'::text);
-- netz:dossier_profil_aktuell_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:dossier_profil_aktuell_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:dossier_profil_aktuell_1208' is distinct from to_jsonb('an'::text);
-- netz:draht_qe_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:draht_qe_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:draht_qe_1202' is distinct from to_jsonb('an'::text);
-- netz:echt_anwenden_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:echt_anwenden_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:echt_anwenden_1202' is distinct from to_jsonb('an'::text);
-- netz:echtbetrieb_freigabe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:echtbetrieb_freigabe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:echtbetrieb_freigabe' is distinct from to_jsonb('an'::text);
-- netz:eskalation_katalog_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:eskalation_katalog_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:eskalation_katalog_1213' is distinct from to_jsonb('an'::text);
-- netz:frist_mindest_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:frist_mindest_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:frist_mindest_1208' is distinct from to_jsonb('an'::text);
-- netz:kunde_stufe3_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:kunde_stufe3_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:kunde_stufe3_1204' is distinct from to_jsonb('an'::text);
-- netz:leitstand_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:leitstand_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:leitstand_1201' is distinct from to_jsonb('an'::text);
-- netz:lese_reprise_einmal_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:lese_reprise_einmal_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:lese_reprise_einmal_1123' is distinct from to_jsonb('an'::text);
-- netz:motor_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:motor_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:motor_1201' is distinct from to_jsonb('an'::text);
-- netz:pause_fragt_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:pause_fragt_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:pause_fragt_1204' is distinct from to_jsonb('an'::text);
-- netz:perf_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:perf_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:perf_1202' is distinct from to_jsonb('an'::text);
-- netz:profil_empfang_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:profil_empfang_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:profil_empfang_1206' is distinct from to_jsonb('an'::text);
-- netz:profil_teile_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:profil_teile_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:profil_teile_1206' is distinct from to_jsonb('an'::text);
-- netz:profil_verteilung_1207 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:profil_verteilung_1207', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:profil_verteilung_1207' is distinct from to_jsonb('an'::text);
-- netz:qe_saisie_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:qe_saisie_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:qe_saisie_1202' is distinct from to_jsonb('an'::text);
-- netz:qv_vorschlaege_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:qv_vorschlaege_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:qv_vorschlaege_1203' is distinct from to_jsonb('an'::text);
-- netz:schritt_ende_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:schritt_ende_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:schritt_ende_1204' is distinct from to_jsonb('an'::text);
-- netz:schritt_profil_1207 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:schritt_profil_1207', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:schritt_profil_1207' is distinct from to_jsonb('an'::text);
-- netz:schutz_erweitert_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:schutz_erweitert_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:schutz_erweitert_1202' is distinct from to_jsonb('an'::text);
-- netz:signal_einmal_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:signal_einmal_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:signal_einmal_1204' is distinct from to_jsonb('an'::text);
-- netz:signal_einmal_kanaele_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:signal_einmal_kanaele_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:signal_einmal_kanaele_1204' is distinct from to_jsonb('an'::text);
-- netz:signal_kanal_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:signal_kanal_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:signal_kanal_1204' is distinct from to_jsonb('an'::text);
-- netz:steuerung_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:steuerung_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:steuerung_1201' is distinct from to_jsonb('an'::text);
-- netz:stufe3_vorschlag_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:stufe3_vorschlag_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:stufe3_vorschlag_1204' is distinct from to_jsonb('an'::text);
-- netz:testmodus_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:testmodus_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:testmodus_1201' is distinct from to_jsonb('an'::text);
-- netz:verteilung_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:verteilung_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:verteilung_1204' is distinct from to_jsonb('an'::text);
-- netz:vorgang_eindeutig_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:vorgang_eindeutig_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:vorgang_eindeutig_1208' is distinct from to_jsonb('an'::text);
-- netz:vorschlaege_folgen_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:vorschlaege_folgen_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:vorschlaege_folgen_1202' is distinct from to_jsonb('an'::text);
-- netz:vorschlag_eindeutig_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:vorschlag_eindeutig_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:vorschlag_eindeutig_1208' is distinct from to_jsonb('an'::text);
-- netz:zurueck_garde_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:zurueck_garde_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:zurueck_garde_1205' is distinct from to_jsonb('an'::text);
-- netz:zwilling_verlauf_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('netz:zwilling_verlauf_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'netz:zwilling_verlauf_1201' is distinct from to_jsonb('an'::text);
-- nk:keine_doppel_massnahme · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('nk:keine_doppel_massnahme', to_jsonb('an'::text)) where key = 'read_from' and value -> 'nk:keine_doppel_massnahme' is distinct from to_jsonb('an'::text);
-- nk:zweite_meldung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('nk:zweite_meldung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'nk:zweite_meldung' is distinct from to_jsonb('an'::text);
-- notation:abzug_nach_grund · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:abzug_nach_grund', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:abzug_nach_grund' is distinct from to_jsonb('an'::text);
-- notation:bewertet_schliesst · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:bewertet_schliesst', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:bewertet_schliesst' is distinct from to_jsonb('an'::text);
-- notation:bitte_zur_karte · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:bitte_zur_karte', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:bitte_zur_karte' is distinct from to_jsonb('an'::text);
-- notation:dispo_ohne_stellungnahme · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:dispo_ohne_stellungnahme', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:dispo_ohne_stellungnahme' is distinct from to_jsonb('an'::text);
-- notation:dispo_zusammenfassung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:dispo_zusammenfassung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:dispo_zusammenfassung' is distinct from to_jsonb('an'::text);
-- notation:hilfe_objektiv · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:hilfe_objektiv', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:hilfe_objektiv' is distinct from to_jsonb('an'::text);
-- notation:note_korrigieren_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:note_korrigieren_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:note_korrigieren_server' is distinct from to_jsonb('an'::text);
-- notation:objektiv_mit_punkten · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:objektiv_mit_punkten', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:objektiv_mit_punkten' is distinct from to_jsonb('an'::text);
-- notation:relecture_attendue · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:relecture_attendue', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:relecture_attendue' is distinct from to_jsonb('an'::text);
-- notation:stellungnahme_erinnerung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:stellungnahme_erinnerung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:stellungnahme_erinnerung_1130' is distinct from to_jsonb('an'::text);
-- notation:vorschlag_null_weglassen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notation:vorschlag_null_weglassen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notation:vorschlag_null_weglassen' is distinct from to_jsonb('an'::text);
-- notifications:ma_ziel_unterkunft_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notifications:ma_ziel_unterkunft_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notifications:ma_ziel_unterkunft_1121' is distinct from to_jsonb('an'::text);
-- notifications:ma_ziel_unterkunft_anker_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notifications:ma_ziel_unterkunft_anker_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notifications:ma_ziel_unterkunft_anker_1121' is distinct from to_jsonb('an'::text);
-- notifications:postfach_ohne_ziel_kein_plan · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notifications:postfach_ohne_ziel_kein_plan', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notifications:postfach_ohne_ziel_kein_plan' is distinct from to_jsonb('an'::text);
-- notifications:rueckzug_warteschlange_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notifications:rueckzug_warteschlange_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notifications:rueckzug_warteschlange_1121' is distinct from to_jsonb('an'::text);
-- notifications:schicht_ziel_teil_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notifications:schicht_ziel_teil_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notifications:schicht_ziel_teil_1122' is distinct from to_jsonb('an'::text);
-- notify:auto_taeglich · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notify:auto_taeglich', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notify:auto_taeglich' is distinct from to_jsonb('an'::text);
-- notify:auto_taeglich_aushang_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notify:auto_taeglich_aushang_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notify:auto_taeglich_aushang_1130' is distinct from to_jsonb('an'::text);
-- notify:auto_taeglich_vertagung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('notify:auto_taeglich_vertagung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'notify:auto_taeglich_vertagung_1130' is distinct from to_jsonb('an'::text);
-- offline:ausstand_verfall · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('offline:ausstand_verfall', to_jsonb('an'::text)) where key = 'read_from' and value -> 'offline:ausstand_verfall' is distinct from to_jsonb('an'::text);
-- offline_leiste:halt_online · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('offline_leiste:halt_online', to_jsonb('an'::text)) where key = 'read_from' and value -> 'offline_leiste:halt_online' is distinct from to_jsonb('an'::text);
-- perf:datei_ansicht_merken · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:datei_ansicht_merken', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:datei_ansicht_merken' is distinct from to_jsonb('an'::text);
-- perf:dokumente_archiv_hinten_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:dokumente_archiv_hinten_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:dokumente_archiv_hinten_1216' is distinct from to_jsonb('an'::text);
-- perf:koepfe_ganz_geraet · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:koepfe_ganz_geraet', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:koepfe_ganz_geraet' is distinct from to_jsonb('an'::text);
-- perf:ma_katalog_marke_sofort · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:ma_katalog_marke_sofort', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:ma_katalog_marke_sofort' is distinct from to_jsonb('an'::text);
-- perf:profil_merken_5min · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:profil_merken_5min', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:profil_merken_5min' is distinct from to_jsonb('an'::text);
-- perf:sicherung_nur_kopf_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:sicherung_nur_kopf_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:sicherung_nur_kopf_1119' is distinct from to_jsonb('an'::text);
-- perf:sichtbar_ruhe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:sichtbar_ruhe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:sichtbar_ruhe' is distinct from to_jsonb('an'::text);
-- perf:smart_ruhe_lesen_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:smart_ruhe_lesen_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:smart_ruhe_lesen_1119' is distinct from to_jsonb('an'::text);
-- perf:stamm_ma_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('perf:stamm_ma_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'perf:stamm_ma_zeilen' is distinct from to_jsonb('an'::text);
-- personal:lese_reprise_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('personal:lese_reprise_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'personal:lese_reprise_1122' is distinct from to_jsonb('an'::text);
-- personal:medizin_dokument_maske · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('personal:medizin_dokument_maske', to_jsonb('an'::text)) where key = 'read_from' and value -> 'personal:medizin_dokument_maske' is distinct from to_jsonb('an'::text);
-- pflichten:medizin_unbewertet · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('pflichten:medizin_unbewertet', to_jsonb('an'::text)) where key = 'read_from' and value -> 'pflichten:medizin_unbewertet' is distinct from to_jsonb('an'::text);
-- pflichten:umfang0_ohne_plakette · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('pflichten:umfang0_ohne_plakette', to_jsonb('an'::text)) where key = 'read_from' and value -> 'pflichten:umfang0_ohne_plakette' is distinct from to_jsonb('an'::text);
-- plan:kopie_nur_eigene · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plan:kopie_nur_eigene', to_jsonb('an'::text)) where key = 'read_from' and value -> 'plan:kopie_nur_eigene' is distinct from to_jsonb('an'::text);
-- plan:material_veraltet · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plan:material_veraltet', to_jsonb('an'::text)) where key = 'read_from' and value -> 'plan:material_veraltet' is distinct from to_jsonb('an'::text);
-- plan:schicht_entfernt_maid_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plan:schicht_entfernt_maid_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'plan:schicht_entfernt_maid_1122' is distinct from to_jsonb('an'::text);
-- plan:sicht_pro_zelle · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plan:sicht_pro_zelle', to_jsonb('an'::text)) where key = 'read_from' and value -> 'plan:sicht_pro_zelle' is distinct from to_jsonb('an'::text);
-- plan:treffpunkt_nur_uk_kraft · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plan:treffpunkt_nur_uk_kraft', to_jsonb('an'::text)) where key = 'read_from' and value -> 'plan:treffpunkt_nur_uk_kraft' is distinct from to_jsonb('an'::text);
-- plansperre.je_funktion · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('plansperre.je_funktion', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'plansperre.je_funktion' is distinct from to_jsonb('ein'::text);
-- planung:arbzg_streng · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:arbzg_streng', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:arbzg_streng' is distinct from to_jsonb('an'::text);
-- planung:archivierte_woche_gesperrt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:archivierte_woche_gesperrt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:archivierte_woche_gesperrt' is distinct from to_jsonb('an'::text);
-- planung:bestaetigte_schicht_schutz_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:bestaetigte_schicht_schutz_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:bestaetigte_schicht_schutz_1119' is distinct from to_jsonb('an'::text);
-- planung:ersetzt_hinweis_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:ersetzt_hinweis_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:ersetzt_hinweis_1121' is distinct from to_jsonb('an'::text);
-- planung:fahrer_fuehrerschein_warnung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:fahrer_fuehrerschein_warnung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:fahrer_fuehrerschein_warnung_1130' is distinct from to_jsonb('an'::text);
-- planung:fahrzeug_tuev_warnung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:fahrzeug_tuev_warnung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:fahrzeug_tuev_warnung_1130' is distinct from to_jsonb('an'::text);
-- planung:globale_demo_kv · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:globale_demo_kv', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:globale_demo_kv' is distinct from to_jsonb('an'::text);
-- planung:globale_demo_sperre · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:globale_demo_sperre', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:globale_demo_sperre' is distinct from to_jsonb('an'::text);
-- planung:index_vereinigen_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:index_vereinigen_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:index_vereinigen_1206' is distinct from to_jsonb('an'::text);
-- planung:kaskade_foto_h3 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:kaskade_foto_h3', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:kaskade_foto_h3' is distinct from to_jsonb('an'::text);
-- planung:kasten_fluss_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:kasten_fluss_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:kasten_fluss_1121' is distinct from to_jsonb('an'::text);
-- planung:lokaler_flag_nur_ohne_team · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:lokaler_flag_nur_ohne_team', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'planung:lokaler_flag_nur_ohne_team' is distinct from to_jsonb('ein'::text);
-- planung:monat_zu_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:monat_zu_server', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'planung:monat_zu_server' is distinct from to_jsonb('ein'::text);
-- planung:nur_schreiben_plan · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:nur_schreiben_plan', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:nur_schreiben_plan' is distinct from to_jsonb('an'::text);
-- planung:rt_lesefehler_behalten_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:rt_lesefehler_behalten_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:rt_lesefehler_behalten_1206' is distinct from to_jsonb('an'::text);
-- planung:senden_nur_gespeichert_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:senden_nur_gespeichert_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:senden_nur_gespeichert_1122' is distinct from to_jsonb('an'::text);
-- planung:uebertragen_ersetzt_melden_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:uebertragen_ersetzt_melden_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:uebertragen_ersetzt_melden_1122' is distinct from to_jsonb('an'::text);
-- planung:uebertragen_material_index_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:uebertragen_material_index_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:uebertragen_material_index_1206' is distinct from to_jsonb('an'::text);
-- planung:vertrag_kontingent_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:vertrag_kontingent_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:vertrag_kontingent_1119' is distinct from to_jsonb('an'::text);
-- planung:vertrag_kontingent_durchgehend_1120 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:vertrag_kontingent_durchgehend_1120', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:vertrag_kontingent_durchgehend_1120' is distinct from to_jsonb('an'::text);
-- planung:vertrag_kontingent_monat_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:vertrag_kontingent_monat_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:vertrag_kontingent_monat_1122' is distinct from to_jsonb('an'::text);
-- planung:vertrag_kontingent_sperre_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:vertrag_kontingent_sperre_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:vertrag_kontingent_sperre_1119' is distinct from to_jsonb('an'::text);
-- planung:woche_archivieren · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:woche_archivieren', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:woche_archivieren' is distinct from to_jsonb('an'::text);
-- planung:zutun_abgelehnt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('planung:zutun_abgelehnt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planung:zutun_abgelehnt' is distinct from to_jsonb('an'::text);
-- postfach:domaenen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('postfach:domaenen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'postfach:domaenen' is distinct from to_jsonb('an'::text);
-- postfach:unterkunft · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('postfach:unterkunft', to_jsonb('an'::text)) where key = 'read_from' and value -> 'postfach:unterkunft' is distinct from to_jsonb('an'::text);
-- praesenz:checkin_abgleich_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('praesenz:checkin_abgleich_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'praesenz:checkin_abgleich_1130' is distinct from to_jsonb('an'::text);
-- psa:ausgabe_signatur_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('psa:ausgabe_signatur_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'psa:ausgabe_signatur_1130' is distinct from to_jsonb('an'::text);
-- psa:ausgabe_storno_bestand_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('psa:ausgabe_storno_bestand_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'psa:ausgabe_storno_bestand_1201' is distinct from to_jsonb('an'::text);
-- psa:storno_glocke_sofort_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('psa:storno_glocke_sofort_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'psa:storno_glocke_sofort_1201' is distinct from to_jsonb('an'::text);
-- pwa:neuladen_nur_fremder_build · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('pwa:neuladen_nur_fremder_build', to_jsonb('an'::text)) where key = 'read_from' and value -> 'pwa:neuladen_nur_fremder_build' is distinct from to_jsonb('an'::text);
-- pwa:update_pruefung_bfcache_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('pwa:update_pruefung_bfcache_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'pwa:update_pruefung_bfcache_1206' is distinct from to_jsonb('an'::text);
-- qm:erklaerung_glocke_faellt_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('qm:erklaerung_glocke_faellt_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'qm:erklaerung_glocke_faellt_1121' is distinct from to_jsonb('an'::text);
-- qm:kontrolle_je_besuch · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('qm:kontrolle_je_besuch', to_jsonb('an'::text)) where key = 'read_from' and value -> 'qm:kontrolle_je_besuch' is distinct from to_jsonb('an'::text);
-- qm:massnahme_ma_glocke_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('qm:massnahme_ma_glocke_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'qm:massnahme_ma_glocke_1130' is distinct from to_jsonb('an'::text);
-- qm:nk_bewertung_offen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('qm:nk_bewertung_offen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'qm:nk_bewertung_offen' is distinct from to_jsonb('an'::text);
-- qm:nk_eigene_glocke · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('qm:nk_eigene_glocke', to_jsonb('an'::text)) where key = 'read_from' and value -> 'qm:nk_eigene_glocke' is distinct from to_jsonb('an'::text);
-- rueck:sperre_alle_schichten · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('rueck:sperre_alle_schichten', to_jsonb('an'::text)) where key = 'read_from' and value -> 'rueck:sperre_alle_schichten' is distinct from to_jsonb('an'::text);
-- sakra:conf2_team_projektion_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('sakra:conf2_team_projektion_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'sakra:conf2_team_projektion_1122' is distinct from to_jsonb('an'::text);
-- sakra:empfaenger_nur · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('sakra:empfaenger_nur', to_jsonb('an'::text)) where key = 'read_from' and value -> 'sakra:empfaenger_nur' is distinct from to_jsonb('an'::text);
-- sakra:grund_neutral_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('sakra:grund_neutral_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'sakra:grund_neutral_1122' is distinct from to_jsonb('an'::text);
-- sakra:ist_projektion_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('sakra:ist_projektion_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'sakra:ist_projektion_1122' is distinct from to_jsonb('an'::text);
-- sakra:schreiben_fest · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('sakra:schreiben_fest', to_jsonb('an'::text)) where key = 'read_from' and value -> 'sakra:schreiben_fest' is distinct from to_jsonb('an'::text);
-- schale:qcm_p1_schirm · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('schale:qcm_p1_schirm', to_jsonb('an'::text)) where key = 'read_from' and value -> 'schale:qcm_p1_schirm' is distinct from to_jsonb('an'::text);
-- schicht:nach_versand_streng · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('schicht:nach_versand_streng', to_jsonb('an'::text)) where key = 'read_from' and value -> 'schicht:nach_versand_streng' is distinct from to_jsonb('an'::text);
-- smart.auftragsbuch_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart.auftragsbuch_server', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'smart.auftragsbuch_server' is distinct from to_jsonb('ein'::text);
-- smart.dauerauftrag_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart.dauerauftrag_server', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'smart.dauerauftrag_server' is distinct from to_jsonb('ein'::text);
-- smart.radar_lage · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart.radar_lage', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'smart.radar_lage' is distinct from to_jsonb('ein'::text);
-- smart.staffelstab_lage · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart.staffelstab_lage', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'smart.staffelstab_lage' is distinct from to_jsonb('ein'::text);
-- smart.zwilling_woche · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart.zwilling_woche', to_jsonb('an'::text)) where key = 'read_from' and value -> 'smart.zwilling_woche' is distinct from to_jsonb('an'::text);
-- smart:dossier_link_sicht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart:dossier_link_sicht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'smart:dossier_link_sicht' is distinct from to_jsonb('an'::text);
-- smart:radar_oeffnen_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('smart:radar_oeffnen_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'smart:radar_oeffnen_recht' is distinct from to_jsonb('an'::text);
-- stammdaten.schreiben_ohne_plan · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('stammdaten.schreiben_ohne_plan', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'stammdaten.schreiben_ohne_plan' is distinct from to_jsonb('ein'::text);
-- stammdaten:start_suche · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('stammdaten:start_suche', to_jsonb('an'::text)) where key = 'read_from' and value -> 'stammdaten:start_suche' is distinct from to_jsonb('an'::text);
-- stammdaten:umbenennen_plan_melden_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('stammdaten:umbenennen_plan_melden_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'stammdaten:umbenennen_plan_melden_1123' is distinct from to_jsonb('an'::text);
-- stammdaten:umbenennen_plan_nachziehen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('stammdaten:umbenennen_plan_nachziehen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'stammdaten:umbenennen_plan_nachziehen' is distinct from to_jsonb('an'::text);
-- statistik.aktion_wartet_relesen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.aktion_wartet_relesen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.aktion_wartet_relesen' is distinct from to_jsonb('an'::text);
-- statistik.befund_nach_abschluss · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.befund_nach_abschluss', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.befund_nach_abschluss' is distinct from to_jsonb('an'::text);
-- statistik.entscheidung_frist_pflicht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.entscheidung_frist_pflicht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.entscheidung_frist_pflicht' is distinct from to_jsonb('an'::text);
-- statistik.ergebnis_gemerkt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.ergebnis_gemerkt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.ergebnis_gemerkt' is distinct from to_jsonb('an'::text);
-- statistik.korrektur_nur_geaendert · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.korrektur_nur_geaendert', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.korrektur_nur_geaendert' is distinct from to_jsonb('an'::text);
-- statistik.perioden_berlin_tag · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik.perioden_berlin_tag', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik.perioden_berlin_tag' is distinct from to_jsonb('an'::text);
-- statistik:alarm_glocken_raeumen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik:alarm_glocken_raeumen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik:alarm_glocken_raeumen_1121' is distinct from to_jsonb('an'::text);
-- statistik:befund_abschluss_besitzer_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik:befund_abschluss_besitzer_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik:befund_abschluss_besitzer_1130' is distinct from to_jsonb('an'::text);
-- statistik:datum_klartext · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik:datum_klartext', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik:datum_klartext' is distinct from to_jsonb('an'::text);
-- statistik:eingang_gedeckelt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik:eingang_gedeckelt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik:eingang_gedeckelt' is distinct from to_jsonb('an'::text);
-- statistik:perioden_berlin_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('statistik:perioden_berlin_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'statistik:perioden_berlin_1122' is distinct from to_jsonb('an'::text);
-- stunden:konto_erklaerung_1202 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('stunden:konto_erklaerung_1202', to_jsonb('an'::text)) where key = 'read_from' and value -> 'stunden:konto_erklaerung_1202' is distinct from to_jsonb('an'::text);
-- suche:antraege_nur_antr · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('suche:antraege_nur_antr', to_jsonb('an'::text)) where key = 'read_from' and value -> 'suche:antraege_nur_antr' is distinct from to_jsonb('an'::text);
-- suche:antraege_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('suche:antraege_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'suche:antraege_recht' is distinct from to_jsonb('an'::text);
-- suche:ma_privat_nur_stamm · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('suche:ma_privat_nur_stamm', to_jsonb('an'::text)) where key = 'read_from' and value -> 'suche:ma_privat_nur_stamm' is distinct from to_jsonb('an'::text);
-- suche:rechnungen_nur_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('suche:rechnungen_nur_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'suche:rechnungen_nur_recht' is distinct from to_jsonb('an'::text);
-- tagesbericht:ablauf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:ablauf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:ablauf' is distinct from to_jsonb('an'::text);
-- tagesbericht:ablauf_sicht_1207 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:ablauf_sicht_1207', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:ablauf_sicht_1207' is distinct from to_jsonb('an'::text);
-- tagesbericht:auto_erinnerung_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:auto_erinnerung_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:auto_erinnerung_1128' is distinct from to_jsonb('an'::text);
-- tagesbericht:design · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:design', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:design' is distinct from to_jsonb('an'::text);
-- tagesbericht:dialog · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:dialog', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:dialog' is distinct from to_jsonb('an'::text);
-- tagesbericht:diktat · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:diktat', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:diktat' is distinct from to_jsonb('an'::text);
-- tagesbericht:diktat_online · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:diktat_online', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:diktat_online' is distinct from to_jsonb('an'::text);
-- tagesbericht:erinnerung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:erinnerung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:erinnerung' is distinct from to_jsonb('an'::text);
-- tagesbericht:fristen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:fristen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:fristen' is distinct from to_jsonb('an'::text);
-- tagesbericht:josan · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:josan', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:josan' is distinct from to_jsonb('an'::text);
-- tagesbericht:kompakt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:kompakt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:kompakt' is distinct from to_jsonb('an'::text);
-- tagesbericht:modul · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:modul', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:modul' is distinct from to_jsonb('an'::text);
-- tagesbericht:rueckgabe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:rueckgabe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:rueckgabe' is distinct from to_jsonb('an'::text);
-- tagesbericht:schnell · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:schnell', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:schnell' is distinct from to_jsonb('an'::text);
-- tagesbericht:signale · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:signale', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:signale' is distinct from to_jsonb('an'::text);
-- tagesbericht:stand_letzte_7_tage_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:stand_letzte_7_tage_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:stand_letzte_7_tage_1201' is distinct from to_jsonb('an'::text);
-- tagesbericht:stand_monat_erster_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:stand_monat_erster_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:stand_monat_erster_1201' is distinct from to_jsonb('an'::text);
-- tagesbericht:status_allein_1128 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:status_allein_1128', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:status_allein_1128' is distinct from to_jsonb('an'::text);
-- tagesbericht:uebergabe_quittung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:uebergabe_quittung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:uebergabe_quittung' is distinct from to_jsonb('an'::text);
-- tagesbericht:ungedeckt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:ungedeckt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:ungedeckt' is distinct from to_jsonb('an'::text);
-- tagesbericht:vorrat · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:vorrat', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:vorrat' is distinct from to_jsonb('an'::text);
-- tagesbericht:vorrat_ruhe · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:vorrat_ruhe', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:vorrat_ruhe' is distinct from to_jsonb('an'::text);
-- tagesbericht:vorschlag · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:vorschlag', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:vorschlag' is distinct from to_jsonb('an'::text);
-- tagesbericht:ziele · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:ziele', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:ziele' is distinct from to_jsonb('an'::text);
-- tagesbericht:zielgespraech_termin · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('tagesbericht:zielgespraech_termin', to_jsonb('an'::text)) where key = 'read_from' and value -> 'tagesbericht:zielgespraech_termin' is distinct from to_jsonb('an'::text);
-- team:alle_testkonto_hinweis · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:alle_testkonto_hinweis', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:alle_testkonto_hinweis' is distinct from to_jsonb('an'::text);
-- team:antwort_im_thema_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:antwort_im_thema_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:antwort_im_thema_1130' is distinct from to_jsonb('an'::text);
-- team:dispofaden_glocke_gelesen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:dispofaden_glocke_gelesen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:dispofaden_glocke_gelesen_1121' is distinct from to_jsonb('an'::text);
-- team:entwurf_je_person · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:entwurf_je_person', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:entwurf_je_person' is distinct from to_jsonb('an'::text);
-- team:gesendet_zurueckziehen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:gesendet_zurueckziehen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:gesendet_zurueckziehen_1121' is distinct from to_jsonb('an'::text);
-- team:machat_glocke_gelesen_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:machat_glocke_gelesen_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:machat_glocke_gelesen_1121' is distinct from to_jsonb('an'::text);
-- team:pastille_vollstaendig_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:pastille_vollstaendig_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:pastille_vollstaendig_1121' is distinct from to_jsonb('an'::text);
-- team:tausch_403_text_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('team:tausch_403_text_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'team:tausch_403_text_1121' is distinct from to_jsonb('an'::text);
-- todo:fremde_abteilung_sperre · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('todo:fremde_abteilung_sperre', to_jsonb('an'::text)) where key = 'read_from' and value -> 'todo:fremde_abteilung_sperre' is distinct from to_jsonb('an'::text);
-- todo:frist_erinnerung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('todo:frist_erinnerung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'todo:frist_erinnerung' is distinct from to_jsonb('an'::text);
-- todo:team_person_allein · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('todo:team_person_allein', to_jsonb('an'::text)) where key = 'read_from' and value -> 'todo:team_person_allein' is distinct from to_jsonb('an'::text);
-- uebernahme:rueckgabe_gesperrt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('uebernahme:rueckgabe_gesperrt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'uebernahme:rueckgabe_gesperrt' is distinct from to_jsonb('an'::text);
-- ueberwachung:kosten_abteilung_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ueberwachung:kosten_abteilung_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ueberwachung:kosten_abteilung_1122' is distinct from to_jsonb('an'::text);
-- ueberwachung:kosten_material_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ueberwachung:kosten_material_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ueberwachung:kosten_material_1123' is distinct from to_jsonb('an'::text);
-- ui:abgelehnt_grund_server_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:abgelehnt_grund_server_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:abgelehnt_grund_server_1119' is distinct from to_jsonb('an'::text);
-- ui:barrierefrei · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:barrierefrei', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:barrierefrei' is distinct from to_jsonb('an'::text);
-- ui:bereich_pastille_ziel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:bereich_pastille_ziel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:bereich_pastille_ziel' is distinct from to_jsonb('an'::text);
-- ui:chat_avatar_proportion_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:chat_avatar_proportion_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:chat_avatar_proportion_1119' is distinct from to_jsonb('an'::text);
-- ui:emoji_gemeinsam_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:emoji_gemeinsam_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:emoji_gemeinsam_1205' is distinct from to_jsonb('an'::text);
-- ui:entete_alle_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:entete_alle_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:entete_alle_1123' is distinct from to_jsonb('an'::text);
-- ui:entete_modell_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:entete_modell_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:entete_modell_1123' is distinct from to_jsonb('an'::text);
-- ui:fehlerzustand · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:fehlerzustand', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:fehlerzustand' is distinct from to_jsonb('an'::text);
-- ui:fuenf_maengel_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:fuenf_maengel_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:fuenf_maengel_1201' is distinct from to_jsonb('an'::text);
-- ui:fzteam_leer_klartext_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:fzteam_leer_klartext_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:fzteam_leer_klartext_1119' is distinct from to_jsonb('an'::text);
-- ui:geraet_rechte_raster_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:geraet_rechte_raster_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:geraet_rechte_raster_1123' is distinct from to_jsonb('an'::text);
-- ui:iphone17_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:iphone17_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:iphone17_1208' is distinct from to_jsonb('an'::text);
-- ui:kaskade_leiste_kompakt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:kaskade_leiste_kompakt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:kaskade_leiste_kompakt' is distinct from to_jsonb('an'::text);
-- ui:knopf_grund_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:knopf_grund_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:knopf_grund_1204' is distinct from to_jsonb('an'::text);
-- ui:ma_ln_suivi_v2 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:ma_ln_suivi_v2', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:ma_ln_suivi_v2' is distinct from to_jsonb('an'::text);
-- ui:plan_leer_neu_laden · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:plan_leer_neu_laden', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:plan_leer_neu_laden' is distinct from to_jsonb('an'::text);
-- ui:responsive_gesamt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:responsive_gesamt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:responsive_gesamt' is distinct from to_jsonb('an'::text);
-- ui:responsive_gesamt_fein · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:responsive_gesamt_fein', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:responsive_gesamt_fein' is distinct from to_jsonb('an'::text);
-- ui:ressort_zwilling_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:ressort_zwilling_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:ressort_zwilling_1205' is distinct from to_jsonb('an'::text);
-- ui:toast_ohne_doppel_1210 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:toast_ohne_doppel_1210', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:toast_ohne_doppel_1210' is distinct from to_jsonb('an'::text);
-- ui:toast_rueckgaengig · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:toast_rueckgaengig', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:toast_rueckgaengig' is distinct from to_jsonb('an'::text);
-- ui:zentrale_kopf · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:zentrale_kopf', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:zentrale_kopf' is distinct from to_jsonb('an'::text);
-- ui:zwilling_menue_oben_1206 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ui:zwilling_menue_oben_1206', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ui:zwilling_menue_oben_1206' is distinct from to_jsonb('an'::text);
-- unterkunft:austritt_monat_zu · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:austritt_monat_zu', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:austritt_monat_zu' is distinct from to_jsonb('an'::text);
-- unterkunft:bett_glocke_ein_traeger_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:bett_glocke_ein_traeger_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:bett_glocke_ein_traeger_1121' is distinct from to_jsonb('an'::text);
-- unterkunft:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:fristen_server' is distinct from to_jsonb('an'::text);
-- unterkunft:kaution_schluessel · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:kaution_schluessel', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:kaution_schluessel' is distinct from to_jsonb('an'::text);
-- unterkunft:leere_eingabe_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:leere_eingabe_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:leere_eingabe_1123' is distinct from to_jsonb('an'::text);
-- unterkunft:melden_nur_mit_haus_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:melden_nur_mit_haus_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:melden_nur_mit_haus_1122' is distinct from to_jsonb('an'::text);
-- unterkunft:meldung_status · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:meldung_status', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:meldung_status' is distinct from to_jsonb('an'::text);
-- unterkunft:miete_anteilig · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:miete_anteilig', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:miete_anteilig' is distinct from to_jsonb('an'::text);
-- unterkunft:monat_garde · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:monat_garde', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:monat_garde' is distinct from to_jsonb('an'::text);
-- unterkunft:problem_keine_dublette · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:problem_keine_dublette', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:problem_keine_dublette' is distinct from to_jsonb('an'::text);
-- unterkunft:schreibrechte · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:schreibrechte', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:schreibrechte' is distinct from to_jsonb('an'::text);
-- unterkunft:tag_haus_fehlt_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:tag_haus_fehlt_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:tag_haus_fehlt_1123' is distinct from to_jsonb('an'::text);
-- unterkunft:zahlung_klaerung_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:zahlung_klaerung_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:zahlung_klaerung_1130' is distinct from to_jsonb('an'::text);
-- unterkunft:zahlung_monat_fallback · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:zahlung_monat_fallback', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:zahlung_monat_fallback' is distinct from to_jsonb('an'::text);
-- unterkunft:zwei_klicks_ein_eintrag_1123 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:zwei_klicks_ein_eintrag_1123', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:zwei_klicks_ein_eintrag_1123' is distinct from to_jsonb('an'::text);
-- unterweisung:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterweisung:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterweisung:fristen_server' is distinct from to_jsonb('an'::text);
-- unterweisung:nur_eigene · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterweisung:nur_eigene', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterweisung:nur_eigene' is distinct from to_jsonb('an'::text);
-- urlaub:nicht_negativ_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('urlaub:nicht_negativ_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'urlaub:nicht_negativ_1201' is distinct from to_jsonb('an'::text);
-- v2:boot_auto_neu_laden · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('v2:boot_auto_neu_laden', to_jsonb('an'::text)) where key = 'read_from' and value -> 'v2:boot_auto_neu_laden' is distinct from to_jsonb('an'::text);
-- v2:outbox_idb · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('v2:outbox_idb', to_jsonb('an'::text)) where key = 'read_from' and value -> 'v2:outbox_idb' is distinct from to_jsonb('an'::text);
-- v2:schreib_quittung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('v2:schreib_quittung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'v2:schreib_quittung' is distinct from to_jsonb('an'::text);
-- verlauf.ein_lesen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verlauf.ein_lesen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verlauf.ein_lesen' is distinct from to_jsonb('an'::text);
-- verlauf:antraege_wie_bildschirm · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verlauf:antraege_wie_bildschirm', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verlauf:antraege_wie_bildschirm' is distinct from to_jsonb('an'::text);
-- verlauf:austritt_satz_maske · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verlauf:austritt_satz_maske', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verlauf:austritt_satz_maske' is distinct from to_jsonb('an'::text);
-- verlauf:ganz · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verlauf:ganz', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verlauf:ganz' is distinct from to_jsonb('an'::text);
-- vernetzung:admin_tuer_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:admin_tuer_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:admin_tuer_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:auto_max_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:auto_max_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:auto_max_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:autonomie_beleg_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:autonomie_beleg_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:autonomie_beleg_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:entwurf_objekt_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:entwurf_objekt_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:entwurf_objekt_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:ereignis_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:ereignis_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:ereignis_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:frist_einheit_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:frist_einheit_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:frist_einheit_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:ich_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:ich_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:ich_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:kette_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:kette_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:kette_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:leser_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:leser_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:leser_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_geld_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_geld_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_geld_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_komm_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_komm_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_komm_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_ln_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_ln_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_ln_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_netz_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_netz_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_netz_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_notation_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_notation_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_notation_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_plan_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_plan_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_plan_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_res_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_res_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_res_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_terrain_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_terrain_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_terrain_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:luecken_verw_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:luecken_verw_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:luecken_verw_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:pont_1218 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:pont_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:pont_1218' is distinct from to_jsonb('an'::text);
-- vernetzung:schutz_regler_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:schutz_regler_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:schutz_regler_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_geld_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_geld_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_geld_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_komm_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_komm_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_komm_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_ln_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_ln_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_ln_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_netz_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_netz_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_netz_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_notation_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_notation_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_notation_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_plan_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_plan_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_plan_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_res_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_res_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_res_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_terrain_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_terrain_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_terrain_1217' is distinct from to_jsonb('an'::text);
-- vernetzung:wirkung_verw_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:wirkung_verw_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:wirkung_verw_1217' is distinct from to_jsonb('an'::text);
-- verwaltung:ablauf_j7_hoch · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:ablauf_j7_hoch', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:ablauf_j7_hoch' is distinct from to_jsonb('an'::text);
-- verwaltung:av02_bestandsschutz_erneuerung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:av02_bestandsschutz_erneuerung', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'verwaltung:av02_bestandsschutz_erneuerung' is distinct from to_jsonb('ein'::text);
-- verwaltung:av17_schulung_monat_zu · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:av17_schulung_monat_zu', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'verwaltung:av17_schulung_monat_zu' is distinct from to_jsonb('ein'::text);
-- verwaltung:lesefehler_nicht_planbar · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:lesefehler_nicht_planbar', to_jsonb('ein'::text)) where key = 'read_from' and value -> 'verwaltung:lesefehler_nicht_planbar' is distinct from to_jsonb('ein'::text);
-- verwaltung:medizin_name_bewahren · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:medizin_name_bewahren', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:medizin_name_bewahren' is distinct from to_jsonb('an'::text);
-- verwaltung:nicht_planbar_rueckzug_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:nicht_planbar_rueckzug_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:nicht_planbar_rueckzug_1204' is distinct from to_jsonb('an'::text);
-- verwaltung:onboarding_checkliste_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:onboarding_checkliste_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:onboarding_checkliste_1130' is distinct from to_jsonb('an'::text);
-- verwaltung:papierkorb_spur · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:papierkorb_spur', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:papierkorb_spur' is distinct from to_jsonb('an'::text);
-- verwaltung:pflicht_freigabe_glocke · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:pflicht_freigabe_glocke', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:pflicht_freigabe_glocke' is distinct from to_jsonb('an'::text);
-- verwaltung:plansperre_zelle_auf_stand_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:plansperre_zelle_auf_stand_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:plansperre_zelle_auf_stand_1119' is distinct from to_jsonb('an'::text);
-- verwaltung:pruefung_nach_aenderung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:pruefung_nach_aenderung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:pruefung_nach_aenderung' is distinct from to_jsonb('an'::text);
-- verwaltung:psa_zweite_lieferung · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:psa_zweite_lieferung', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:psa_zweite_lieferung' is distinct from to_jsonb('an'::text);
-- verwaltung:schulung_datum_pflicht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:schulung_datum_pflicht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:schulung_datum_pflicht' is distinct from to_jsonb('an'::text);
-- verwaltung:uk11_betten_gesperrt_1119 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:uk11_betten_gesperrt_1119', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:uk11_betten_gesperrt_1119' is distinct from to_jsonb('an'::text);
-- verwaltung:urlaub_saisie_fest · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:urlaub_saisie_fest', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:urlaub_saisie_fest' is distinct from to_jsonb('an'::text);
-- verwaltung:urlaub_unter_minimum · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('verwaltung:urlaub_unter_minimum', to_jsonb('an'::text)) where key = 'read_from' and value -> 'verwaltung:urlaub_unter_minimum' is distinct from to_jsonb('an'::text);
-- waechter:glocke_nur_mit_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('waechter:glocke_nur_mit_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'waechter:glocke_nur_mit_recht' is distinct from to_jsonb('an'::text);
-- waechter:glocken_recht · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('waechter:glocken_recht', to_jsonb('an'::text)) where key = 'read_from' and value -> 'waechter:glocken_recht' is distinct from to_jsonb('an'::text);
-- zahlfeld:illisible_zurueck · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zahlfeld:illisible_zurueck', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zahlfeld:illisible_zurueck' is distinct from to_jsonb('an'::text);
-- ze:sakra_rolle_knoepfe_aus · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ze:sakra_rolle_knoepfe_aus', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ze:sakra_rolle_knoepfe_aus' is distinct from to_jsonb('an'::text);
-- zeit:checkin_korrektur_glocke_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:checkin_korrektur_glocke_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:checkin_korrektur_glocke_1121' is distinct from to_jsonb('an'::text);
-- zeit:ist_bestreiten_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:ist_bestreiten_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:ist_bestreiten_1121' is distinct from to_jsonb('an'::text);
-- zeit:ist_hinweis_strikt · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:ist_hinweis_strikt', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:ist_hinweis_strikt' is distinct from to_jsonb('an'::text);
-- zeit:ist_person_zuordnen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:ist_person_zuordnen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:ist_person_zuordnen' is distinct from to_jsonb('an'::text);
-- zeit:lnw_pause_deklariert_1122 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:lnw_pause_deklariert_1122', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:lnw_pause_deklariert_1122' is distinct from to_jsonb('an'::text);
-- zeit:meldung_folge_1130 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:meldung_folge_1130', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:meldung_folge_1130' is distinct from to_jsonb('an'::text);
-- zeit:nachmeldung_reklamation · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:nachmeldung_reklamation', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:nachmeldung_reklamation' is distinct from to_jsonb('an'::text);
-- zeit:schicht_fahrt_nachtrag · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:schicht_fahrt_nachtrag', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:schicht_fahrt_nachtrag' is distinct from to_jsonb('an'::text);
-- zeit:zf_mineurs · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:zf_mineurs', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:zf_mineurs' is distinct from to_jsonb('an'::text);
-- zeitbefund:anwesen_folgt_person_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:anwesen_folgt_person_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:anwesen_folgt_person_1121' is distinct from to_jsonb('an'::text);
-- zeitbefund:durchfuehrung_erwartet_pflicht_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:durchfuehrung_erwartet_pflicht_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:durchfuehrung_erwartet_pflicht_1121' is distinct from to_jsonb('an'::text);
-- zeitbefund:ist_abweichung_glocke_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:ist_abweichung_glocke_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:ist_abweichung_glocke_1121' is distinct from to_jsonb('an'::text);
-- zeitbefund:ist_abweichung_ok_refus_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:ist_abweichung_ok_refus_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:ist_abweichung_ok_refus_1121' is distinct from to_jsonb('an'::text);
-- zeitbefund:ist_glocke_rueckwirkend_sammeln · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:ist_glocke_rueckwirkend_sammeln', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:ist_glocke_rueckwirkend_sammeln' is distinct from to_jsonb('an'::text);
-- zeitbefund:qualifiziert_glocke_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeitbefund:qualifiziert_glocke_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeitbefund:qualifiziert_glocke_1121' is distinct from to_jsonb('an'::text);
-- zeiten:ist_offen_bis_antwort · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeiten:ist_offen_bis_antwort', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeiten:ist_offen_bis_antwort' is distinct from to_jsonb('an'::text);
-- zwilling:ablaeufe_neu_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:ablaeufe_neu_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:ablaeufe_neu_1214' is distinct from to_jsonb('an'::text);
-- zwilling:ablauf_kontrolle_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:ablauf_kontrolle_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:ablauf_kontrolle_1213' is distinct from to_jsonb('an'::text);
-- zwilling:admin_voll_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:admin_voll_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:admin_voll_1205' is distinct from to_jsonb('an'::text);
-- zwilling:alle_sinne_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:alle_sinne_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:alle_sinne_1213' is distinct from to_jsonb('an'::text);
-- zwilling:bilanz_gemessen_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:bilanz_gemessen_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:bilanz_gemessen_1213' is distinct from to_jsonb('an'::text);
-- zwilling:cockpit_fuenf_offen_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:cockpit_fuenf_offen_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:cockpit_fuenf_offen_1214' is distinct from to_jsonb('an'::text);
-- zwilling:digzw_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:digzw_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:digzw_premium_1213' is distinct from to_jsonb('an'::text);
-- zwilling:eine_seite_rueckbau_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:eine_seite_rueckbau_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:eine_seite_rueckbau_1213' is distinct from to_jsonb('an'::text);
-- zwilling:eine_verteilung_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:eine_verteilung_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:eine_verteilung_1213' is distinct from to_jsonb('an'::text);
-- zwilling:einheitlich_ensemble_1217 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:einheitlich_ensemble_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:einheitlich_ensemble_1217' is distinct from to_jsonb('an'::text);
-- zwilling:eskalation_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:eskalation_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:eskalation_1204' is distinct from to_jsonb('an'::text);
-- zwilling:eskalation_verantwortung_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:eskalation_verantwortung_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:eskalation_verantwortung_1204' is distinct from to_jsonb('an'::text);
-- zwilling:f2b_fristen_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:f2b_fristen_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:f2b_fristen_1213' is distinct from to_jsonb('an'::text);
-- zwilling:fokus_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:fokus_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:fokus_premium_1213' is distinct from to_jsonb('an'::text);
-- zwilling:freigabe_vorab_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:freigabe_vorab_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:freigabe_vorab_1216' is distinct from to_jsonb('an'::text);
-- zwilling:fristen_portee_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:fristen_portee_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:fristen_portee_1213' is distinct from to_jsonb('an'::text);
-- zwilling:fristen_wirken_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:fristen_wirken_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:fristen_wirken_1213' is distinct from to_jsonb('an'::text);
-- zwilling:funktion_regler_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:funktion_regler_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:funktion_regler_1204' is distinct from to_jsonb('an'::text);
-- zwilling:gleichlauf_signal_weg_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:gleichlauf_signal_weg_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:gleichlauf_signal_weg_1204' is distinct from to_jsonb('an'::text);
-- zwilling:grenzen_l7_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:grenzen_l7_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:grenzen_l7_1213' is distinct from to_jsonb('an'::text);
-- zwilling:impakt_mehr_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:impakt_mehr_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:impakt_mehr_1213' is distinct from to_jsonb('an'::text);
-- zwilling:katalog_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:katalog_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:katalog_1204' is distinct from to_jsonb('an'::text);
-- zwilling:katalog_ueberall_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:katalog_ueberall_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:katalog_ueberall_1213' is distinct from to_jsonb('an'::text);
-- zwilling:kette_fusion_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:kette_fusion_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:kette_fusion_1204' is distinct from to_jsonb('an'::text);
-- zwilling:kette_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:kette_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:kette_premium_1213' is distinct from to_jsonb('an'::text);
-- zwilling:leitstand_1201 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:leitstand_1201', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:leitstand_1201' is distinct from to_jsonb('an'::text);
-- zwilling:leitstand_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:leitstand_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:leitstand_premium_1213' is distinct from to_jsonb('an'::text);
-- zwilling:leitstand_reste_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:leitstand_reste_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:leitstand_reste_1214' is distinct from to_jsonb('an'::text);
-- zwilling:lernen_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:lernen_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:lernen_1203' is distinct from to_jsonb('an'::text);
-- zwilling:lernen_komplett_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:lernen_komplett_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:lernen_komplett_1204' is distinct from to_jsonb('an'::text);
-- zwilling:ma_erweitert_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:ma_erweitert_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:ma_erweitert_1208' is distinct from to_jsonb('an'::text);
-- zwilling:material_lehren_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:material_lehren_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:material_lehren_1213' is distinct from to_jsonb('an'::text);
-- zwilling:material_objekt_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:material_objekt_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:material_objekt_1213' is distinct from to_jsonb('an'::text);
-- zwilling:material_warum_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:material_warum_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:material_warum_1213' is distinct from to_jsonb('an'::text);
-- zwilling:mein_fokus_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:mein_fokus_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:mein_fokus_1208' is distinct from to_jsonb('an'::text);
-- zwilling:mein_profil_schritte_1208 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:mein_profil_schritte_1208', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:mein_profil_schritte_1208' is distinct from to_jsonb('an'::text);
-- zwilling:mein_zwilling_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:mein_zwilling_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:mein_zwilling_1205' is distinct from to_jsonb('an'::text);
-- zwilling:mein_zwilling_ma_1205 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:mein_zwilling_ma_1205', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:mein_zwilling_ma_1205' is distinct from to_jsonb('an'::text);
-- zwilling:messung_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:messung_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:messung_1203' is distinct from to_jsonb('an'::text);
-- zwilling:messung_alles_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:messung_alles_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:messung_alles_1213' is distinct from to_jsonb('an'::text);
-- zwilling:modul_band_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:modul_band_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:modul_band_1213' is distinct from to_jsonb('an'::text);
-- zwilling:modul_verhalten_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:modul_verhalten_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:modul_verhalten_1213' is distinct from to_jsonb('an'::text);
-- zwilling:notation_im_rang_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:notation_im_rang_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:notation_im_rang_1213' is distinct from to_jsonb('an'::text);
-- zwilling:objekt_unterkunft_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:objekt_unterkunft_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:objekt_unterkunft_1213' is distinct from to_jsonb('an'::text);
-- zwilling:ort_im_rang_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:ort_im_rang_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:ort_im_rang_1213' is distinct from to_jsonb('an'::text);
-- zwilling:plan_wirkung_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:plan_wirkung_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:plan_wirkung_1213' is distinct from to_jsonb('an'::text);
-- zwilling:premium_ueberall_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:premium_ueberall_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:premium_ueberall_1213' is distinct from to_jsonb('an'::text);
-- zwilling:q3_konzept_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:q3_konzept_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:q3_konzept_1213' is distinct from to_jsonb('an'::text);
-- zwilling:q5_t7_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:q5_t7_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:q5_t7_1213' is distinct from to_jsonb('an'::text);
-- zwilling:q6_konzept_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:q6_konzept_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:q6_konzept_1213' is distinct from to_jsonb('an'::text);
-- zwilling:qv2_entlastung_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:qv2_entlastung_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:qv2_entlastung_1203' is distinct from to_jsonb('an'::text);
-- zwilling:raccord_36_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:raccord_36_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:raccord_36_1213' is distinct from to_jsonb('an'::text);
-- zwilling:raccord_7_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:raccord_7_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:raccord_7_1213' is distinct from to_jsonb('an'::text);
-- zwilling:regler_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:regler_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:regler_1213' is distinct from to_jsonb('an'::text);
-- zwilling:regler_eine_seite_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:regler_eine_seite_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:regler_eine_seite_1213' is distinct from to_jsonb('an'::text);
-- zwilling:regler_premium_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:regler_premium_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:regler_premium_1213' is distinct from to_jsonb('an'::text);
-- zwilling:regler_schnell_1216 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:regler_schnell_1216', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:regler_schnell_1216' is distinct from to_jsonb('an'::text);
-- zwilling:rejeu_reglage_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:rejeu_reglage_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:rejeu_reglage_1203' is distinct from to_jsonb('an'::text);
-- zwilling:schliessen_katalog_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:schliessen_katalog_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:schliessen_katalog_1213' is distinct from to_jsonb('an'::text);
-- zwilling:schritt_steuerung_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:schritt_steuerung_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:schritt_steuerung_1204' is distinct from to_jsonb('an'::text);
-- zwilling:signal_schwelle_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:signal_schwelle_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:signal_schwelle_1204' is distinct from to_jsonb('an'::text);
-- zwilling:steuerung_tempo_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:steuerung_tempo_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:steuerung_tempo_1204' is distinct from to_jsonb('an'::text);
-- zwilling:stundenkette_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:stundenkette_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:stundenkette_1213' is distinct from to_jsonb('an'::text);
-- zwilling:uploads_verbunden_1214 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:uploads_verbunden_1214', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:uploads_verbunden_1214' is distinct from to_jsonb('an'::text);
-- zwilling:verlauf_ehrlich_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:verlauf_ehrlich_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:verlauf_ehrlich_1213' is distinct from to_jsonb('an'::text);
-- zwilling:verteilung_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:verteilung_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:verteilung_1204' is distinct from to_jsonb('an'::text);
-- zwilling:verteilung_sofort_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:verteilung_sofort_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:verteilung_sofort_1213' is distinct from to_jsonb('an'::text);
-- zwilling:vorwoche_uebung_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:vorwoche_uebung_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:vorwoche_uebung_1213' is distinct from to_jsonb('an'::text);
-- zwilling:warum_erstes_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:warum_erstes_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:warum_erstes_1213' is distinct from to_jsonb('an'::text);
-- zwilling:was_waere_1203 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:was_waere_1203', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:was_waere_1203' is distinct from to_jsonb('an'::text);
-- zwilling:was_waere_komplett_1204 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:was_waere_komplett_1204', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:was_waere_komplett_1204' is distinct from to_jsonb('an'::text);
-- zwilling:was_waere_ueberall_1213 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zwilling:was_waere_ueberall_1213', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zwilling:was_waere_ueberall_1213' is distinct from to_jsonb('an'::text);
commit;
