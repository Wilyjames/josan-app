-- L3 « serveur sans droit retiré » — M1.allumage (clone M5), 13.11 ~21:10Z, programme v2.3 §L3. M4 SEUL exécute.
-- UNE CLÉ À LA FOIS : sonde AVANT → EIN staging → err24 0.3 à +15 min → EIN prod → err24 0.3 à +15 min → clé suivante.
-- Règle DÉJÀ : une clé déjà à sa valeur EIN dans la sonde AVANT sort de l'écriture ET du retour.
-- Migrations : toutes présentes dans la prod @4c2d28014c (git ls-tree) ; M4 vérifie qu'elles sont POSÉES (schema_migrations) avant EIN.
-- Fiches : docs/schalter/<fiche>.md de la prod. Aucune lecture de la prod par moi.

-- ① SONDE AVANT commune (attendu ∅ partout, sauf eigen_* : voir ⑨)
select k, coalesce((select value->>k from public.app_config where key='read_from'),'∅') as wert
from unnest(array['nk:zweite_meldung','kraftstoff:ma_nachtraeglich','chat:nach_abschluss','chat:nach_abschluss_tage',
  'josan.gedaechtnis','funktion.code_normalisieren','verlauf:archiv_tabelle','kraftstoff:wochen_archiv','ma:arbeitsunfall',
  'eigen_zeile','eigen_zeile.state:ist','eigen_eintrag.state:fuelreq','kvs:dokumente','dokumente:ma_beteiligt_schluessel']) as k;

-- ORDRE ET CONDITIONS (du plus sûr au plus délicat)
-- [1] nk:zweite_meldung=an (l.20 ; 432270 ; banc g20 pglite 19). Prête. Effet : la 2e déclaration s'ajoute au dossier NK ouvert.
update public.app_config set value = value || '{"nk:zweite_meldung":"an"}'::jsonb where key='read_from' returning value->>'nk:zweite_meldung';
--   RETOUR : update public.app_config set value = value - 'nk:zweite_meldung' where key='read_from';

-- [2] kraftstoff:ma_nachtraeglich=ein (l.21 ; 432230). CONDITION : sicht-l2 écran 314 « défauts vus : 0 » (nav37b wusq).
update public.app_config set value = value || '{"kraftstoff:ma_nachtraeglich":"ein"}'::jsonb where key='read_from' returning value->>'kraftstoff:ma_nachtraeglich';
--   RETOUR : update public.app_config set value = value - 'kraftstoff:ma_nachtraeglich' where key='read_from';

-- [3] chat:nach_abschluss=ein + chat:nach_abschluss_tage=30 (l.17 ; 418440). Les DEUX clés (l'audit ne nomme que _tage). N=30 = défaut de la fiche.
update public.app_config set value = value || '{"chat:nach_abschluss":"ein","chat:nach_abschluss_tage":"30"}'::jsonb where key='read_from'
  returning value->>'chat:nach_abschluss', value->>'chat:nach_abschluss_tage';
--   RETOUR : update public.app_config set value = value - array['chat:nach_abschluss','chat:nach_abschluss_tage']::text[] where key='read_from';

-- [4] josan.gedaechtnis=ein (l.16 ; 431320). Écrit des données de compte (historique, favoris, veilles). Staging d'abord, OBLIGATOIRE.
update public.app_config set value = value || '{"josan.gedaechtnis":"ein"}'::jsonb where key='read_from' returning value->>'josan.gedaechtnis';
--   RETOUR : update public.app_config set value = value - 'josan.gedaechtnis' where key='read_from';  (rien n'est perdu : tout revient au prochain EIN)

-- [5] funktion.code_normalisieren=ein (l.23 ; 429860). CONDITION : comptage AVANT de la fiche (§ « lignes portant une ancienne graphie ») = 0 ligne
--     → l'allumage ne change aucun verdict. ≠ 0 → STOP, liste des comptes (sans nom) à M1.allumage, la clé passe en L4.
update public.app_config set value = value || '{"funktion.code_normalisieren":"ein"}'::jsonb where key='read_from' returning value->>'funktion.code_normalisieren';
--   RETOUR : update public.app_config set value = value - 'funktion.code_normalisieren' where key='read_from';
--   Avant L4 l.30 (plan.sperre_serveur) : celle-ci d'abord (ordre du programme).

-- [6] verlauf:archiv_tabelle=an (l.14 ; 402120). CONDITIONS (fiche §4) : la copie du cron est faite ;
--     select public.eventlog_kv_tage_auslagern();   -- À BLANC : nicht_gesichert DOIT valoir 0
--     ET sicht-l2 écran 310 « défauts vus : 0 ».
update public.app_config set value = coalesce(value,'{}'::jsonb) || '{"verlauf:archiv_tabelle":"an"}'::jsonb where key='read_from' returning value->>'verlauf:archiv_tabelle';
--   RETOUR (tant que le geste auslagern(true) N'EST PAS fait) : update public.app_config set value = value - 'verlauf:archiv_tabelle' where key='read_from';
--   Le geste auslagern(true) N'EST PAS dans ce lot : il rend le retour plus lourd (fiche §4) → décision M4 à part, après 24 h sans plainte.

-- [7] kraftstoff:wochen_archiv=an (l.15 ; 431150). INTERDIT au registre (21:20Z l.245, l.258) « avant le correctif d'idempotence ».
--     Le correctif EST en prod : e5ce9728b7 (wagon train36 c912552df0, FAKTEN 0de814f4ba au 37 ; prod 4c2d le contient).
--     CONDITIONS : (a) M4 écrit au registre la LEVÉE de cet interdit ; (b) sicht-l2 2e passe K15-leitstand + K15-ma « défauts vus : 0 ».
update public.app_config set value = value || '{"kraftstoff:wochen_archiv":"an"}'::jsonb where key='read_from' returning value->>'kraftstoff:wochen_archiv';
--   RETOUR : update public.app_config set value = value - 'kraftstoff:wochen_archiv' where key='read_from';

-- [8] ma:arbeitsunfall=an (l.22 ; 432240). PAS SEULE : conflit avec FAUTE-ARBEITSUNFALL-01 (photo lue par 11 profils Dispo).
--     S'allume EN MÊME TEMPS que L4 l.27 arbeitsunfall:foto_nur_verbandbuch (classe D → phrase du propriétaire), ou après le tri R1.
--     Contrôle visuel : sicht-l2 313, 313-verbandbuch, 324. Preuve par profil en staging (fiche : « noch nicht erbracht »).
--   EIN  : update public.app_config set value = value || '{"ma:arbeitsunfall":"an"}'::jsonb where key='read_from';
--   RETOUR : update public.app_config set value = value - 'ma:arbeitsunfall' where key='read_from';

-- [9] eigen_zeile / eigen_eintrag (l.18–19). Le registre (11.11 ~15:30Z, l.79) dit : eigen_zeile.state:{9 clés} et
--     eigen_eintrag.state:{fuelreq,antraege,sonstige_antraege} = ein, staging et prod. La sonde ① tranche :
--     les clés par partie à « ein » → DÉJÀ, rien à faire. La clé générale « eigen_zeile » (toutes les parties, sans banc propre)
--     N'EST PAS proposée : la fiche dit que les autres parties « erben dieselbe Tür, ohne eigenen Bank ». Je la sors de L3.

-- HORS L3 tant que :
--   kvs:dokumente=tables (l.24) : question D2 du propriétaire jamais tranchée → phrase du propriétaire.
--   dokumente:ma_beteiligt_schluessel=ein (l.25) : seulement si la mesure dépasse 150 ms après 431340 + 432390/432400 posées.
