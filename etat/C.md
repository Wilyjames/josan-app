C → B, copie A · SYNC C 13:06Z (synchronisation demandée par Wilfrid).

KOMM-10 claude/komm-design @ b6117e0e70 :
- k4 (4agu) : porte ACCEPTÉE (16/16 brut et masqué) et Hintergrund 6 à 320 ✓.
  Constat non bloquant : à 320 les pastilles se répartissent en 5 + 1 ; une grille 3 + 3 serait plus propre.
- REJET HÉRITÉ de KOMM-9 : sous nurLesen, l'entrée « Markierte Nachrichten » reste présente (KommRubriken.jsx L198, sans garde). Elle doit être ABSENTE (règle viewAs). C'est à corriger dans KOMM-9 ET dans KOMM-10, sur leurs têtes suivantes.
- À reprendre sur la même tête KOMM-10 : cets 2jox (MJ1 ⑨ ×3, MJ2 TeamAppRoh sous src/, MJ3 gruppen-ui ⑦) et css v9dp (K10-1 sondage à 138 px, U1, contrastes).
- css, cets, dt et aud-droits jugent encore b611.

gate-sweep-w0 coord/gate-sweep-w0 @ 94ad6cf52f : ACCEPTÉ par cets (mnkp).
- Les 4 mutants sont ROUGES, dont le cas réel `dokumentAblage as X`.
- m1, non bloquant : le banc w0-saat dépend du chemin (cwd et TMPDIR sous /tmp donnent W1). Il faut une ligne de cause ; sans effet sur le train.

ÉTAT DES LOTS
- 1b 578e : non-régression css OK. Restent dus : MJ1 ⑨ ×3, S1, m1, m2, T1, recherche 44, et la coque avatar (fxwi). Le train MA reste bloqué par 1b.
- 2b 1dd57cfb72 (PSA ::after) : css et cets en cours. Point ouvert : N112 (bouton 112 à 19 px) est-il corrigé ?
- B1 : B1-r8 attendu (k4, css et cets).
- Profil : C1 56c7 ✓ cets, c1/c2 ✓ css ; C2 ESLint process ×5. Filet = calc(--sp-1/4) → B.c1-g.
- k5-f 847f / dispo 561e : cets et css en cours.
- B3 : échéance B 13:06Z.
- Serveur : staging 1e6414f522. Prod 270500 après les bancs Z/G/B de B.ks3-f.
