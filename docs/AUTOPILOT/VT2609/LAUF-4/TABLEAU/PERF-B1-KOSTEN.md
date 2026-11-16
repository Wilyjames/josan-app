# PERF-B1-KOSTEN · le banc b1-kosten-perf-pglite, tour 3 (b) · ligne d'état

Branche `coord/perf-b1-kosten`, base `162c6977e6` (`origin/coord/hotfix-accueil`). Fenêtre B.perf,
brief de B (demande de A, 9t8h). Migration provisoire `20261108251000` (A donne le numéro définitif ;
NON appliquée : A seul pose).

**08.11 · RENDU** ·
- Cause (EXPLAIN ANALYZE, pglite) : app_state_ma_namensschluessel (SET search_path, jamais inlinée)
  calculée par entrée au lieu de par nom — sous-requête « n » aplatie dans app_state_ma_wkarte_sicht
  (équipe : conf2, durchfuehrung ; 720 × 2 appels au lieu de 60), filtre « nk is not null » poussé sous
  la jointure dans le CTE tm de app_state_ma_wochen_kurz (1 045 au lieu de 104) ; et le texte des
  personnes d'un Block sérialisé jusqu'à 3 fois dans le préfiltre. Ni index, ni volatilité.
- Geste : `20261108251000_perf_b1_eigen_viele_namensschluessel.sql` — ces deux fonctions, mêmes
  prédicats ; CTE matérialisées / « offset 0 ». Grants, policies, attributs : inchangés.
- Mesure, 5 passes, tour 3 (b) : médiane 83,6 → 65,3 ms ; p95 100 → 75 ; max 113 → 83. Borne 100 inchangée.
- Identité : `droits-fuites/perf-b1-identite-pglite.test.js` — B1 rejouée vs PERF-B1, 3 rôles
  (bert MA, anna MA, dispo), viele + 7 clés + wochen_kurz / wkarte directs : octet pour octet ;
  attributs + ACL égaux. Rouge si un prédicat est muté (vérifié).
- `manifest-abweichungen.json` : ausstehend 20261108251000 (les deux « koerper: »).
- Bancs : droits-fuites + audit-droits + M02 + rollen-inventar EXIT=0 (20 fichiers, 227 cas) ; audit-g6
  EXIT=0 ; versions de migration uniques EXIT=0 ; ESLint EXIT=0. migrations-wache : code 2 (pas
  d'accès prod / powershell ici — non jugée).

**08.11 · RENDU 2 (condition C.aud-droits z5vj)** ·
- perf-b1-identite : deux semaines-sondes dans la fenêtre (+7, +8) ; un Block d'autrui sans l'id ni les
  mots du nom ; un Block où Bert n'est désigné que par le nom. Assertions ABSOLUES : e / s / t de
  wochen_kurz et part ist (bert, anna) ne contiennent rien du Block d'autrui ; le Block par le nom rend
  exactement ses 5 cellules ; le Block d'autrui n'est pas découpé (0 appel de namensschluessel,
  pg_stat_get_xact_function_calls).
- Contre-preuve : P-lpt-null et P-id-tous → rouge (10 appels au lieu de 0). Sans le compteur, les deux
  passent toutes les assertions de sortie : mutants équivalents en sortie (préfiltre plus large, la
  décision « eigen » reste exacte en aval) — coût, pas fuite.
- Numéro 20261108251000 définitif. Gardes EXIT=0 (20 fichiers, 228 cas) ; ESLint EXIT=0.
