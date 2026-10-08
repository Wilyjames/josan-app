-- ============================================================================
--  WORTLAUT 477 (08.10.2026) : LE REGISTRE DES MIGRATIONS CESSE DE MENTIR,
--  ET IL DIT QUI A ECRIT CHAQUE LIGNE.
--
--  « tu doisaussi untersuchen le systeme de notification...et les migration si
--  tout es ok sinon tu les verbessern et les optimise » (Wilfrid, CEO, 08.10.2026)
--
--  CE QUI A ETE MESURE LE 08.10.2026, EN LECTURE SEULE. Le depot porte 117
--  migrations jusqu a 20261007050000. Le registre supabase_migrations.
--  schema_migrations en connait 77 en production et 103 au staging. La garde
--  scripts/v10/balayage/migrations-wache.mjs, qui juge par l EFFET, rend dans
--  les deux mondes : 0 JAMAIS POSEE, 0 PARTIELLE ; 37 POSEES HORS REGISTRE en
--  production, 11 au staging ; et 3 migrations de lignes (20260929001000,
--  003000, 005000) que le catalogue ne voit pas, mesurees a part par leur
--  postcondition : presence en classe betrieb, les ausgetretene marques, aucun
--  doublon de semence vivant, dans les deux mondes. Toutes les 117 sont donc
--  POSEES dans les deux mondes ; 40 manquent au registre de la production,
--  14 a celui du staging.
--
--  LA DECISION 7 DU 01.10 ET CE QUI LA REMPLACE (clause 456, tranche selon la
--  recommandation de l agent, inscrit au rapport). La decision 7 refusait
--  d inscrire ces lignes a la main parce qu une ligne du registre se lisait
--  « la chaine officielle a pose ceci ». Le Wortlaut 477 demande un registre
--  qui ne mente plus. Les deux se tiennent ensemble si la ligne dit d ou elle
--  vient : chaque ligne inscrite ici porte, dans sa colonne statements, la
--  marque « W477 nachgetragen », la date et la raison. Une ligne de la chaine
--  n a pas cette marque ; une ligne rattrapee l a. La distinction que la
--  decision 7 voulait garder reste lisible par une requete, et le registre ne
--  tait plus aucune migration posee.
--
--  LA GARDE DE CE FICHIER. Il refuse de s appliquer a un monde ou les objets
--  des migrations les plus recentes ne repondent pas (une base neuve, un monde
--  en retard) : il n inscrit jamais une version sur la foi de son seul numero.
--  on conflict (version) do nothing : une ligne deja la n est jamais touchee.
--
--  REJOUABLE : oui, la seconde fois il n inscrit rien.
--  RETOUR : delete des seules lignes marquees, voir
--  docs/AUTOPILOT/MIGRATION-477/retour/20261008120000-retour.sql
-- ============================================================================

do $$
declare
  n int;
begin
  -- Les objets des dernieres migrations du depot doivent repondre.
  select count(*) into n from pg_class
   where relnamespace = 'public'::regnamespace
     and relname in ('dokumentkatalog', 'dokumentregister', 'dokumentregister_zeiger',
                     'zeitbefunde', 'ausgangsdokumente', 'akten');
  if n <> 6 then
    raise exception 'W477 registre : % table(s) sur 6 des migrations du 29.09 au 01.10 repondent ; rien n est inscrit', n;
  end if;
  if not exists (select 1 from public.role_permissions
                  where rolle = 'administrator' and permission = 'woerterbuch.write') then
    raise exception 'W477 registre : 20261007050000 ne repond pas (woerterbuch.write absent) ; rien n est inscrit';
  end if;
  if not exists (select 1 from public.tabellen_klassen where tabelle = 'presence' and klasse = 'betrieb') then
    raise exception 'W477 registre : 20260929001000 ne repond pas (presence n est pas betrieb) ; rien n est inscrit';
  end if;
  if to_regprocedure('public.als_array(jsonb)') is null then
    raise exception 'W477 registre : 20260912135000 ne repond pas (als_array absente) ; rien n est inscrit';
  end if;
end $$;

