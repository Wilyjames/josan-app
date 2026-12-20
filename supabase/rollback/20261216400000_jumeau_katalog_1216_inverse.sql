-- =============================================================================
-- INVERSE de 20261216400000_jumeau_katalog_1216.sql (ADAPT-JUMEAU-2). GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-sql.mjs.
-- À jouer APRÈS les inverses de 20261216400200 puis 20261216400100 (ils appellent ces fonctions).
-- =============================================================================
drop function if exists public.jumeau_schritt_profil(text, int);
drop function if exists public.jumeau_katalog_profile(text);
drop function if exists public.jumeau_nr_max(text);
drop function if exists public.jumeau_ablaeufe_an();
drop table if exists public.jumeau_katalog_1216;
