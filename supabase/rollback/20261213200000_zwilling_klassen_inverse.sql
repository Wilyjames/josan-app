-- =============================================================================
-- INVERSE de 20261213200000_zwilling_klassen.sql — JAMAIS JOUÉ D'OFFICE (acte de la coordination, à la main).
-- Retire seulement les 14 lignes de catalogue de classes ; aucune table, aucune donnée du Zwilling n'est touchée.
-- Effet : werksreset() refuse de nouveau (tables non classées) — l'état d'avant.
-- =============================================================================
delete from public.tabellen_klassen
 where tabelle in ('zwilling_katalog', 'zwilling_vertretung', 'zwilling_anker', 'zwilling_soll', 'zwilling_frist',
                   'zwilling_regler_soll', 'zwilling_autonomie', 'zwilling_katalog_verlauf', 'zwilling_soll_verlauf',
                   'zwilling_regler_verlauf', 'zwilling_fakten', 'zwilling_fakt_klingel', 'zwilling_autonomie_messung',
                   'zwilling_szenario');
