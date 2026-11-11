-- =============================================================================
-- 20261111308000 · REVUE 18 fuhrpark · P069-02 — la Geschäftsführung pflegt
-- les Führerscheine.
--
-- DÉCISION : ordre de Wilfrid, DECISIONS-1111 n° 30 (11.11.2026), tranché par
-- le coordinateur : le droit `sonder.fuehrerschein_pflegen` est AJOUTÉ au
-- profil `geschaeftsfuehrung`. Aucun autre profil ne change ; aucune ligne
-- n'est retirée ; aucune fonction n'est redéfinie.
--
-- Pourquoi : la Geschäftsführung porte `schreiben.fuhrpark` (elle crée et
-- attribue des véhicules) mais pas ce droit (semé le 28.10 depuis
-- `fuhrpark.write`, migration 20261028010000) : elle ne pouvait ni poser un
-- permis, ni donc attribuer un véhicule ou créer une Fahrt (parcours 069).
-- Elle porte déjà `verwaltung.write` (tout le dossier Dokumente & Befähigungen).
--
-- Idempotente : `on conflict do nothing` ; sans effet si la ligne existe.
-- Client : la porte (`fuhrpark/repository.js#fuehrerscheinSetzen`) lit la
-- table `role_permissions` en direct (`hatRecht`) — avant comme après cette
-- migration elle dit la même chose que le serveur.
--
-- ROLLBACK (seulement sur ordre) :
--   delete from public.role_permissions
--    where rolle = 'geschaeftsfuehrung' and permission = 'sonder.fuehrerschein_pflegen';
-- =============================================================================

insert into public.role_permissions (rolle, permission)
values ('geschaeftsfuehrung', 'sonder.fuehrerschein_pflegen')
on conflict do nothing;
