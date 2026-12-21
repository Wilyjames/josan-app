-- =============================================================================
-- C2-ROUGES-SUITE (21.12.2026) · rouge wache1-jede-tabelle-sagt-ihre-klasse ① — DEUX TABLES DU 19.12 DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Deux migrations du 19.12 créent une table sans écrire sa ligne dans public.tabellen_klassen :
--   · 20261219680000_v2_lektion.sql             → v2_lektion
--   · 20261219691900_v2_ueberwachung_server.sql → zwilling_ueberwachung_luecke
-- Conséquence : werksreset() refuserait (23514 « nicht klassierte Tabellen ») pour tout profil, le cas déjà réparé le
-- 03.12 (20261203004130), le 10.12 (20261210100000) et le 13.12 (20261213114400).
-- Banc qui le prouve : src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js (garde ①).
--
-- POURQUOI UNE MIGRATION NEUVE : 20261219680000 est posée (DECISIONS-A-PRENDRE D6 « posée à la pose n ») ; une
-- migration posée ne se réécrit jamais. 20261219691900 suit le même chemin pour ne pas couper la famille en deux.
--
-- LA CLASSE, avec sa preuve (modèle de 20261213114400) :
--  · betrieb (ce qui naît de l'exploitation, vidé par une sortie d'usine) :
--      v2_lektion (la leçon d'un engagement VÉRIFIÉ du Betrieb ; garder les leçons d'un monde de recette proposerait
--      des leçons sur des engagements qui n'ont jamais existé, comme zwilling_autonomie_messung),
--      zwilling_ueberwachung_luecke (les périodes non surveillées mesurées au serveur, issues du pouls des navigateurs,
--      comme zwilling_fakten).
--
-- Droits : aucune policy, aucun GRANT changé. Données : deux lignes de catalogue ; une classe déjà posée reste telle
-- quelle (do nothing). Aucune donnée de paie lue ni écrite.
--
-- ROLLBACK : supabase/rollback/20261221090000_klassen_nachtrag_1219_inverse.sql (n'efface rien)
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('v2_lektion', 'betrieb', 'K-R9 (19.12) : Lektion einer im Betrieb geprüften Zusage (Prognose, Ergebnis, Abweichung, Quelle).', null, 0),
      ('zwilling_ueberwachung_luecke', 'betrieb', 'K-R8 (19.12) : gemessene unüberwachte Zeiträume je Quelle, aus dem Puls der Browser.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
