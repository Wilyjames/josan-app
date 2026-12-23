-- =============================================================================
-- INVERSE de 20261223005900_planspiel_fassung_1223.sql.
-- Retire la politique et la table public.planspiel_fassung, et sa ligne de tabellen_klassen. La table ne porte que des COPIES
-- emballées (les blocs de la page /planspiel-fassung/) : aucune donnée d'origine ne s'y trouve, rien d'autre n'est touché.
-- Avant : retirer la clé planspiel:fassung_1223 (AUS suffit pour que l'app n'ouvre plus la page).
-- =============================================================================
drop policy if exists planspiel_fassung_lesen on public.planspiel_fassung;
drop table if exists public.planspiel_fassung;
delete from public.tabellen_klassen where tabelle = 'planspiel_fassung';
