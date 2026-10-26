-- =============================================================================
-- D01 (Audit Welle 2, 26.10.2026) — les deux avertissements du Supabase Advisor
-- que la mesure confirme (le reste : voir docs/audit-w2/D01-ADVISOR.md)
-- =============================================================================
-- 1) auth_rls_initplan — profiles « self read » appelait auth.uid() PAR LIGNE.
--    profiles : 166 704 Seq Scans depuis le 22.10 sur Staging, la table la plus
--    balayée en nombre d'appels. (select auth.uid()) est évalué une fois par
--    requête (InitPlan). Même prédicat, même résultat.
-- 2) duplicate_index — material_bewegungen porte DEUX index uniques identiques
--    sur source_key : la contrainte material_bewegungen_source_key_key et
--    l'index material_bewegungen_source_key_idx (20260912140000). On garde la
--    contrainte ; ON CONFLICT (source_key) s'appuie sur elle. Chaque écriture
--    maintenait deux index pour rien.
--
-- ROLLBACK :
--   alter policy "self read" on public.profiles using (auth.uid() = id);
--   create unique index if not exists material_bewegungen_source_key_idx
--     on public.material_bewegungen (source_key);
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'self read') then
    alter policy "self read" on public.profiles using ((select auth.uid()) = id);
  end if;
  if exists (select 1 from pg_constraint where conrelid = 'public.material_bewegungen'::regclass
               and conname = 'material_bewegungen_source_key_key' and contype = 'u') then
    drop index if exists public.material_bewegungen_source_key_idx;
  end if;
end $$;
