-- Inverse von 20261226011500 : die Türen und die beiden Tabellen gehen (mit dem, was die Einsatzleitung dort gesagt hat). Aufgaben und Verlauf bleiben. Zweimal ausführbar.
drop function if exists public.verfuegbarkeit_woche_pruefen(date, boolean);
drop function if exists public.verfuegbarkeit_woche_setzen(jsonb);
drop function if exists public.verfuegbarkeit_woche_lesen(date, date);
drop function if exists public.verfuegbarkeit_woche_aufgabe(text[], text[], jsonb, text);
drop function if exists public.verfuegbarkeit_woche_verlauf(text, text, text, text, text, text, jsonb);
do $$ begin if to_regclass('public.verfuegbarkeit_woche') is not null then drop function if exists public.verfuegbarkeit_woche_zeile(public.verfuegbarkeit_woche); end if; end $$;
drop function if exists public.verfuegbarkeit_woche_darf_schreiben();
drop table if exists public.verfuegbarkeit_woche_geprueft;
drop table if exists public.verfuegbarkeit_woche;
