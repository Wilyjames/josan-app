-- =============================================================================
-- 20261213120000 · rouge-t1 (13.12.2026) — LES QUATORZE TABLES DU ZWILLING DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Quatre migrations du 13.12 créent des tables sans écrire leur ligne dans public.tabellen_klassen :
--   · 20261213030000_zwilling_katalog_verteilung.sql → zwilling_katalog, zwilling_vertretung, zwilling_anker,
--                                                       zwilling_katalog_verlauf
--   · 20261213050000_zwilling_ein_zustand.sql        → zwilling_fakten, zwilling_fakt_klingel
--   · 20261213060000_zwilling_soll.sql               → zwilling_soll, zwilling_soll_verlauf
--   · 20261213090000_zwilling_regler.sql             → zwilling_frist, zwilling_regler_soll, zwilling_autonomie,
--                                                       zwilling_autonomie_messung, zwilling_szenario,
--                                                       zwilling_regler_verlauf
-- Conséquence : werksreset() refuse (23514 « Werksreset verweigert, nicht klassierte Tabellen: … ») pour TOUT profil,
-- même cas que 20261210100000_klassen_nachtrag_1207_1208.sql.
-- Bancs qui le prouvent : src/__tests__/lot-d-feld-merge/feld-merge-klassen-104000-pglite.test.js (« keine Tabelle
-- ohne Klasse ») et src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js (AUS-08, Werksreset).
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- LA CLASSE, avec sa preuve (règle de 20260912270000 : ce qui se paramètre reste, ce qui se saisit part, la trace de
-- l'acte survit à l'acte) :
--  · referenz — ce que la propriétaire, la Geschäftsführung ou la Leitung RÈGLE : le catalogue (KATALOG-1213, choix de
--    la propriétaire), la Vertretung d'un profil, le rattachement de l'existant (anker), le Soll de la chaîne de l'heure,
--    les Fristen, le Soll d'un objectif, le niveau d'autonomie. Une sortie d'usine les garde, comme role_permissions.
--  · system — les journaux « nie löschen » : katalog_verlauf, soll_verlauf, regler_verlauf, et l'historique mesuré des
--    actions (autonomie_messung) qui fonde toute montée d'autonomie. Rien ne les vide.
--  · betrieb — l'état d'exploitation : la file des faits (zwilling_fakten, faits sur des objets d'exploitation qu'une
--    sortie d'usine vide), leurs sonneries (zwilling_fakt_klingel, clé étrangère vers zwilling_fakten : ordnung 1, vidée
--    avant son parent), et les scénarios du simulateur (brouillons et entraînements ; l'application acceptée garde sa
--    trace dans zwilling_regler_verlauf, system).
--
-- Droits : aucune policy, aucun GRANT changé (tabellen_klassen ne s'écrit que par migration). Données : quatorze lignes
-- de catalogue ; une classe déjà posée reste telle quelle (do nothing). Aucune donnée de paie lue ni écrite.
--
-- ROLLBACK : supabase/rollback/20261213120000_zwilling_klassen_nachtrag_inverse.sql
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_katalog', 'referenz', 'Zwilling (13.12) : KATALOG-1213, Wahl der Inhaberin — Parametrierung, bleibt.', null, 0),
      ('zwilling_vertretung', 'referenz', 'Zwilling (13.12) : Vertretung eines Profils — Parametrierung, bleibt.', null, 0),
      ('zwilling_anker', 'referenz', 'Zwilling (13.12) : Zuordnung des Bestehenden zur Katalogzeile — Parametrierung, bleibt.', null, 1),
      ('zwilling_katalog_verlauf', 'system', 'Zwilling (13.12) : Journal der Katalog- und Vertretungsänderungen, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_fakten', 'betrieb', 'Zwilling (13.12) : Faktenliste (Kompass, Netz, Assistenten, Ereignisse) — Betriebszustand.', null, 0),
      ('zwilling_fakt_klingel', 'betrieb', 'Zwilling (13.12) : Klingel je Fakt und Person, folgt zwilling_fakten (Fremdschlüssel).', null, 1),
      ('zwilling_soll', 'referenz', 'Zwilling (13.12) : von der Leitung bestätigter oder ersetzter Soll — Parametrierung, bleibt.', null, 0),
      ('zwilling_soll_verlauf', 'system', 'Zwilling (13.12) : Journal der Soll-Gesten, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_frist', 'referenz', 'Zwilling (13.12) : einstellbare Fristen — Parametrierung, bleibt.', null, 0),
      ('zwilling_regler_soll', 'referenz', 'Zwilling (13.12) : Soll eines Ziels, von der Leitung gesetzt — Parametrierung, bleibt.', null, 0),
      ('zwilling_autonomie', 'referenz', 'Zwilling (13.12) : Autonomiestufe je Katalogzeile, von der Geschäftsführung gesetzt — bleibt.', null, 1),
      ('zwilling_autonomie_messung', 'system', 'Zwilling (13.12) : gemessene Historie der Aktionen, Grundlage jeder Stufenerhöhung, nie gelöscht.', null, 1),
      ('zwilling_szenario', 'betrieb', 'Zwilling (13.12) : Szenarien des Simulators (Entwurf, Training) — Betriebszustand ; die Annahme bleibt im Regler-Journal.', null, 0),
      ('zwilling_regler_verlauf', 'system', 'Zwilling (13.12) : Journal der Regler-Einstellungen, nie gelöscht (Spur des Akts).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
