-- INVERSE de 20261224007700 : les deux portes en lot retirées (SRV2, 24.12.2026). L'app doit d'abord ne plus les appeler.
drop function if exists public.zwilling_auftrag_weiter_1224(jsonb, uuid, integer, uuid);
drop function if exists public.zwilling_auftraege_anlegen_1224(jsonb);
