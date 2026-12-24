-- INVERSE de 20261223308000_josan_ruf_1223.sql : les deux fonctions et la colonne partent ; les prises et les réponses restent. L'app retombe d'elle-même sur les fonctions d'avant.
drop function if exists public.josan_lauf_nehmen_ruf(text, text, text);
drop function if exists public.josan_vorbereitung_nehmen(text, timestamptz, boolean, text);
alter table if exists public.josan_lauf drop column if exists ruf;
alter table if exists public.smart_vorbereitungen drop column if exists ruf;
