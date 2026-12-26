-- INVERSE de 20261226010100 : les deux portes et leurs aides s'en vont. Les messages déjà écrits restent dans le canal (rien ne s'efface) ; l'app
-- redevient celle d'hier : le Sakra lit, l'écriture est refusée. Rejouable.
drop function if exists public.sakra_kanal_gelesen();
drop function if exists public.sakra_kanal_schreiben(text, text, jsonb);
drop function if exists public.sakra_kanal_zeile();
drop function if exists public.sakra_kanal_ich();
