-- =============================================================================
-- M2.s-index 11.11.2026 · S-INDEX-03 — RLS : LA FONCTION STABLE JUGÉE UNE FOIS
-- PAR REQUÊTE, PLUS UNE FOIS PAR LIGNE (22 policies).
-- =============================================================================
-- CONSTAT : 441 policies du dépôt écrivent « ( SELECT authorize('x') ) » :
--  PostgreSQL en fait un InitPlan, calculé UNE fois par requête. 22 policies
--  appellent encore la fonction à nu — auth.uid(), authorize('…'),
--  eigene_mitarbeiter_id(), eigene_meldungs_kanaele(), c15_e22_14_zu() — et
--  PostgreSQL la rappelle alors pour CHAQUE ligne lue (elles sont STABLE, pas
--  IMMUTABLE : pas de repli à la planification). Tables : ansicht_rechte,
--  anzeige_standard, app_config, dateien, datencenter_zurueckstellungen,
--  divergenz_marken, dokumente_wache_probe, interne_post,
--  interne_post_empfaenger, ln_ablehnungsgruende, nachricht_lesungen,
--  notification_quittungen, plan_spalten_rechte, profilbilder, schulungen,
--  statistik_wirtschaftsregeln, verlauf_domaene_recht.
--  Banc (pglite, schulungen 20 000 lignes, compte Mitarbeiter) : 20 000 appels
--  d'eigene_mitarbeiter_id() pour une lecture ; après : 1.
-- CE QUE FAIT LA MIGRATION : pour chaque policy du schéma public, elle relit
--  le prédicat tel qu'il EST dans la base (pg_policies, noms qualifiés) et
--  remplace l'appel nu par le même appel dans un sous-select scalaire.
--  Rien d'autre du prédicat n'est touché ; rôles, commande et nom restent.
--  Les cinq fonctions sont STABLE et sans argument de ligne (aucun argument,
--  ou une constante) : leur valeur est la même pour toutes les lignes d'une
--  requête — le résultat est EXACTEMENT le même (banc de parité : mêmes lignes
--  visibles avant / après, par compte et par table).
--  Écrite sur le texte de la base et non sur un texte recopié : une policy
--  changée entre-temps par une autre migration garde son prédicat.
-- CE QUI NE CHANGE PAS : aucun droit donné, aucun droit retiré, aucune fonction.
-- REJOUABLE : au second passage plus rien n'est nu, plus rien n'est modifié.
-- POSE (A.mig) : ALTER POLICY, catalogue seul, pas de réécriture de table.
-- RETOUR : rejouer la migration d'origine de la policy concernée (le prédicat
--  d'avant est celui-ci sans le sous-select).
-- =============================================================================
do $s_index_03$
declare
  r        record;
  v_q      text;
  v_c      text;
  v_sql    text;
  v_n      integer := 0;
  -- l'appel nu, nom QUALIFIÉ (search_path vide) : pas déjà précédé de « SELECT » ; aucun argument ou une constante texte
  k_kanaele constant text := '(?<!SELECT )(?<![a-z_.])(public\.eigene_meldungs_kanaele\(\))';
  k_autres  constant text := '(?<!SELECT )(?<![a-z_.])((?:auth\.uid|public\.authorize|public\.eigene_mitarbeiter_id|public\.c15_e22_14_zu)\((?:''[^'']*''(?:::text)?)?\))';
begin
  perform set_config('search_path', '', true);   -- pg_policies rend alors des noms qualifiés
  for r in
    select schemaname, tablename, policyname, qual, with_check
      from pg_catalog.pg_policies
     where schemaname = 'public'
     order by tablename, policyname
  loop
    v_q := r.qual; v_c := r.with_check;
    if v_q is not null then
      v_q := regexp_replace(v_q, k_kanaele, '(( SELECT \1 AS k))::text[]', 'g');
      v_q := regexp_replace(v_q, k_autres,  '( SELECT \1 AS w)', 'g');
    end if;
    if v_c is not null then
      v_c := regexp_replace(v_c, k_kanaele, '(( SELECT \1 AS k))::text[]', 'g');
      v_c := regexp_replace(v_c, k_autres,  '( SELECT \1 AS w)', 'g');
    end if;
    if v_q is not distinct from r.qual and v_c is not distinct from r.with_check then continue; end if;
    v_sql := format('alter policy %I on %I.%I', r.policyname, r.schemaname, r.tablename)
          || case when v_q is not null then ' using (' || v_q || ')' else '' end
          || case when v_c is not null then ' with check (' || v_c || ')' else '' end;
    execute v_sql;
    v_n := v_n + 1;
  end loop;
  raise notice 'S-INDEX-03 : % policies réécrites (fonction stable jugée une fois par requête)', v_n;
end
$s_index_03$;
