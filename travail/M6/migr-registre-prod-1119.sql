-- Inscription des migrations posées en SQL direct depuis le 17.11 — monde : production
-- Préparé le 19.11.2026. NON exécuté. À exécuter par M6 avec sql-mondes production.
-- Seules les migrations classées APPLIQUÉES (preuve : rapport.md) sont listées : 21.
-- Clé de la table : schema_migrations_pkey = PRIMARY KEY (version).
-- statements = null et name = nom du fichier sans version ni .sql : comme les 468 lignes
-- inscrites depuis 20261106120000 dans ce monde.
-- Avant : max(version) = 20261116140100, 1046 lignes. Après attendu : max = 20261119141500, 1067 lignes.
begin;
insert into supabase_migrations.schema_migrations (version, name, statements) values
  ('20261117100000', 'a2_ln_versionen_marke_lohn', null),
  ('20261117110000', 'c15_e19_01_chat_abteilung_schreiben', null),
  ('20261118090000', 'antraege_motiv_nur_entscheider', null),
  ('20261118100000', 'hotfix_team_alle_glocke_intern', null),
  ('20261118110000', 'hotfix_team_gruppe_glocke_intern', null),
  ('20261118120000', 'hotfix_team_glocke_an_konto', null),
  ('20261118130000', 'hotfix_team_glocke_ziel_tab', null),
  ('20261118140000', 'lohn_monat_zu_conf2_durchfuehrung', null),
  ('20261118140500', 'lohn_monat_zuweisung_garde_induit', null),
  ('20261118140600', 'lohn_monat_zu_sonde_angleichen', null),
  ('20261118150000', 'lohn_sakra_zeitbefunde_server', null),
  ('20261118150100', 'lohn_sakra_zeitbefunde_tempo', null),
  ('20261118150200', 'lohn_sakra_zb_korrektur', null),
  ('20261118150300', 'lohn_sakra_zb_ma_id', null),
  ('20261118150400', 'lohn_zb_fremd_schreiben', null),
  ('20261118160000', 'lohn_monat_zu_antraege', null),
  ('20261119100100', 'p60b_buero_ma_eigene_tage', null),
  ('20261119100900', 'kraftstoff_tag_absage_grund', null),
  ('20261119120000', 'zb_team_nur_sakra', null),
  ('20261119130000', 'zb_team_nur_sakra_schalter', null),
  ('20261119141500', 'hf_conf2_maid_schreiben', null)
on conflict (version) do nothing;
commit;

-- Contrôle (lecture) :
select count(*) as lignes, max(version) as derniere,
       count(*) filter (where version > '20261116140100') as neuves
  from supabase_migrations.schema_migrations;
