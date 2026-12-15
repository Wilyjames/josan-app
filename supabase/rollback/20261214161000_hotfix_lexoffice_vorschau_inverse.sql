-- =============================================================================
-- INVERSE de 20261214161000_hotfix_lexoffice_vorschau.sql — jamais jouée d'office.
-- Retire les cinq fonctions. GARDE la colonne kraftstoff_lexoffice_belege.vorschau et sa contrainte, et la table
-- kraftstoff_lexoffice_kategorien (catégories lues chez Lexoffice) : des lignes déjà
-- envoyées portent ce qui a été réglé (et le journal `aenderungen` en garde la trace). Aucun effacement.
-- Sans la fonction kraftstoff_lexoffice_vorschau_werte, la fonction de bord (clé AN) lève et la ligne revient plus tard :
-- éteindre la clé hotfix:lexoffice_vorschau_1214 AVANT de jouer cet inverse.
-- =============================================================================
drop function if exists public.kraftstoff_lexoffice_vorschau_werte(bigint[]);
drop function if exists public.kraftstoff_lexoffice_vorschau_senden(text, text, text, numeric, jsonb);
drop function if exists public.kraftstoff_lexoffice_vorschau_an();
drop function if exists public.kraftstoff_lexoffice_kategorien_alter();
drop function if exists public.kraftstoff_lexoffice_kategorien_melden(jsonb);
