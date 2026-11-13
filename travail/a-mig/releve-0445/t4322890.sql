\set ON_ERROR_STOP 1
begin;
select 'AV', p.oid::regprocedure, md5(prosrc), prosecdef, proconfig, proacl from pg_proc p where proname in ('buero_monat_offen','buero_freigabe_frei','smart_relais_beantworten','smart_relais_lage','smart_relais_stellen','smart_relais_mein_profil') order by 2::text collate "C";
\i 20261113432280_a2_buero_alter_monat_sperre.sql
\i 20261113432290_a2_smart_relais_zweitprofile.sql
\i 20261113432280_a2_buero_alter_monat_sperre.sql
\i 20261113432290_a2_smart_relais_zweitprofile.sql
select 'AP', p.oid::regprocedure, md5(prosrc), prosecdef, proconfig, proacl from pg_proc p where proname in ('buero_monat_offen','buero_freigabe_frei','smart_relais_beantworten','smart_relais_lage','smart_relais_stellen','smart_relais_mein_profil','buero_alter_monat_sperre_an','smart_relais_meine_profile') order by 2::text collate "C";
rollback;
