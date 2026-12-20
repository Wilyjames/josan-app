-- Inverse de 20261218540100_v2_dossier_messung.sql (AUDIT §19 G3) : retire les fonctions de la mesure. La table
-- public.zwilling_entscheidung_messungen RESTE (observations : nie löschen), ainsi que sa classe (betrieb).
drop function if exists public.zwilling_entscheidung_messungen_lesen(text[]);
drop function if exists public.zwilling_entscheidung_messen(text, text, text, text, text);
drop function if exists public.v2_dossier_messung_zeile(public.zwilling_entscheidung_messungen);
drop function if exists public.v2_dossier_messung_an();
