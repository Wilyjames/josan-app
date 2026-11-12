\set ON_ERROR_STOP 1
begin;
\i $S/f35/20261111429930_smart_bilanz_lesen_recht.sql
\i $S/f35/20261111429940_vorschuss_abzug_monat_garde.sql
\i $S/f35/20261111429941_sonstige_antraege_tabelle_garde.sql
\i $S/f35/20261111429960_still_ergaenzt_sagen.sql
\i $S/f35/20261112402120_t20_verlauf_archiv_tabelle.sql
\i $S/f35/20261112402140_t40_ks_schaetzung_glocke_server.sql
\i $S/f35/20261112402150_t41_ln_signatur_konto.sql
\i $S/f35/20261112402160_t23_edge_drossel_admin_konfig.sql
\i $S/f35/20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql
\i $S/f35/20261112402190_t26_wirtschaftsregeln_lesen_statistik.sql
\i $S/f35/20261112418430_conf2_stellvertretend_ad5_garde.sql
\i $S/f35/20261112418440_t11_chat_nach_abschluss.sql
\i $S/f35/20261112418500_komm_zuruecknehmen_nur_autor.sql
\i $S/f35/20261112418510_t08_fuhrpark_protokoll_datum.sql
\i $S/f35/20261112418520_ba09_umbenennen_warueck_verwaltung.sql
\i $S/f35/20261112418530_material_ma_verlust_melden.sql
\i $S/f35/20261112418540_s_chantier_foto_eigen_schalter.sql
\i $S/f35/20261112418550_s_chantier_ln_idempotenz_je_ln.sql
\i $S/f35/20261112418560_s_chantier_ln_anfrage_empfaenger_schalter.sql
\i $S/f35/20261112418570_itfails_c2_ln_policies_vorab.sql
\i $S/f35/20261112418580_itfails_c2_app_state_gardes_schalter.sql
\i $S/f35/20261112418590_itfails_c2_kvs_ist_occupant.sql
\i $S/f35/20261112418600_s_chantier_datei_segment_zeilen.sql
\i $S/f35/20261112418610_s_chantier_ln_gf_pruefen_schalter.sql
\i $S/f35/20261112418620_itfails_c2_projekt_loeschen_nur_mit_nachtrag.sql
\i $S/f35/20261112420100_smart_konto_ablage.sql
\i $S/f35/20261112420200_audit_probe_ablage.sql
\i $S/f35/20261112420300_smart_relais.sql
\i $S/f35/20261112420400_smart_dauerauftrag_server.sql
\i $S/f35/20261112420500_josan_rueckmeldung.sql
\i $S/f35/20261112431130_m2_t14_plan_monat_zu_server.sql
\i $S/f35/20261112431140_p046_pruefung_nach_aenderung_serveur.sql
\i $S/f35/20261112431150_m2_kraftstoff_wochenarchiv.sql
\i $S/f35/20261112431170_m2_t21_archivierte_woche_schreibschutz.sql
\i $S/f35/20261112431180_antraege_eigene_ohne_ansicht.sql
\i $S/f35/20261112431240_m2_glocke_kraftstoff_geld_buero.sql
\i $S/f35/20261112431300_t25_deleted_at_lesbar_lot1.sql
\i $S/f35/20261112431310_t25_wiederherstellung_spalten_benannt.sql
\i $S/f35/20261112431330_m2_kraftstoff_motiv_pflicht.sql
select 'AVANT', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
\i $S/fx/20261112431350_m2_verlauf_lohn_verdeckt.sql
\i $S/m418650v2.sql
\i $S/m431410-proposition.sql
select 'POSE', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}' where key='read_from';
select 'L_AN', left(public.verlauf_lohn_maske_anwenden(),30);
select 'L_AN', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
select 'PART', public.event_log_partition_anlegen(date '2028-05-01');
select 'PPOL', string_agg(policyname, ',' order by policyname) from pg_policies where tablename='event_log_2028_05';
update public.app_config set value = value || '{"verlauf:antraege_wie_bildschirm":"an"}' where key='read_from';
select 'A_AN', left(public.verlauf_antraege_anwenden(),20);
select 'LA_AN', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key='read_from';
select 'L_AUS', left(public.verlauf_lohn_maske_anwenden(),20);
select 'A_seule', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
update public.app_config set value = value - 'verlauf:antraege_wie_bildschirm' where key='read_from';
select 'A_AUS', left(public.verlauf_antraege_anwenden(),20);
select 'RETOUR', left(md5(prosrc),8) from pg_proc where proname='event_log_partition_anlegen';
rollback;
