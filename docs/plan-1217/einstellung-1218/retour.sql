-- EINSTELLUNG 1218 — RETOUR de tous les lots (retire les clés ; absente = AUS). NON APPLIQUÉ.
-- Attention : retire aussi une clé qui était déjà AN avant le lot ; ne lancer que les lignes du lot à défaire.
begin;
update public.app_config set value = value - 'hotfix:chiffres_c5_1217' where key = 'read_from';
update public.app_config set value = value - 'hotfix:signal_trous_1217' where key = 'read_from';
update public.app_config set value = value - 'bestaetigung:erinnerung_ep_server' where key = 'read_from';
update public.app_config set value = value - 'bestaetigung:zellname_fiche_1121' where key = 'read_from';
update public.app_config set value = value - 'd8:arbzg_zeilen' where key = 'read_from';
update public.app_config set value = value - 'dokumente:fristen_server' where key = 'read_from';
update public.app_config set value = value - 'ln:unterschrift_server' where key = 'read_from';
update public.app_config set value = value - 'unterkunft:fristen_server' where key = 'read_from';
update public.app_config set value = value - 'unterweisung:fristen_server' where key = 'read_from';
update public.app_config set value = value - 'vernetzung:pont_1218' where key = 'read_from';
update public.app_config set value = value - 'zeit:zf_mineurs' where key = 'read_from';
update public.app_config set value = value - 'concept:v2_signal_zustaende_1218' where key = 'read_from';
update public.app_config set value = value - 'concept:v2_ueberwachung_1218' where key = 'read_from';
update public.app_config set value = value - 'fix:leser_akteur_1218' where key = 'read_from';
update public.app_config set value = value - 'fix:material_gsmr_1218' where key = 'read_from';
update public.app_config set value = value - 'planspiel:jumeau_live_1218' where key = 'read_from';
update public.app_config set value = value - 'planspiel:pupitre_1217' where key = 'read_from';
update public.app_config set value = value - 'planspiel:pupitre_motor_1217' where key = 'read_from';
update public.app_config set value = value - 'planspiel:pupitre_regeln_1217' where key = 'read_from';
update public.app_config set value = value - 'planspiel:pupitre_stopp_1217' where key = 'read_from';
commit;
