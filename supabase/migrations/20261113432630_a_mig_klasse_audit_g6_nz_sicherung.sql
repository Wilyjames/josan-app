-- =============================================================================
-- 20261113432630 — CLASSE de public.audit_g6_nz_sicherung_20261104 (A.mig, 13.11.2026, train 38).
-- CONSTAT : sonde APRÈS du 37 en prod (M4, 13.11 16:35Z), SANS_CLASSE = 1 : cette table,
--  posée en prod SANS migration (hygiène H6, 20261106150300 l.10), n'a pas de ligne dans
--  tabellen_klassen ; la sortie d'usine refuse une table sans classe.
-- WAS : une ligne 'system', comme les autres sauvegardes d'audit (audit_q14c_sicherung,
--  audit_b_konv_woche_tag_alt, audit_g3b_versionen_zukunft_backup). Système = se garde.
-- FORME : insert simple (le lecteur du catalogue des bancs lit cette forme ; v2, ba-24 …7vz7).
--  Dans un monde SANS la table (staging, PGlite), la ligne est inerte : tout lecteur
--  dynamique du catalogue ne prend que 'betrieb'/'gemischt' (k1, k3, k4, k4b, k4d) et/ou
--  vérifie la table dans pg_class ; 'system' n'y entre jamais.
-- Rien n'est supprimé, aucun droit ne change, aucune donnée lue. Rejouable.
-- ROLLBACK : aucun DELETE ; une classe se change par une migration neuve.
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_g6_nz_sicherung_20261104', 'system', 'Audit G6 04.11.2026 : sauvegarde posee en prod sans migration (hygiene H6, 20261106150300). Systeme, se garde.', null)
on conflict (tabelle) do nothing;
