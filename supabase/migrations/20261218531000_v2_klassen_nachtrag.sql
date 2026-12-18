-- =============================================================================
-- KLASSEN-NACHTRAG (18.12.2026, plan 1217) · rouge wache1-jede-tabelle-sagt-ihre-klasse ① — DEUX TABLES V2 DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Deux migrations du 18.12, posées en prod à 21:59, créent une table sans écrire sa ligne dans
-- public.tabellen_klassen :
--   · 20261218170000_v2_signal_marken.sql → v2_signal_marken
--   · 20261218200000_v2_ueberwachung.sql  → zwilling_melde_puls
-- Conséquence : werksreset() refuse (23514 « Werksreset verweigert, nicht klassierte Tabellen: … ») pour TOUT profil.
-- Même cas que 20261213114400_zwilling_klassen_nachtrag.sql. Banc : src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js.
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais (les deux tables sont nommées dans
-- SPAETER_KLASSIERT de wache1, avec ce fichier).
--
-- LA CLASSE, avec sa preuve — doctrine 41/41bis (src/modules/demo/global.js, KOMPLETT_LEEREN) : ce qui se paramètre reste,
-- ce qui se saisit ou naît de l'exploitation part.
--  · v2_signal_marken = betrieb : les marques gelesen / übernommen / ausgeführt / Ergebnis geprüft d'un signal, posées par
--    dossier (dossier:schicht:…) et par profil pendant l'exploitation. Une sortie d'usine vide les Schichten : garder leurs
--    marques laisserait des marques sur des dossiers qui n'existent plus. Aucune clé étrangère, aucun déclencheur sur DELETE.
--  · zwilling_melde_puls = betrieb : le dernier passage mesuré de chaque groupe producteur (« Nicht überwacht seit … »),
--    comme zwilling_fakten et zwilling_autonomie_messung (betrieb, 20261213114400). Garder le pouls d'un monde de recette
--    dirait « überwacht » une surveillance qui n'a jamais tourné dans le monde neuf ; il se reforme au premier passage.
-- Aucune des deux n'est un magasin app_state (quelle_key null) : la garde ② (KOMPLETT_LEEREN ↔ catalogue) n'a rien à confronter.
--
-- Droits : aucune policy, aucun GRANT changé. Données : deux lignes de catalogue ; une classe déjà posée reste telle quelle
-- (do nothing). Aucune donnée de paie lue ni écrite. Aucune clé : ce sont des données de catalogue.
--
-- ROLLBACK : supabase/rollback/20261218531000_v2_klassen_nachtrag_inverse.sql (n'efface rien)
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('v2_signal_marken', 'betrieb', 'V2 (18.12) : die vier Marken eines Signals je Dossier und Profil, im Betrieb gesetzt; folgen den Schichten.', null, 0),
      ('zwilling_melde_puls', 'betrieb', 'V2 (18.12) : letzter gemessener Durchlauf je Meldegruppe, wie zwilling_fakten; bildet sich beim ersten Durchlauf neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
