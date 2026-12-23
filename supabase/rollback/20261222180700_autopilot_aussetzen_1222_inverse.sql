-- =============================================================================
-- INVERSE de 20261222180700_autopilot_aussetzen_1222 (C4-K7, 22.12.2026) : le déclencheur et les fonctions neuves sont retirés.
-- Aucune donnée touchée : un niveau suspendu reste à 2 et se règle dans le Regler ; le journal reste. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["zwilling:aussetzen_1222"] à « aus » (effet immédiat).
-- =============================================================================
drop trigger if exists zwilling_aussetzen_1222 on public.zwilling_autonomie_messung;
drop function if exists public.zwilling_aussetzen_1222_tg();
drop function if exists public.zwilling_autonomie_folgt_bereich(text, text);
drop function if exists public.zwilling_autonomie_seit_lesen();
drop function if exists public.zwilling_aussetzen_1222_an();
