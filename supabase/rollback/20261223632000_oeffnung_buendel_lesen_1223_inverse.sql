-- INVERSE de 20261223632000_oeffnung_buendel_lesen_1223.sql — JAMAIS JOUÉ D'OFFICE. Retirer d'abord la clé
-- read_from["josan:oeffnung_buendel_1223"]. Une app qui l'appelle encore reçoit 404 et relit comme avant. Aucune donnée.
drop function if exists public.oeffnung_buendel_lesen(jsonb);
