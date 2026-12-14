-- =============================================================================
-- INVERSE de 20261213731000_q2_mein_zwilling_profil.sql — n'efface AUCUNE ligne.
--   · les faits du miroir des Aufträge sont FERMÉS (offen = false), jamais supprimés ;
--   · les quatre fonctions neuves sont retirées (dont zwilling_mein_zwilling_spiegeln, INV 13.12) ; aucune fonction existante n'avait été re-posée (rien à rétablir).
-- Après l'inverse, « Mein digitaler Zwilling » lit tagesbericht_mein_zwilling_lesen, comme hier (le navigateur y revient
-- de lui-même : la RPC neuve absente → la lecture d'hier).
-- =============================================================================
update public.zwilling_fakten set offen = false, geschlossen_am = coalesce(geschlossen_am, now())
 where quelle = 'ereignis' and herkunft = 'tagesbericht_auftrag' and offen;

drop function if exists public.zwilling_mein_zwilling_spiegeln();   -- INV (13.12) : le miroir sorti de la lecture
drop function if exists public.zwilling_mein_zwilling_profil_lesen();
drop function if exists public.zwilling_mz_auftraege_spiegeln();
drop function if exists public.zwilling_q2_mz_an();
