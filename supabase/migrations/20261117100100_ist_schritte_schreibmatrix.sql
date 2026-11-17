-- ============================================================
--  LOHN 1117 (17.11.2026, mesure M6.CTRL sur hf/1126 cand6) — LA PORTE
--  bestaetigungRepository.antwortDurchIstzeit ENTRE A LA MATRICE DU SERVEUR.
--
--  Le lot « Istzeit de la Lohnbuchhaltung » (cle lohn:ist_schritte_schreiben_1117,
--  AUS) declare, dans src/modules/bestaetigung/repository.js :
--    wache: torWache("bestaetigung", { je: { antwortDurchIstzeit: "durchfuehrung" } })
--  La matrice cote serveur (BUGS-947-001, app_state_schreibmatrix) est derivee du
--  code AU NIVEAU DU FICHIER (banc bugs947/l15, josan-v2-001, clause 6 « le semis
--  ne peut pas deriver du code ») : le domaine `durchfuehrung` vaut donc pour les
--  trois cles gardees de ce repository. Sans ces lignes le banc compte une derive.
--
--  CE QUE CES LIGNES OUVRENT, DIT SANS DETOUR (mesure du banc
--  src/__tests__/lohn-1117/ist-schritte-schreibmatrix-pglite.test.js, droits de
--  PRODUCTION, tous les roles x les trois cles, sans puis avec) : la matrice juge
--  en OU. UN SEUL role change : le Lohn peut desormais ecrire state:erinner et
--  state:planungsfaelle par la porte REST (42501 -> ok). state:warueck ne change
--  pour personne ; aucun autre role ne change ; personne ne perd.
--  Cote client rien ne change : torWache juge toujours chaque methode au domaine
--  `bestaetigung`, sauf antwortDurchIstzeit — qui, elle, n'ecrit QUE state:conf2
--  (hors matrice : le Lohn l'ecrit sans comme avec ces lignes) et exige en plus la
--  cle allumee et le role lohn de la session. Ces trois lignes ne sont donc PAS
--  necessaires au geste : elles tiennent l'egalite « matrice = code » du banc l15.
--
--  ADDITIF : aucune ligne retiree, aucune donnee touchee, ni fonction ni table.
--  Le domaine `durchfuehrung` existe deja avec son standard (roles.js) : aucune
--  ligne de app_state_bereich_standard ne change. REJOUABLE (on conflict do nothing).
--  ROLLBACK :
--    delete from public.app_state_schreibmatrix
--     where bereich = 'durchfuehrung'
--       and grundschluessel in ('state:erinner', 'state:planungsfaelle', 'state:warueck');
--
--  ECRITE, JAMAIS APPLIQUEE PAR CETTE LIGNE : la pose appartient a la coordination.
-- ============================================================
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:erinner', 'durchfuehrung'),
  ('state:planungsfaelle', 'durchfuehrung'),
  ('state:warueck', 'durchfuehrung')
on conflict (grundschluessel, bereich) do nothing;
