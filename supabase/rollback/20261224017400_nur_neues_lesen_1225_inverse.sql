-- Retour de 20261224017400 : la porte part ; l'app demande alors chaque lecture elle-même, comme avant.
drop function if exists public.nur_neues_lesen_1225(text, jsonb, text);
