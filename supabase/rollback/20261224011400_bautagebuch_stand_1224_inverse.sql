-- Inverse de 20261224011400 (MA-3, 24.12.2026) : retire la porte ; l'app reprend bautagebuch_schreiben, comme avant. Aucune donnée touchée.
drop function if exists public.bautagebuch_schreiben_stand(uuid, text, int, int, jsonb, timestamptz);
