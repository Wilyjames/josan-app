-- =============================================================================
-- INVERSE de 20261213120000_zwilling_klassen_nachtrag.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- RIEN À EFFACER, DONC RIEN N'EST EFFACÉ. La migration n'ajoute que quatorze lignes de catalogue de classes ; elle ne
-- touche ni une donnée, ni un droit, ni une fonction. Retirer ces lignes ne rendrait rien de plus sûr : cela réarmerait
-- seulement le refus de werksreset() (23514, tables non classées) — l'état fautif d'avant. L'inverse est donc neutre :
-- les lignes restent, et les tables du Zwilling restent sans effet tant que leurs clés sont AUS.
-- =============================================================================
select 1;
