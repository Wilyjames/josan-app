-- =============================================================================
-- M1.ba-04 · 12.11.2026 — it.fails C · ln-13 (notes-ln, M2.s-chantier) :
-- ln_schichten_select ET ln_baustellen_select JUGENT authorize('ln.select') AVANT
-- LA SOUS-REQUÊTE, comme leur sœur ln_dateien_select.
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-s-chantier/ln-policies-perf-pglite.test.js) :
--  La forme de 20260717350000 / 20260717360000 met authorize('ln.select') DANS
--  l'EXISTS sur leistungsnachweise. Le porteur de ln.select (lnb, master…) paie
--  donc un SubPlan qui relit leistungsnachweise pour CHAQUE ligne :
--  plan « SubPlan » + « Seq Scan on leistungsnachweise » à 20 000 LN.
--
-- QUOI : les deux policies deviennent
--    (select authorize('ln.select')) OR EXISTS (LN de la ligne, et c'est le mien)
--  authorize est jugé une fois par requête (InitPlan), avant toute sous-requête.
--
-- DROITS : AUCUN CHANGEMENT DE VISIBILITÉ, donc pas d'interrupteur.
--  ln_id est NOT NULL et REFERENCES leistungsnachweise (id) ON DELETE CASCADE,
--  pour les deux tables. L'EXISTS de l'ancienne forme est donc vrai pour toute
--  ligne, et « EXISTS(l ∧ (A ∨ M)) » = « A ∨ EXISTS(l ∧ M) ».
--  Banc « PREUVE DU CORRECTIF » : lnb 20 000 / 20 000, le MA les siennes, avant = après.
-- GARDIEN : une policy n'est remplacée que si elle porte la forme d'aujourd'hui
--  (qual commençant par EXISTS) ou déjà celle-ci. Sinon NOTICE, et elle reste.
-- VERROU : drop/create policy, bref. Aucune donnée touchée. REJOUABLE : oui.
-- ROLLBACK : recréer les deux policies dans la forme de 20260717350000 l.364 /
--  20260717360000 l.569 (texte inchangé dans ces fichiers).
-- =============================================================================

do $do$
declare
  t text;
  v_qual text;
begin
  foreach t in array array['ln_schichten', 'ln_baustellen'] loop
    select p.qual into v_qual from pg_policies p
     where p.schemaname = 'public' and p.tablename = t and p.policyname = t || '_select';
    if v_qual is null or v_qual like '(EXISTS%' or v_qual like '(( SELECT authorize(''ln.select''%' then
      execute format('drop policy if exists %I on public.%I', t || '_select', t);
      execute format($p$create policy %I on public.%I for select to authenticated using (
        (select public.authorize('ln.select'))
        or exists (select 1 from public.leistungsnachweise l
                    where l.id = %I.ln_id
                      and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())))$p$,
        t || '_select', t, t);
    else
      raise notice '20261112418570 : %_select porte une forme étrangère, elle reste', t;
    end if;
  end loop;
end
$do$;
