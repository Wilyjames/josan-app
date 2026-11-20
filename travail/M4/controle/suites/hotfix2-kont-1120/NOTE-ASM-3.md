# ASM · tranche 3/8 sur 9811479a36 (tree 9cf47bbbc1e2), sous le piège, --maxWorkers=2

Résultat : 4 fichiers rouges (5 tests), 1105 fichiers verts, 3 sautés (1112). Tentatives sortantes : 46 (36 accounts.google.com, 9 android.clients.google.com, 1 redirector.gvt1.com).
Pour chaque rouge : relancé seul, hors piège, --maxWorkers=1, sur le candidat (whk2) puis sur 6303709c3d (wbase4). La tranche 4 tournait en même temps, donc la machine était chargée.

1. design.scroll-ueberall EXT-22 ② Stammdaten 1920×1080 : vert seul sur le candidat. → CHARGE / MILIEU (navigateur sous charge). Pas un défaut du hotfix.
2. lauf4/register-spalten ⑦ : « Test timed out in 20000ms ». Rouge seul sur le candidat ET sur 6303709c3d. → HÉRITÉ (délai de 20 s, sensible à la charge).
3. lohn-1118/monat-zu-antraege-pglite :
   - cas « AUS (défaut) » : délai dépassé, rouge seul sur le candidat ET sur la base → HÉRITÉ ;
   - cas « AN » : vert seul sur le candidat → CHARGE.
4. zero-pr-1111/pr-tl-c-02-03 (c-03 témoin 15:45) : vert seul sur le candidat. Sur la base, c'est c-02 qui rougit (instable) → CHARGE / INSTABLE, préexistant.

Aucun DÉFAUT DU HOTFIX trouvé en tranche 3.
Les 46 tentatives sortantes viennent du chromium complet lancé par d'anciens bancs (même constat que M6 1-2). Aucune adresse de l'app.
