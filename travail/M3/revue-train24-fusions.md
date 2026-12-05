# Relecture indépendante — fusions de M3 du train24, par M11, 05.12

**Verdict : GO sur m3/train24-1205 @4673c252db** — seulement les fusions de M3 (62e12f188e, 25b30fb6b8) et la régénération 4673c252db.

## Constats
1. **Seuls les fichiers en conflit portent une résolution manuelle.** J'ai recalculé chaque fusion avec `git merge-tree --write-tree` (git 2.43).
   - 62e12f188e (8425b97434 + c42d1bb9e2) : elle ne s'écarte de l'arbre automatique que sur ses 5 fichiers en conflit, à savoir ETAT-CIBLE.json, vertretung-pglite et les 3 fichiers lauf4 ANKER, LIENS-LAUF-4 et LIENS-PLAN.
   - 25b30fb6b8 (+ 9544f12474) : même chose, sur ses 5 fichiers en conflit : ETAT-CIBLE.json/.md, tagesbericht-basis-pglite, vertretung-pglite et manifest-abweichungen.
   - Aucun fichier de code n'est touché à la main.
2. **Aucune ligne perdue, aucune ligne inventée.** Pour chaque fichier en conflit, je compare chaque ligne ajoutée par chaque parent depuis la base de fusion au résultat, en ignorant seulement la virgule finale.
   - Résultat sur ETAT-CIBLE.json, ETAT-CIBLE.md, tagesbericht-basis-pglite et manifest-abweichungen : 0 perdue, 0 neuve, dans les deux fusions.
   - vertretung-pglite (une liste sur une seule ligne) est comparé comme ensemble : 8425 (170) ∪ c42d (171) = 172 exactement ; puis 172 ∪ Admin (169) = 173. La liste est triée et sans doublon. Les ajouts sont 100930, 100940 puis 102200 ; rien d'autre.
3. **Registres** :
   - ETAT-CIBLE.json est un JSON valide, avec `eintraege` = 309 et 0 doublon (quelle, cle).
   - ETAT-CIBLE.md fait 74 lignes, avec les deux lignes gardées.
   - Le manifeste est un JSON valide ; 101100, 102200 et 112300 y figurent une fois chacun.
   - tagesbericht-basis-pglite : la ligne 112 vient d'Admin (102200 après 220000, avec son commentaire, l.114), la ligne 113 de Mein Zwilling (112300).
4. **Le delta est égal à l'union** (point 2 de la demande).
   - `git diff --name-only 8425b97434 4673c252db` donne 65 fichiers. C'est exactement l'union de `e3873c04c0..c42d1bb9e2` et de `2a6dfe85c4..9544f12474` (bases de fusion) : 0 fichier en plus, 0 en moins.
   - Sur ces 65 fichiers, 55 sont identiques octet pour octet (même blob) à la version d'un parent : 50 à c42d, 5 à Admin.
   - Les 10 autres sont :
     - les 5 registres vérifiés en 2 et 3 ;
     - App.jsx et `_patchStand.js`, fusionnés automatiquement (voir 5) ;
     - les 3 fichiers lauf4 régénérés (voir 6).
5. **App.jsx : MEINZWILLING et M9 coexistent.**
   - Face à c42d, il ne reste que les 2 lignes de MEINZWILLING (l.719 et 6129). Face à 8425, il ne reste que la ligne de M9 (l.4735). Ces lignes sont disjointes, et App.jsx a toujours 22520 lignes.
   - `_patchStand.js` garde à la fois le basisSha256 que M9 a réépinglé (9cb1d056…) et la couche MEINZWILLING [719, 6129].
   - app-kopplung, erfassungs-stand et tb-ersatz (⑪, avec la couche MZ) sont verts : la recomposition « base + couches = App.jsx » tient avec les deux.
6. **lauf4 régénéré.** J'ai relancé `liens.mjs` en TZ=Europe/Berlin sur 4673c252db. Seul `erzeugtAm` change ; j'ai restauré le fichier sans commit.
   - ANKER-APP-A-POSER : le compte des ancres passe de 5 647 à 5 652 face à 25b30fb6b8.
   - LIENS-PLAN : seule la date change.
7. **Bancs rejoués** (TZ=UTC, puis TZ=Europe/Berlin) : tagesbericht-basis, dont ⑫ ; vertretung ; dialog ; zwilling-admin-voll-1205 ; app-kopplung ; erfassungs-stand ; mein-zwilling-1205 (client) ; tb-ersatz-bericht-tag ; m10-mein-zwilling-1205 (pglite et Chromium).
   - Résultat : 10 fichiers, **243/243** dans chaque fuseau.
   - `kontrollen --pruefen` donne rc 0 (en Berlin). `db-manifest vergleich` donne 0 écart (2717 acceptés).
8. **Précision sur ⑫.** ⑫ trouve 0 fonction tagesbericht* après l'inverse, mais 102200 et 112300 sont hors de son monde : la liste les exclut, et un commentaire le dit (l.114-115). ⑫ ne joue donc pas leurs inverses.
   - Ces deux inverses sont prouvés dans leurs propres bancs : admin ⓒ (55000 sous la clé, la fonction d'hier à l'octet) et mein-zwilling ⑥. Les deux sont verts ci-dessus.
   - À la pose, un retour arrière complet doit jouer d'abord les inverses 112300 et 102200, puis l'inverse de base.
9. **Hors de cette relecture** : le contenu de c42d1bb9e2 (relu par RC et M40-RV) et du lot Admin, ainsi que la preuve 137 C, qui reste à M3 à la pose.
