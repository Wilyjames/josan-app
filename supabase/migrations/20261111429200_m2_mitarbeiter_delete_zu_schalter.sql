-- =============================================================================
--  M2.chef-serveur-2 · AV-01 (audit-verwaltung, 11.11.2026, MAJEURE) — le droit
--  « pflegen » (mitarbeiter.write) n'ouvre plus le DELETE REST d'une fiche
--  mitarbeiter. DERRIÈRE L'INTERRUPTEUR read_from["mitarbeiter.delete_zu"] = 'ein',
--  STANDARD AUS : tant que A ne bascule pas, RIEN ne change.
-- =============================================================================
--  CONSTAT (banc src/__tests__/m2-audit-verwaltung/av-01-mitarbeiter-delete-rest.test.js) :
--    la policy « mitarbeiter_schreiben » (20260717000005_rls.sql:304, jamais redéfinie
--    depuis) est FOR ALL sur authorize('mitarbeiter.write') : Teamleiter, Verwaltung,
--    Geschäftsführung et Administrator suppriment par REST une ligne mitarbeiter, et la
--    suppression emporte en cascade ma_dokumente, ma_funktionen, ma_konten, ma_nachweise,
--    urlaub_konto, urlaub_buchungen, fuehrerscheine, wochenplan_versand…
--  AUCUN CHEMIN LÉGITIME (vérifié) :
--    · src/ : aucun .from("mitarbeiter").delete() ; les deux seuls .delete() visent
--      ma_funktionen (stammdatenTabellen.js:514) et dokument_typen (verwaltung/repository.js:3467).
--      Le départ d'un homme est un Austritt (aktiv/austritt), jamais une suppression.
--    · SQL : aucune fonction ne fait « delete from public.mitarbeiter ». Les suppressions
--      dynamiques (werksreset_tabellen, wiederherstellung_tabellen : classe betrieb/gemischt,
--      mitarbeiter est « referenz » ; baustelle_tabellen_loeschen, kv4_spiegeln, kvs_*,
--      s2_aufbewahrung_purgen) sont toutes SECURITY DEFINER, propriétaire postgres =
--      propriétaire de la table, RLS non forcée : la policy ci-dessous ne les voit pas.
--    · scripts/production-factory-reset.mjs:329 et l'edge backfill : session SQL /
--      service_role, hors RLS.
--  CE QUE FAIT CE FICHIER :
--    ① public.mitarbeiter_delete_zu() : vrai seulement si
--       app_config.read_from ->> 'mitarbeiter.delete_zu' = 'ein' (absent = AUS ; rien
--       n'est écrit dans app_config).
--    ② une policy RESTRICTIVE « mitarbeiter_delete_zu » FOR DELETE TO authenticated,
--       using (not mitarbeiter_delete_zu()). Restrictive : elle s'ajoute par ET aux
--       permissives (mitarbeiter_schreiben). AUS = true = exactement aujourd'hui.
--       EIN = false = plus aucun DELETE REST (0 ligne, sans erreur), pour tous les rôles.
--    AUCUNE policy existante n'est réécrite ; SELECT / INSERT / UPDATE ne sont pas visés.
--  SPERRE : create policy = brève ACCESS EXCLUSIVE sur mitarbeiter ; aucune donnée touchée.
--  REJOUABLE : oui (drop policy if exists + create).
--  BASCULER / RETOUR : docs/schalter/mitarbeiter-delete-zu.md
--  ROLLBACK complet :
--    drop policy if exists mitarbeiter_delete_zu on public.mitarbeiter;
--    drop function if exists public.mitarbeiter_delete_zu();
-- =============================================================================

create or replace function public.mitarbeiter_delete_zu()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  /* 20261111429200 AV-01 */
  select coalesce((select c.value ->> 'mitarbeiter.delete_zu' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.mitarbeiter_delete_zu() from public, anon;
grant execute on function public.mitarbeiter_delete_zu() to authenticated, service_role;
comment on function public.mitarbeiter_delete_zu() is
  'AV-01 (20261111429200) : vrai si read_from["mitarbeiter.delete_zu"] = ein ; la policy restrictive mitarbeiter_delete_zu refuse alors tout DELETE REST sur public.mitarbeiter.';

drop policy if exists mitarbeiter_delete_zu on public.mitarbeiter;
create policy mitarbeiter_delete_zu on public.mitarbeiter
  as restrictive
  for delete to authenticated
  using (not (select public.mitarbeiter_delete_zu()));
