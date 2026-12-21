-- =============================================================================
-- 20261129901600_kraftstoff_beleg_klassen.sql — M9 (décision M3, bus ek9d, 29.11.2026)
-- LES DEUX TABLES DU TANKBELEG STELLVERTRETEND / ABGELEHNT DISENT LEUR CLASSE.
--
-- CONSTAT (banc src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js, rouge depuis c0e45bdfd7, 27.11) :
--   kraftstoff_beleg_stellvertretend (créée par 20261127140000) et kraftstoff_beleg_ablehnung (créée par
--   20261128180000) n'ont pas de ligne dans public.tabellen_klassen. La sortie d'usine refuse une table sans classe
--   (betriebsdaten_zaehlen().ohne_klasse), et c'est la loi de la maison : on ne devine pas.
-- POURQUOI UNE MIGRATION NEUVE : la règle du banc veut la ligne dans la migration qui crée la table ; ces deux
--   migrations sont POSÉES (staging et prod) et une migration posée ne se modifie pas — la ligne ajoutée là ne se
--   rejouerait jamais en prod. Le banc nomme ces deux tables, avec la référence 901600 (liste NOMMÉE, aucune exception
--   générale).
-- LA CLASSE : « betrieb » — des protocoles de SAISIE (le dépôt d'un Tankbeleg au nom d'un Mitarbeiter, le refus d'un
--   Tankbeleg déposé), au même titre que kraftstoff_kv_eintraege et kraftstoff_anfrage_nummern (betrieb).
-- CE QUI NE CHANGE PAS : aucune table, colonne, fonction, policy ni droit ; aucune donnée des deux tables ; la garde de
--   kraftstoff_beleg_ablehnen (lecture de lohnabzuege, 55006) n'est pas touchée. Rejouable (on conflict do update).
-- Inverse : supabase/rollback/20261129901600_kraftstoff_beleg_klassen_inverse.sql (jamais joué d'office).
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('kraftstoff_beleg_stellvertretend', 'betrieb', 'Kraftstoff 27.11 (20261127140000) : le protocole des Tankbelege déposés par le Kraftstoff-Manager au nom d''un Mitarbeiter (pièce, montant, motif, auteur). Saisie : la sortie d''usine le vide.', null, 0),
  ('kraftstoff_beleg_ablehnung', 'betrieb', 'Kraftstoff 28.11 (20261128180000) : le protocole des refus de Tankbelege déposés (motif, commentaire, pièces gardées). Saisie : la sortie d''usine le vide.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
