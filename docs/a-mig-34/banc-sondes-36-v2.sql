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
\i $S/m431340k.sql
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'ln_neu_zuordnen(uuid,uuid,text)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'ln_pruefen(uuid,boolean,uuid,text,text)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'ln_zeitraum_zuordnen(uuid,date,date,text)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'ln_zuordnung_bestaetigen(uuid,text)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'ln_zuordnung_manuell(uuid,uuid,date,date,text)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
do $c$ declare d text; b text; begin select pg_get_functiondef(p.oid), p.prosrc into d, b from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.oid::regprocedure::text = 'event_log_partition_anlegen(date)'; execute replace(d, b, replace(b, E'\n', E'\r\n')); end $c$;
\i $S/fin/sondes-36-v2.sql
\o /dev/null
select 'F', p.oid::regprocedure::text, md5(p.prosrc), coalesce(array_to_string(p.proacl,','),'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' union all select 'T', c.relname||'.'||t.tgname, md5(pg_get_triggerdef(t.oid)), '' from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal union all select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl,','),'') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r';
\o
\echo POSE 418460
\i $S/f36/20261112418460_t01_arbeitsunfall_verbandbuch.sql
\echo POSE 418470
\i $S/f36/20261112418470_t48_bautagebuch_eintrag.sql
\echo POSE 418640
\i $S/f36/20261112418640_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql
\echo POSE 431350
\i $S/f36/20261112431350_m2_verlauf_lohn_verdeckt.sql
\echo POSE 431410
\i $S/f36/20261112431410_verlauf_lohn_maske_anwenden_crlf.sql
\echo POSE 418650
\i $S/f36/20261112418650_m2_verlauf_antraege_wie_bildschirm.sql
\echo POSE 420600
\i $S/f36/20261112420600_smart_ki_schalter.sql
\echo POSE 420800
\i $S/f36/20261112420800_smart_konto_pt409.sql
\echo POSE 431400
\i $S/f36/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql
\echo POSE 431420
\i $S/f36/20261112431420_m2_dokumente_ketten_einmal_vorher.sql
\echo POSE 432100
\i $S/f36/20261112432100_ln_ordre_umlauf_natur.sql
\echo POSE 432110
\i $S/f36/20261112432110_ln_ordre_w6_porte_ln.sql
insert into supabase_migrations.schema_migrations(version) values ('20261112418460'), ('20261112418470'), ('20261112418640'), ('20261112431350'), ('20261112431410'), ('20261112418650'), ('20261112420600'), ('20261112420800'), ('20261112431400'), ('20261112431420'), ('20261112432100'), ('20261112432110');
\i $S/fin/sondes-36-v2.sql
\o /dev/null
select 'F', p.oid::regprocedure::text, md5(p.prosrc), coalesce(array_to_string(p.proacl,','),'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' union all select 'T', c.relname||'.'||t.tgname, md5(pg_get_triggerdef(t.oid)), '' from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal union all select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl,','),'') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r';
\o
select 'APP', count(*) from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal;
rollback;
