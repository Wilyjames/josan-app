-- =============================================================================
-- HOTFIX 3c · 20.11.2026 — planKontingentH : LOHN AUSSI AU CHANTIER (VOIE A).
-- ORDRE ÉCRIT DU PROPRIÉTAIRE 14:56Z (via M3 0v2k) : « A, Lohn aussi chantier ».
--
-- FAUTE (banc ext15/ext15-buero-lohn-pglite « rejouierbar », contre-épreuve HF3,
--  tranche 4 ASM) : 20261120130000 a posé planKontingentH =
--  [mitarbeiter, lohn, plan_kontingent] au BUREAU (dann) et
--  [mitarbeiter, plan_kontingent] au CHANTIER (andernfalls). 20261030150000 (ext15)
--  reconstruit le bureau à partir du chantier : rejouée, elle retirait « lohn » du
--  bureau. Le propriétaire a refusé ce retrait (14:23Z, « Lohn garde ») et choisi la
--  voie A : la même règle des deux côtés, AVEC lohn.
-- GESTE : andernfalls.teile.planKontingentH := {"g":["mitarbeiter","lohn","plan_kontingent"]}
--  (= la règle du bureau). Ext15 rejouée redevient un point fixe.
-- EFFET : la Lohnbuchhaltung (groupe lohn) GAGNE l'écriture du seul champ
--  « h/Woche ohne Vertrag » des Mitarbeiter de chantier (droit nouveau, couvert par
--  l'ordre du 14:56Z). Bureau inchangé. Einsatzleitung, GF, Administrator inchangés.
--  Champ « nur Planung, nie Lohn » : lu par aucun fichier de paie.
-- Aucune fonction, aucune table, aucun droit (role_permissions, rechte_katalog
-- intacts), aucun autre champ, aucun DROP, aucun DELETE.
-- REJOUABLE : n'agit que si la règle du chantier diffère de la cible.
-- ROLLBACK : update public.app_state_feldprojektion
--   set form = jsonb_set(form, '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}', '{"g":["mitarbeiter","plan_kontingent"]}')
--   where grundschluessel = 'app:stammdaten';
-- Bancs : ext15/ext15-buero-lohn-pglite (inchangé), t42-sql/hf-kontingent-einsatzleitung-pglite.
-- =============================================================================
do $hf3c$
declare
  v_ziel constant jsonb := '{"g":["mitarbeiter","lohn","plan_kontingent"]}';
begin
  if to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'hf3c : projection absente, rien';
    return;
  end if;
  update public.app_state_feldprojektion
     set form = jsonb_set(form, '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}', v_ziel, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form #> '{teile,mitarbeiter,element,andernfalls,teile}') = 'object'
     and (form #> '{teile,mitarbeiter,element,andernfalls,teile,planKontingentH}') is distinct from v_ziel;
end
$hf3c$;
