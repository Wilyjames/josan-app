-- ============================================================
--  INVERSE de 20261217120600_vernetzung_ereignis.sql (VERNETZUNG V7). FICHIER GÉNÉRÉ par scripts/vernetzung/ereignisse-bauen.mjs.
--  Retire les fonctions ; les tables vernetzung_folgen et vernetzung_ereignis restent (aucun DELETE).
-- ============================================================
drop function if exists public.vernetzung_ereignis_melden(text, text, text, text);
drop function if exists public.vernetzung_ereignis_an();
