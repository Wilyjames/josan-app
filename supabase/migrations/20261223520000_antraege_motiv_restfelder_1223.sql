-- =============================================================================
-- 20261223520000 · A3-PERSONAL (23.12.2026, lot 2) — LE MOTIF D'UN ANTRAG : LES CHAMPS OUBLIÉS.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en production.
--
-- POURQUOI. 20261118090000 (Urlaub, Gespräch, Sonstige) et la règle Krank cachent le motif d'un autre à qui n'a pas le droit
--   de le lire. Des champs écrits par la porte de décision n'y étaient pas :
--     · antragGrund    : le texte de la personne, gardé quand le motif du refus prend sa place dans `grund` ;
--     · entscheidGrund : le motif de la décision ;
--     · zurueckGrund   : le motif du retrait ;
--     · aenderung.grund / aenderung.entscheidGrund : le motif d'une demande de changement d'un congé accordé ;
--     · Krank seulement : kommentar, begruendung, text, thema, notiz, dateien, rueckfrage, antwort.
--   Un profil sans le droit les recevait donc dans son navigateur.
-- QUOI. Ces chemins s'ajoutent aux règles existantes de la spec de state:antraege. Mêmes droits, même « durch » : un champ caché
--   ABSENT à l'écriture reprend la valeur du serveur, rien ne se perd. Restent lisibles : qui, quand, typ, statut, et d'une
--   Änderung : art, von, bis, status.
-- DROITS. Aucun élargi : la règle ne fait que cacher davantage. L'auteur lit toujours ses propres demandes entières.
-- NON TOUCHÉ : role_permissions, les fonctions, les données.
-- INVERSE : supabase/rollback/20261223520000_antraege_motiv_restfelder_1223_inverse.sql. REJOUABLE.
-- BANC : src/__tests__/antraege-motiv-1117/motiv-restfelder-1223-pglite.test.js
-- =============================================================================
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{ohne}', (
     select jsonb_agg(
              case when (r ? 'motiv1117') or (r #>> '{wenn,typ}' = 'krank' and r ->> 'durch' = 'state:antraege')
                   then jsonb_set(r, '{pfade}', (r -> 'pfade') || coalesce((
                          select jsonb_agg(x.p order by x.n)
                            from (values
                                   (1, '["*fremd","antragGrund"]'::jsonb, false),
                                   (2, '["*fremd","entscheidGrund"]'::jsonb, false),
                                   (3, '["*fremd","zurueckGrund"]'::jsonb, false),
                                   (4, '["*fremd","aenderung","grund"]'::jsonb, false),
                                   (5, '["*fremd","aenderung","entscheidGrund"]'::jsonb, false),
                                   (6, '["*fremd","kommentar"]'::jsonb, true),
                                   (7, '["*fremd","begruendung"]'::jsonb, true),
                                   (8, '["*fremd","text"]'::jsonb, true),
                                   (9, '["*fremd","thema"]'::jsonb, true),
                                   (10, '["*fremd","notiz"]'::jsonb, true),
                                   (11, '["*fremd","dateien"]'::jsonb, true),
                                   (12, '["*fremd","rueckfrage"]'::jsonb, true),
                                   (13, '["*fremd","antwort"]'::jsonb, true)
                                 ) as x(n, p, nur_krank)
                           where (not x.nur_krank or r #>> '{wenn,typ}' = 'krank')
                             and not ((r -> 'pfade') @> jsonb_build_array(x.p))), '[]'::jsonb))
                   else r end
              order by t.n)
       from jsonb_array_elements(s.spec -> 'ohne') with ordinality t(r, n)))
 where s.grundschluessel = 'state:antraege' and jsonb_typeof(s.spec -> 'ohne') = 'array' and jsonb_array_length(s.spec -> 'ohne') > 0;
