-- =============================================================================
-- ZUG 5 · KOLLISION (04.11.2026) — CE QUE LES LOTS, JOUÉS ENSEMBLE, LAISSAIENT
-- DE TRAVERS. Rejouable ; aucune donnée métier touchée.
-- =============================================================================
-- BEFUND (PGlite, toutes migrations ; chaque lot vert seul sur ses bancs) :
--  ① LOT B (20261103171100) copie les déclencheurs BEFORE UPDATE de app_state
--     sur sa probe (dokumente_probe_wachen_angleichen) — au moment de 171100.
--     LOT G (20261103176000) remplace ensuite ces déclencheurs (WHEN, _weg,
--     _neu) : la probe juge avec les gardes d'AVANT (dokumente_probe_paritaet :
--     fehlt/zuviel non vides ; bancs lot-b/lotb-wachen-probe, lotb-nachzug ②).
--     L'en-tête de 171100 le dit : après tout changement des déclencheurs,
--     rappeler dokumente_probe_wachen_angleichen().
--  ② LOT S1 E1 (20261103180000 + 180290 EIN) : un profil Dispo n'écrit plus une
--     clé sans ligne de matrice / lacune / Ergänzung. L'outil de retest de la
--     trace de collision (scripts/kollision/retest-spur.mjs : deux comptes
--     master/chefin, clé demo:retest:…) écrit une telle clé — refusé (42501),
--     sur Staging comme au banc kollision/retest-spur.
-- WAS :
--  ① select dokumente_probe_wachen_angleichen() (si la fonction existe).
--  ② app_state_schreibmatrix_ergaenzung : 'retest:*' → config.write|sonder.vollzugriff
--     (la clé de l'outil ; demo: est retiré par app_state_grundschluessel).
-- NICHT GEÄNDERT : les déclencheurs de app_state, les urteile S1, les policies,
--  les droits, read_from, les autres lignes de l'Ergänzung.
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix_ergaenzung where muster = 'retest:*';
--   (① n'a pas de retour : la probe suit les déclencheurs du moment.)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  else
    raise notice 'ZUG5 : dokumente_probe_wachen_angleichen fehlt (Welt ohne LOT B)';
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is not null then
    insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
      ('retest:*', 'config.write|sonder.vollzugriff',
       'ZUG5 04.11.2026 : outil scripts/kollision/retest-spur.mjs (comptes master/chefin, clé demo:retest:…).')
    on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;
  else
    raise notice 'ZUG5 : app_state_schreibmatrix_ergaenzung fehlt (Welt ohne S1)';
  end if;
end
$do$;
