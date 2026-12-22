-- =============================================================================
-- 20261219506321 · N3 PROGNOSE GEGEN IST — L'IST NOMMÉ À LA SAUVEGARDE (concept V2 §13.4 et §13.5)
-- (compte 2, lot I166c, 19.12.2026 ; PROPOSITION : pose = compte 1, jamais en prod ni en staging par le compte 2).
-- §13.4 : « Conserver la prévision avec date d'émission, horizon, périmètre, données utilisées et version de règle. À l'échéance,
-- comparer avec un réalisé défini à l'avance. » §13.5 : « Le point de comparaison Ist doit être nommé au moment de la sauvegarde. »
-- La table n3_prognose_ist (20261213660000) garde la date, l'horizon (montag − genommen_am) et le périmètre (KW, genre), mais ni
-- l'Ist visé, ni la version de règle, ni les données utilisées.
--
-- ADDITIF SEULEMENT : trois colonnes NULLABLES. Aucune ligne existante touchée (elles restent à null = « nicht gelesen » pour le
-- lecteur V2 src/modules/v2/gedaechtnis/lesen/prognose134/prognoseEcht.js, clé concept:v2_prognose_echt_1219, AUS).
--   · ist_art       : 'plan' (plan relu après la semaine) | 'ausfuehrung' (exécution constatée) | 'nachweis' (LN acceptés) ;
--   · regel_version : la version de la règle de calcul (texte court, ≤ 80) ;
--   · quellen       : les sources utilisées (tableau JSON de noms, ≤ 2000 caractères).
-- AUCUNE porte redéfinie : n3_prognose_ist_merken / _lesen / _darf / _an restent tels quels (ils n'écrivent ni ne rendent ces
-- colonnes ; les remplir = un geste du compte 1 sur merken, hors de cette proposition). AUCUN GRANT / REVOKE : le droit de
-- table (grant select to authenticated) couvre les colonnes neuves ; RLS et policy n3_prognose_ist_lesen inchangées.
-- Aucune donnée de santé, aucune donnée de paie. Rejouable (if not exists). Aucune garde qui lève à la pose.
-- ROLLBACK : supabase/rollback/20261219506321_n3_prognose_ist_ist_felder_inverse.sql
-- BANC : src/__tests__/c2-besoins-i166c-1219/prognose-ist-felder-pglite.test.js
-- =============================================================================

alter table public.n3_prognose_ist
  add column if not exists ist_art text
    constraint n3_prognose_ist_ist_art_ok check (ist_art is null or ist_art in ('plan', 'ausfuehrung', 'nachweis')),
  add column if not exists regel_version text
    constraint n3_prognose_ist_regel_version_ok check (regel_version is null or length(regel_version) between 1 and 80),
  add column if not exists quellen jsonb
    constraint n3_prognose_ist_quellen_ok check (quellen is null or (jsonb_typeof(quellen) = 'array' and length(quellen::text) <= 2000));

comment on column public.n3_prognose_ist.ist_art is
  'I166c (19.12.2026) : Ist nommé à la sauvegarde (§13.5) : plan | ausfuehrung | nachweis. Null = nicht gelesen.';
comment on column public.n3_prognose_ist.regel_version is
  'I166c (19.12.2026) : version de la règle de calcul de la prévision (§13.4). Null = nicht gelesen.';
comment on column public.n3_prognose_ist.quellen is
  'I166c (19.12.2026) : données utilisées, tableau JSON de noms de sources (§13.4). Null = nicht gelesen.';
