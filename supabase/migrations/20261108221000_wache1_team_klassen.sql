-- =============================================================================
-- LAUF 4 · B.ma2 · wache1 — RATTRAPAGE : LA CLASSE DE HUIT TABLES DU TEAM-CHAT
-- (07.11.2026, voie hotfix ; lot A dl9l ; avis ptyk de C.aud-droits ; plage A
-- 20261108220000-221999). Le banc wache1 (src/lib/__tests__/wache1-jede-tabelle-
-- sagt-ihre-klasse.test.js ①) nommait ces huit tables, créées après la
-- photographie de masse sans ligne dans tabellen_klassen : la sortie d'usine
-- les aurait refusées.
-- =============================================================================
-- QUOI : huit lignes dans tabellen_klassen, rien d'autre (aucune table, aucun
--  droit, aucune fonction touchés). quelle_key null partout (aucune n'est la
--  copie d'une clé KV). ordnung = profondeur des clés étrangères :
--   · referenz, 0 : team_einreichen_ziel, team_bauleitung_rollen (le paramétrage
--     des destinations d'« Einreichen ») ;
--   · betrieb, 1  : team_eingaenge (→ team_einreichen_ziel), team_alle_nachrichten,
--     team_anforderung ;
--   · betrieb, 2  : team_alle_gelesen (→ team_alle_nachrichten),
--     team_anforderung_empfaenger, team_anforderung_verlauf (→ team_anforderung).
--  Idempotente : on conflict (tabelle) do nothing — une classe déjà posée par
--  ailleurs n'est pas écrasée.
-- ROLLBACK :
--   delete from public.tabellen_klassen where tabelle in ('team_einreichen_ziel', 'team_bauleitung_rollen',
--     'team_eingaenge', 'team_alle_nachrichten', 'team_anforderung', 'team_alle_gelesen',
--     'team_anforderung_empfaenger', 'team_anforderung_verlauf');
-- Bancs : wache1 8/8, r34-kaskade-jede-tabelle-null, v10.die-wache-liest-auch-die-stummen-wirkungen.
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_einreichen_ziel', 'referenz',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : le paramétrage des destinations d « Einreichen » (Team T2-b). Se paramètre, reste à la sortie d usine.',
   null, 0),
  ('team_bauleitung_rollen', 'referenz',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : les rôles qui reçoivent ce qui est adressé à la Bauleitung (Team T2-b). Paramétrage, reste.',
   null, 0),
  ('team_eingaenge', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : ce qu un Mitarbeiter a envoyé par « Einreichen » (Team T2-f). Saisie du quotidien, part avec la sortie d usine.',
   null, 1),
  ('team_alle_nachrichten', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : les messages du fil « Alle Mitarbeiter » (Team T2-i). Saisie du quotidien.',
   null, 1),
  ('team_anforderung', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : une Anforderung de la Disposition (Team étape 3). Saisie du quotidien.',
   null, 1),
  ('team_alle_gelesen', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : qui a lu quel message du fil « Alle Mitarbeiter ». Suit son message.',
   null, 2),
  ('team_anforderung_empfaenger', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : les destinataires d une Anforderung et leur réponse. Suit son Anforderung.',
   null, 2),
  ('team_anforderung_verlauf', 'betrieb',
   'Rattrapage wache1 (07.11.2026, avis ptyk) : le journal d une Anforderung (posée, rappelée, répondue, retirée). Suit son Anforderung.',
   null, 2)
on conflict (tabelle) do nothing;
