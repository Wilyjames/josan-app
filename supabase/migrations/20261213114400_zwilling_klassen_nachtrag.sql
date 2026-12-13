-- =============================================================================
-- rouge-t4 (13.12.2026) · rouge wache1-jede-tabelle-sagt-ihre-klasse ① — LES QUATORZE TABLES DU ZWILLING DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Quatre migrations du 13.12 créent des tables sans écrire leur ligne dans public.tabellen_klassen :
--   · 20261213030000_zwilling_katalog_verteilung.sql → zwilling_katalog, zwilling_vertretung, zwilling_anker,
--                                                      zwilling_katalog_verlauf
--   · 20261213050000_zwilling_ein_zustand.sql        → zwilling_fakten, zwilling_fakt_klingel
--   · 20261213060000_zwilling_soll.sql               → zwilling_soll, zwilling_soll_verlauf
--   · 20261213090000_zwilling_regler.sql             → zwilling_frist, zwilling_regler_soll, zwilling_autonomie,
--                                                      zwilling_autonomie_messung, zwilling_szenario,
--                                                      zwilling_regler_verlauf
-- Conséquence : werksreset() refuse (23514 « Werksreset verweigert, nicht klassierte Tabellen: … ») pour TOUT profil,
-- le cas déjà réparé le 03.12 (20261203004130) et le 10.12 (20261210100000).
-- Banc qui le prouve : src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js (garde ①).
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- LA CLASSE, avec sa preuve — on suit le modèle du Netz, dont le Zwilling reprend le rôle (réglages et leurs journaux
-- = system, comme netz_signal_regler / netz_steuerung_* / netz_*_versionen ; l'état d'exploitation = betrieb, comme
-- netz_motor_vorgaenge / netz_motor_aktionen) :
--  · system (réglage de la maison ou journal d'un acte, « nie löschen », jamais vidé par une sortie d'usine) :
--      zwilling_katalog (choix de la propriétaire, KATALOG-1213), zwilling_vertretung (Vertretung d'un profil),
--      zwilling_anker (rattachement de l'existant au catalogue), zwilling_soll (Soll confirmé par la Leitung),
--      zwilling_frist (Fristen réglées), zwilling_regler_soll (Soll d'un objectif), zwilling_autonomie (niveau réglé
--      par la Geschäftsführung), zwilling_szenario (comme netz_steuerung_simulationen), et les trois journaux
--      zwilling_katalog_verlauf, zwilling_soll_verlauf, zwilling_regler_verlauf (la trace de l'acte survit à l'acte).
--  · betrieb (ce qui naît de l'exploitation, vidé par une sortie d'usine) :
--      zwilling_fakten (les faits ouverts/fermés, issus de la saisie du jour), zwilling_fakt_klingel (suit
--      zwilling_fakten, clé étrangère vers elle : garder la sonnerie d'un fait disparu laisserait une ligne orpheline),
--      zwilling_autonomie_messung (l'historique mesuré des actions exécutées, comme netz_motor_aktionen : garder les
--      mesures d'un monde de recette laisserait monter une autonomie sur un historique qui n'a jamais existé).
--
-- Droits : aucune policy, aucun GRANT changé. Données : quatorze lignes de catalogue ; une classe déjà posée reste telle
-- quelle (do nothing). Aucune donnée de paie lue ni écrite.
--
-- ROLLBACK : supabase/rollback/20261213114400_zwilling_klassen_nachtrag_inverse.sql (n'efface rien)
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_katalog', 'system', 'Zwilling (13.12) : KATALOG-1213, Wahl der Inhaberin — Verteilung jeder Entscheidung, Aktion, Meldung. Einstellung, nie gelöscht.', null, 0),
      ('zwilling_vertretung', 'system', 'Zwilling (13.12) : Vertretung je Profil. Einstellung, nie gelöscht.', null, 0),
      ('zwilling_anker', 'system', 'Zwilling (13.12) : Zuordnung von Regeln, Signalen, Modellen und Ketten zum Katalog. Einstellung.', null, 0),
      ('zwilling_katalog_verlauf', 'system', 'Zwilling (13.12) : Journal jeder Änderung am Katalog oder an einer Vertretung, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_fakten', 'betrieb', 'Zwilling (13.12) : offene und geschlossene Fakten aus dem Betrieb (Kompass, Netz, Ereignisse).', null, 0),
      ('zwilling_fakt_klingel', 'betrieb', 'Zwilling (13.12) : erste Lesung eines Fakts je Person, folgt zwilling_fakten.', null, 0),
      ('zwilling_soll', 'system', 'Zwilling (13.12) : von der Leitung bestätigter oder ersetzter Soll der Stundenkette. Einstellung, nie gelöscht.', null, 0),
      ('zwilling_soll_verlauf', 'system', 'Zwilling (13.12) : Journal jeder Geste auf einen Soll, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_frist', 'system', 'Zwilling (13.12) : einstellbare Fristen (5 Arten, 3 Reichweiten). Einstellung, nie gelöscht.', null, 0),
      ('zwilling_regler_soll', 'system', 'Zwilling (13.12) : Soll eines Ziels, von der Leitung gesetzt. Einstellung.', null, 0),
      ('zwilling_autonomie', 'system', 'Zwilling (13.12) : Autonomiestufe je Katalogzeile, von der Geschäftsführung gesetzt. Einstellung.', null, 0),
      ('zwilling_autonomie_messung', 'betrieb', 'Zwilling (13.12) : gemessene Historie ausgeführter Aktionen im Betrieb, wie netz_motor_aktionen.', null, 0),
      ('zwilling_szenario', 'system', 'Zwilling (13.12) : Szenarien des gemeinsamen Simulators, wie netz_steuerung_simulationen.', null, 0),
      ('zwilling_regler_verlauf', 'system', 'Zwilling (13.12) : Journal jeder Einstellung des Reglers, nie gelöscht (Spur des Akts).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
