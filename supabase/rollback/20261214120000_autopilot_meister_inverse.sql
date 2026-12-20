-- INVERSE de 20261214120000_autopilot_meister.sql — retire les lecteurs de l'autopilote (aucune table, aucune donnée).
-- À jouer APRÈS les inverses des migrations 202612141201xx et des domaines qui les appellent.
drop function if exists public.autopilot_tx(text);
drop function if exists public.zwilling_autopilot_tx();
drop function if exists public.autopilot_karte_tx();
drop function if exists public.autopilot_an(text);
drop function if exists public.zwilling_autopilot_an();
