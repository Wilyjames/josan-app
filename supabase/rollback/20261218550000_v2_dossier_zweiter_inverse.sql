-- Inverse de 20261218550000_v2_dossier_zweiter.sql (AUDIT §17 K1) : retire les fonctions du second responsable. La table
-- public.zwilling_entscheidung_zweite RESTE (qui a été nommé, par qui, quand : nie löschen), ainsi que sa classe (betrieb).
drop function if exists public.zwilling_entscheidung_zweite_lesen(text[]);
drop function if exists public.zwilling_entscheidungen_meine();
drop function if exists public.zwilling_entscheidung_zweiter_setzen(text, uuid);
drop function if exists public.v2_dossier_zweite_zeile(public.zwilling_entscheidung_zweite);
drop function if exists public.v2_dossier_zweiter_an();
