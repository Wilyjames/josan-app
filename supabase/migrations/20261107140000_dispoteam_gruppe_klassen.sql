-- =============================================================================
-- Lot dispoteam-wache1 · 07.11.2026 — LA CLASSE DES QUATRE TABLES DU FIL « Dispo ».
-- =============================================================================
-- WACHE ① (src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js) : toute
--  table née après la photographie de masse porte sa classe dans tabellen_klassen.
--  20261106150100 (dispoteam-modern ec72fab80, groupe « Dispo ») crée
--  dispo_gruppe_nachrichten, _vermerke, _reaktionen et _stumm sans les classer.
-- POURQUOI UNE MIGRATION NEUVE : 150100 est POSÉE (staging puis prod, manifeste
--  c97397817). La maison ne réécrit pas une migration posée ; elle en pose une qui
--  complète — même précédent que 20261107130000 (datencenter_zurueckstellungen,
--  ROUGES-TOLERES.md §4, verdict C 20261106T215633Z).
-- CLASSE : betrieb, pour les quatre. Ce que la Disposition écrit, lit, accuse et
--  coupe dans son travail : la copie serveur de la même chose que state:dispomsgs
--  (lui-même vidé par KOMPLETT_LEEREN). Ni référence ni réglage de la maison ;
--  _stumm est la sourdine qu'une personne pose en exploitation, elle repart à
--  neuf avec le reste. Ce n'est pas une copie d'une clé KV : quelle_key reste null.
-- ORDNUNG : la profondeur des clés étrangères, comme le calcul de 20260912270000
--  (profiles = 0) : _nachrichten et _stumm → profiles (1) ; _vermerke et
--  _reaktionen → _nachrichten (2). La sortie d'usine supprime par ordnung décroissant
--  (enfants avant parents), la reprise réinsère par ordnung croissant.
-- REJOUABLE : on conflict do update. Aucune table, aucune fonction, aucun droit,
--  aucune donnée touchée (ni DELETE ni UPDATE hors du catalogue).
-- ROLLBACK (seulement par la coordination) :
--   delete from public.tabellen_klassen where tabelle in ('dispo_gruppe_nachrichten',
--     'dispo_gruppe_vermerke', 'dispo_gruppe_reaktionen', 'dispo_gruppe_stumm');
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_gruppe_nachrichten', 'betrieb',
   'dispoteam-modern (06.11.2026) : Nachrichten des Fadens « Dispo » der Disposition (inhalt, zurueckgezogen_am), im Betrieb geschrieben. '
   'Serverseitige Schwester von state:dispomsgs, keine KV-Kopie.', null, 1),
  ('dispo_gruppe_vermerke', 'betrieb',
   'dispoteam-modern (06.11.2026) : zugestellt/gelesen je Person und Nachricht des Fadens « Dispo », im Betrieb gesetzt.', null, 2),
  ('dispo_gruppe_reaktionen', 'betrieb',
   'dispoteam-modern (06.11.2026) : Reaktionen (Emoji) je Person und Nachricht des Fadens « Dispo », im Betrieb gesetzt und zurueckgenommen.', null, 2),
  ('dispo_gruppe_stumm', 'betrieb',
   'dispoteam-modern (06.11.2026) : « Gruppe stumm » je Person, im Betrieb gesetzt ; beginnt nach dem Werksreset neu wie der Faden.', null, 1)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
