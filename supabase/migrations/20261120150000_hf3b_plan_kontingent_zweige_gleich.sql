-- =============================================================================
-- HOTFIX 3b · 20.11.2026 — planKontingentH : LA MÊME RÈGLE DANS LES DEUX BRANCHES
-- de l'élément mitarbeiter (bureau « dann » / chantier « andernfalls »).
--
-- FAUTE (banc ext15/ext15-buero-lohn-pglite « rejouierbar », tranche 4 ASM) :
--  20261120130000 a posé dann.teile.planKontingentH = {"g":["mitarbeiter","lohn","plan_kontingent"]}
--  et andernfalls.teile.planKontingentH = {"g":["mitarbeiter","plan_kontingent"]}.
--  Or 20261030150000 (ext15) construit « dann » À PARTIR de « andernfalls »
--  (seul « rest » diffère) : rejouée, elle remet la règle du chantier dans le
--  bureau → la forme change → le banc de rejouabilité rouge. Invariant du dépôt :
--  dann.teile = andernfalls.teile (hors einsatzbereich, einsatzbereichAb).
-- GESTE : dann.teile.planKontingentH := andernfalls.teile.planKontingentH.
-- EFFET : le groupe « lohn » (Lohnbuchhaltung) n'écrit plus le champ « h/Woche
--  ohne Vertrag » d'un Mitarbeiter de BUREAU (il l'écrivait par dann.rest avant
--  le HF3). Ce champ est « nur Planung, nie Lohn » ; Einsatzleitung, GF,
--  Administrator (plan_kontingent) et les porteurs de « mitarbeiter » inchangés.
-- Aucune fonction, aucune table, aucun droit, aucun DROP, aucun DELETE.
-- REJOUABLE : oui (n'agit que si les deux règles diffèrent).
-- ROLLBACK : update public.app_state_feldprojektion
--   set form = jsonb_set(form, '{teile,mitarbeiter,element,dann,teile,planKontingentH}', '{"g":["mitarbeiter","lohn","plan_kontingent"]}')
--   where grundschluessel = 'app:stammdaten';
-- =============================================================================
do $hf3b$
declare
  v_a jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'hf3b : projection absente, rien';
    return;
  end if;
  select f.form #> '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}' into v_a
    from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_a is null then
    raise notice 'hf3b : andernfalls sans planKontingentH, rien';
    return;
  end if;
  update public.app_state_feldprojektion
     set form = jsonb_set(form, '{teile,mitarbeiter,element,dann,teile,planKontingentH}', v_a, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form #> '{teile,mitarbeiter,element,dann,teile}') = 'object'
     and (form #> '{teile,mitarbeiter,element,dann,teile,planKontingentH}') is distinct from v_a;
end
$hf3b$;
