-- =============================================================================
-- INVERSE de 20261223301000_josan_relais_voll_1223 : retire les cinq portes neuves ; celles du 12.11. n'ont pas été touchées.
-- À jouer AVANT l'inverse de 20261223300000 (josan_handeln_voll_an). Une question retirée reste close. Les tours d'avant (« frueher ») sont perdus.
-- =============================================================================
drop function if exists public.josan_relais_lage();
drop function if exists public.josan_relais_zurueckziehen(text);
drop function if exists public.josan_relais_beantworten(text, text, text);
drop function if exists public.josan_relais_glocke_weg(text);
drop function if exists public.josan_relais_stellen(text, text, text, jsonb, text, text);
drop function if exists public.josan_relais_garde();
alter table public.smart_relais drop constraint if exists smart_relais_ausgang_check;
alter table public.smart_relais drop column if exists fakten, drop column if exists ansicht, drop column if exists runde,
  drop column if exists frueher, drop column if exists ausgang, drop column if exists zurueckgezogen_am;
