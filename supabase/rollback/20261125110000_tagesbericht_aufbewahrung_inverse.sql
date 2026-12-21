-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125110000_tagesbericht_aufbewahrung.sql (Tagesbericht A+1b).
-- JAMAIS posé d'office. D'abord : ne plus appeler la fonction (rien ne l'appelle d'office) ; la clé
-- read_from["tagesbericht:aufbewahrung_loeschen"] = "aus" interdit l'appel réel (A+1c : clé propre). Cet inverse retire en plus la fonction ;
-- la TABLE tagesbericht_loeschprotokoll RESTE avec ses lignes (la trace des purges ne se perd pas) et sa
-- classe ; re-aller : la migration se rejoue sans rien toucher. Ce qui a été effacé ne revient pas.
-- =============================================================================
drop function if exists public.tagesbericht_aufbewahrung_purgen(date, boolean);
