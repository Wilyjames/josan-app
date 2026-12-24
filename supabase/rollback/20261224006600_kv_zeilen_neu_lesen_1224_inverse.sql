-- Inverse de 20261224006600 (Z1, 24.12.2026) : les deux fonctions s'en vont ; l'app relit alors par kv_zeilen_lesen.
drop function if exists public.kv_zeilen_neu_lesen(text[], text[]);
drop function if exists public.kv_zeilen_lesestand(text);
notify pgrst, 'reload schema';