insert into supabase_migrations.schema_migrations (version, name, statements)
select v.version, v.name,
       array['-- W477 nachgetragen am 08.10.2026 : Wirkung im Schema gemessen (migrations-wache, 0 nie gesetzt, 0 teilweise), nicht von der Kette gesetzt']
  from (values
    ('20260717000000', 'baseline_dev'),
    ('20260717000001', 'enums'),
    ('20260717000002', 'tables_kern'),
    ('20260717000003', 'event_log'),
    ('20260717000004', 'triggers_planung'),
    ('20260717000005', 'rls'),
    ('20260717100000', 'p2_notifications_tables'),
    ('20260717100001', 'p2_bestaetigung_rpcs'),
    ('20260717100002', 'p2_notification_triggers'),
    ('20260717200000', 'p3_fuhrpark_dateien'),
    ('20260717200001', 'p3_kraftstoff_tables'),
    ('20260717200002', 'p3_kraftstoff_rpcs'),
    ('20260717300000', 'p4_ln_re_tables'),
    ('20260717300001', 'p4_ln_re_rpcs'),
    ('20260717300002', 'p4_ln_re_triggers'),
    ('20260717350000', 'p4korr_ln_zeitraum'),
    ('20260717360000', 'ln_rechnung_zeitraum'),
    ('20260718400000', 'p5_dokumente_kosten_notation_todos'),
    ('20260718500000', 'p6_chat_schicht'),
    ('20260718700000', 'p7_statistik_rentabilitaet'),
    ('20260718990000', 'seed_config'),
    ('20260718991000', 'auth_hook_user_role'),
    ('20260719000000', 'p8_profiles_droles'),
    ('20260724100000', 'p9a_notifications_ziel_quelle'),
    ('20260724110000', 'p9b_realtime_publikation'),
    ('20260724120000', 'p9c_profiles_rolle_v1_v2'),
    ('20260724130000', 'p9d_fuhrpark_dokumente'),
    ('20260724140000', 'p9e_flip_chat_tables'),
    ('20260724150000', 'p9f_auth_hook_rls_zugriff'),
    ('20260724160000', 'p9g_jwt_multi_rollen'),
    ('20260724170000', 'p9h_spaltenrechte_multi_rollen'),
    ('20260724180000', 'p9i_rolle_v2_automatisch'),
    ('20260724190000', 'p9j_flip_planung_kraftstoff'),
    ('20260724200000', 'p9k_ln_v2kv_sidecar'),
    ('20260724210000', 'p9l_ln_zustaendigkeit'),
    ('20260724220000', 'p9m_pruefung_sakra_regel'),
    ('20260724230000', 'p9n_rollback_lesequelle_kv'),
    ('20260724240000', 'p9o_pruefung_rollback'),
    ('20260724250000', 'p9p_rollback_funktionen'),
    ('20260806000000', 'app_state_version_cas'),
    ('20260807000000', 'app_state_rls'),
    ('20260809000000', 'rolle_unterkunft_fg_pm'),
    ('20260809000100', 'rolle_zuordnung_drei_neue'),
    ('20260813120000', 'app_state_lohn_rollen'),
    ('20260827120000', 'anon_grants_widerrufen'),
    ('20260827140000', 'anon_execute_widerrufen'),
    ('20260828070000', 'n370_lohnsaetze_geburt'),
    ('20260828100000', 'n389_rolle_folgt_drole'),
    ('20260828110000', 'n388_geisterpolicy_authenticated_all'),
    ('20260828120000', 'n370_lohnsaetze_geste4_blob_raeumen'),
    ('20260902140000', 'n403_personalakte'),
    ('20260902180000', 'n403_suite_schreibrecht'),
    ('20260902190000', 'q23_lohn_lesen_einsatzleitung'),
    ('20260903031700', 'rolle_aus_drole_drei_profile'),
    ('20260903090000', 'q13_drei_profile_rechte'),
    ('20260903091000', 'q15_lohnsatz_select'),
    ('20260903092000', 'renvoi26_kosten_zuordnung_manuell_text'),
    ('20260904120000', 'r7_kosten_zuordnung_zuruecksetzen'),
    ('20260905093000', 's35_dokumentregel_serverseitig'),
    ('20260905130000', 's37_sonstiger_antrag_typ_sonstige'),
    ('20260905150000', 'e20_noten_vorschlag_vor_der_note'),
    ('20260906235500', 'admin_speicher_statistik'),
    ('20260907100000', 'dokument_kategorie_aufenthalt_arbeit'),
    ('20260911100000', 'pruefungsschein_pro_funktion'),
    ('20260912070000', 'audit_rls_zwei_tische_und_authenticated'),
    ('20260912120000', 'chat_eine_zeile_je_nachricht'),
    ('20260912130000', 'demo_praefix_umgeht_lohn_und_personal_nicht_mehr'),
    ('20260912135000', 'reprise_hilfen_als_array_und_objekt'),
    ('20260912140000', 'm1_planung_schichten_eigene_tabellen'),
    ('20260912150000', 'v10_material_durchfuehrung_tische'),
    ('20260912160000', 'ln_und_rechnungen_prozesstabellen'),
    ('20260912170000', 'lohn_buero_prozesstabellen'),
    ('20260912180000', 'kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile'),
    ('20260912190000', 'unterkunft_fahrgemeinschaft_tabellen'),
    ('20260912200000', 'chat_notif_dateien_je_zeile'),
    ('20260912210000', 'verwaltung_personal_notation_prozesstabellen'),
    ('20260912220000', 'projekte_statistik_doku_tabellen'),
    ('20260912230000', 'j1_journale_und_audits'),
    ('20260912240000', 'geo_route_und_anzeige_je_zeile'),
    ('20260912250000', 'fuenf_tische_ohne_politik_werden_geschlossen'),
    ('20260912260000', 'die_uebernahme_gehoert_nicht_den_benutzern'),
    ('20260912270000', 'k1_tabellenklassen_und_bestand'),
    ('20260912280000', 'k2_divergenzmarke'),
    ('20260912290000', 'k3_sicherung_der_tabellen'),
    ('20260912300000', 'eine_baustelle_ist_ihr_name'),
    ('20260912310000', 'zwei_tische_wechseln_die_klasse'),
    ('20260912320000', 'k4b_die_gesten_erreichen_den_browser'),
    ('20260912330000', 'k4_werksreset_erreicht_die_tabellen'),
    ('20260912340000', 'k4c_die_zwei_neuen_tische_bekommen_ihre_klasse'),
    ('20260912350000', 'k5_abschluesse_folgen_ihrer_materie'),
    ('20260912360000', 'k6_die_kaskade_erreicht_die_tabellen'),
    ('20260912370000', 'k4d_der_werksreset_zerstoert_nicht_was_er_schuetzen_soll'),
    ('20260912380000', 'k3b_die_wiederherstellung_zerstoert_auch_nichts'),
    ('20260912390000', 'k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind'),
    ('20260912400000', 'k6c_die_kaskade_konnte_die_tabellen_nie_erreichen'),
    ('20260913100000', 'jeder_sieht_seine_eigene_unterweisung'),
    ('20260913110000', 'nur_der_master_setzt_den_hausstandard'),
    ('20260913160000', 'statistiker_projektmanager_lohn_select'),
    ('20260913170000', 'die_vierzehn_prozesstabellen_bekommen_ihre_klasse'),
    ('20260924070000', 'lohnklaerung_antwort_der_einsatzleitung'),
    ('20260924100000', 'jeder_sieht_seine_eigene_lohnabrechnung'),
    ('20260925090000', 'push_kette_zustellung'),
    ('20260925090100', 'push_kette_die_uhr'),
    ('20260929001000', 'presence_ist_ein_antrag_klasse_betrieb'),
    ('20260929002000', 'akten_tabelle_und_klasse'),
    ('20260929003000', 'zehn_ausgetretene_in_der_mitarbeitertabelle'),
    ('20260929004000', 'mitarbeiter_traegt_die_ganze_fiche'),
    ('20260929005000', 'seed_doppel_nach_dem_deversement'),
    ('20260929010000', 'ausgangsdokumente_tabelle_und_klasse'),
    ('20260929011000', 'zeitbefunde_tabelle_und_klasse'),
    ('20260930120000', 'ln_postfach_abschluesse'),
    ('20261001010000', 'dokumentregister_tabellen_und_klassen'),
    ('20261001120000', 'qm1_rolle_qualitaetsmanagement'),
    ('20261001120100', 'qm1_rolle_aus_drole_qualitaetsmanagement'),
    ('20261001120200', 'qm1_lohn_lesen_qualitaetsmanagement'),
    ('20261001180000', 'dokumentkatalog_tabelle_und_klasse'),
    ('20261007050000', 'woerterbuch_der_maison_nur_administrator')
  ) as v(version, name)
on conflict (version) do nothing;
