-- =============================================================================
-- 27.10.2026 · STUNDENKONTO NACH VERTRAG — le droit de régler les heures
-- hebdomadaires du contrat, par Mitarbeiter, avec « gültig ab ».
--
-- Décision du propriétaire : « tout se fait selon le contrat du mitarbeiter…
-- ce réglage est à laisser au Lohnmanager ». Le droit est NOMMÉ pour la
-- Rechte-Einheit (W4) : 'lohn.vertragsstunden_pflegen'. La saat reprend 1:1
-- qui écrit aujourd'hui (useSchreibWache("lohn", …) — schreiben.lohn) :
-- administrator, geschaeftsfuehrung, lohn. Personne ne gagne ni ne perd rien.
--
-- Seulement la saat : à partir de fix/w4-rechte (trigger
-- trg_rechte_katalog_nachziehen) la permission entre d'elle-même dans
-- rechte_katalog et devient réglable dans l'app.
--
-- ROLLBACK : retirer les trois lignes (permission = 'lohn.vertragsstunden_pflegen')
--   — elles n'existaient pas avant cette migration.
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('administrator', 'lohn.vertragsstunden_pflegen'),
  ('geschaeftsfuehrung', 'lohn.vertragsstunden_pflegen'),
  ('lohn', 'lohn.vertragsstunden_pflegen')
on conflict do nothing;
