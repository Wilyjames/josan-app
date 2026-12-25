-- Inverse de 20261224019400 : les portes partent ; le journal et les valeurs d'app_config restent (jamais effacés). L'app garde ce qu'elle lit dans app_config.
drop function if exists public.betriebswert_setzen(text, numeric, numeric);
drop function if exists public.betriebswerte_lesen();
drop function if exists public.betriebswert_jetzt(text);
drop function if exists public.betriebswerte_liste();
