-- =============================================================================
-- r33 · 27.10.2026 — DOKUMENTATION : QUI RÈGLE LES SEUILS, PAR UN DROIT NOMMÉ.
-- =============================================================================
-- Coordination (décision d, Etappe 1) : les seuils de la Dokumentation
-- (DokumentationBereich REGELT_SCHWELLEN, dokumentationRepository
-- .regelnSpeichern) étaient tenus par une liste écrite dans le code
-- (["master","chefin"]), hors de role_permissions. Le droit est désormais
-- NOMMÉ : 'sonder.doku_schwellen'. La saat reprend 1:1 les porteurs
-- d'aujourd'hui — administrator et geschaeftsfuehrung : personne ne gagne ni
-- ne perd rien. Pas de couplage menu (absent de MODUL_KARTE) : il se règle
-- dans « ALLE RECHTE ».
--
-- Rejouable (on conflict do nothing).
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'sonder.doku_schwellen';
--   delete from public.rechte_katalog where recht = 'sonder.doku_schwellen';
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('sonder.doku_schwellen', 'sonder', 'Protokoll', 'Dokumentation: Schwellen regeln',
   'Stellt die Schwellen der Dokumentation ein (ab wann eine Abweichung im Buch erscheint).',
   array['master', 'chefin']::text[], array['master']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator', 'sonder.doku_schwellen'),
  ('geschaeftsfuehrung', 'sonder.doku_schwellen')
on conflict do nothing;
