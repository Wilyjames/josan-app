-- Inverse de 20261218490000_v2_entscheidungsdossier.sql (V2 R6) : retire les fonctions du dossier de décision stocké.
-- La table public.zwilling_entscheidungen RESTE (dossiers, choix, qui, quand : nie löschen), ainsi que sa classe (betrieb).
-- Les ordres de la Vernetzung (public.zwilling_auftraege) ne sont pas touchés.
drop function if exists public.zwilling_entscheidungen_lesen(text);
drop function if exists public.zwilling_entscheidung_verwerfen(text, text);
drop function if exists public.zwilling_entscheidung_entscheiden(text, text, text, uuid);
drop function if exists public.zwilling_entscheidung_speichern(text, text, jsonb, jsonb, jsonb);
drop function if exists public.v2_dossier_zeile(public.zwilling_entscheidungen);
drop function if exists public.v2_dossier_verbotene_schluessel(jsonb);
drop function if exists public.v2_dossier_paie(text);
drop function if exists public.v2_dossier_an();
