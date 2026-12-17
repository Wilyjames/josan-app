-- =============================================================================
-- INVERSE de 20261217420000 · C19 — retire l'event trigger et les trois fonctions neuves.
-- Les policies konto_gueltig_sperre posées entre-temps RESTENT : elles sont notées dans q7_sperre_nachzug, et l'inverse
-- de Q7 (20261213210000) les retire. Aucune donnée touchée, aucun DELETE. La clé sicherheit:sperre_folgt_1217 n'est lue
-- par personne d'autre : la laisser ou la retirer est sans effet.
-- =============================================================================
drop event trigger if exists c19_konto_gueltig_sperre_folgt;
drop function if exists public.konto_gueltig_sperre_folgt();
drop function if exists public.konto_gueltig_sperre_luecken();
drop function if exists public.c19_sperre_folgt_an();
