-- Inverse de 20261223208000_zwilling_steuerung_lesen.sql. L'écran de Z2 retombe seul sur les lectures d'avant (PGRST202).
drop function if exists public.zwilling_steuerung_lesen();
drop function if exists public.zwilling_schirm_netz_stufen();
drop function if exists public.zwilling_schirm_auftraege_steuerung(text);
