-- =============================================================================
-- 20261113433690 · A11 = P47 (A.mig, 14.11.2026, train 42) — le Teamleiter LIT la paie côté serveur,
-- SANS aucun droit d'écriture. DERRIÈRE l'interrupteur read_from["lohn:teamleiter_lesen"] = "an".
-- Décision écrite du propriétaire (14.11, 07:01Z) : « Teamleiter et paie : LECTURE SEULE ». Elle
-- remplace les demandes d'écriture de P47 (branche t11-decisions @0ba36ee6e8 : lohn.write,
-- abschluss.write, lohnklaerung.antworten, 5 lignes app_state_bereich_standard) — RIEN de cela ici.
-- =============================================================================
-- CONSTAT (base de banc = droits de PRODUCTION, supabase/baseline/rollenrechte-produktion.json) :
--   · teamleiter a abschluss.select, abschluss.summen_lesen, sonder.verdienst_je_person ;
--     il n'a NI lohn.select, NI lohnsatz.select, NI lohn.saetze_lesen, NI lohn.betraege_lesen.
--   · le serveur juge la paie ainsi (app_state_lesbar + tables) :
--       state:lohn*, state:buero, state:nachweis, state:lohnklaerung, tables lohn_* / buero_zeiten
--         → lohn.select ;
--       state:lohnsaetze, tables lohn_zuschlagsregeln / lohn_vma_regeln / lohn_feiertage
--         → lohnsatz.select ; + lohn.saetze_lesen pour state:lohnsaetze / state:lohnkonditionen /
--         lohn_stundensaetze ;
--       state:monatsabschluss, state:buerokonfig, state:bueroabschluss (lignes entières, € par
--         personne), buero_monatsabschluss, buero_konditionen, zeitbefunde → lohn.betraege_lesen.
--     Toutes les ÉCRITURES de ces clés/tables passent par lohn.write / abschluss.write (absents ici).
--   · MESURÉ (banc ④) : lohn.betraege_lesen ferait de la lecture une ÉCRITURE — teamleiter tient en
--     production schreiben.abschluss (éditeur des droits, 03.11) et state:monatsabschluss est jugé en
--     écriture par la matrice (bereich « abschluss ») ; aujourd'hui l'UPDATE ne trouve pas la ligne
--     faute de lecture ; avec lohn.betraege_lesen il la modifie (0 → 1 ligne). Donc PAS ici.
-- CE QUE CE FICHIER POSE (rejouable ; aucune fonction ; rien n'est retiré ; aucun DELETE) :
--   UNE GARDE qui lit l'interrupteur au moment où elle tourne (forme (a), modèle GF-05 433790) :
--   · interrupteur AUS → NOTICE, rien ;
--   · interrupteur AN  → role_permissions (teamleiter, X) on conflict do nothing, pour
--     X ∈ { lohn.select, lohnsatz.select, lohn.saetze_lesen } — trois droits de LECTURE (art 'lesen').
--   Le catalogue (standard = [] pour ces droits « Datenbank ») n'est pas touché ; aucune ligne de
--   app_state_schreibmatrix / app_state_bereich_standard ; aucun schreiben.* ni *.write.
--   Pourquoi (a) et pas (b) : un droit ajouté à un rôle ne lit pas d'interrupteur ; une greffe de
--   app_state_lese_urteil ne couvrirait pas les tables (RLS authorize('lohn.select')) et coûterait à
--   chaque lecture. L'ajout ne se fait qu'interrupteur AN, à la pose ou à l'allumage.
--   Ce qui reste fermé au Teamleiter : les lignes entières à € par personne (monatsabschluss,
--   buerokonfig, bueroabschluss : il garde la projection app_state_eigen_lesen), lohnfreigabe (Brutto).
-- INTERRUPTEUR : read_from["lohn:teamleiter_lesen"] = "an" (public.app_config, key = 'read_from').
--   AUS (clé absente, aujourd'hui) : aucune ligne écrite, octet pour octet.
-- ALLUMAGE (A seul) : poser la clé, PUIS rejouer ce fichier (c'est le geste d'ajout) :
--   update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:teamleiter_lesen":"an"}'::jsonb where key = 'read_from';
--   \i supabase/migrations/20261113433690_a11_teamleiter_lohn_lesen.sql
--   L'écran (DISPO_ALLOW.teamleiter, roles.js) n'ouvre pas encore les vues lohn/lohnauto/lohnmonat/
--   loehne sur cette base : c'est un lot client, hors de ce fichier.
-- ROLLBACK : retirer les trois droits par l'écran des droits (rechte_setzen, trace au journal) ;
--   repasser l'interrupteur AUS n'efface rien (pas de DELETE dans ce fichier).
-- Banc : src/__tests__/t42-sql/a11-teamleiter-lohn-lesen-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_rechte constant text[] := array['lohn.select', 'lohnsatz.select', 'lohn.saetze_lesen'];
  v_an boolean;
  v_n int;
begin
  -- 433690 A11
  v_an := coalesce((select c.value ->> 'lohn:teamleiter_lesen' = 'an'
                      from public.app_config c
                     where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
  if not v_an then
    raise notice '433690 A11 : read_from["lohn:teamleiter_lesen"] n''est pas "an" — rien (rejouer ce fichier à l''allumage)';
    return;
  end if;
  insert into public.role_permissions (rolle, permission)
  select 'teamleiter'::public.rolle, r
    from unnest(v_rechte) r
   where exists (select 1 from public.rechte_katalog k where k.recht = r and k.art = 'lesen')
  on conflict do nothing;
  get diagnostics v_n = row_count;
  raise notice '433690 A11 : % droit(s) de lecture paie ajouté(s) au teamleiter', v_n;
end
$do$;
