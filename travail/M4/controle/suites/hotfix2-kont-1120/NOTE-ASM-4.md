# ASM · tranche 4/8 sur 9811479a36 (tree 9cf47bbbc1e2), sous le piège, --maxWorkers=2, en parallèle avec la tranche 3

Résultat : 4 fichiers rouges (13 tests), 1106 fichiers verts, 1 sauté (1112). Tentatives sortantes : 13 (11 accounts.google.com, 2 android.clients.google.com ; chromium complet des anciens bancs).
Pour chaque rouge : relancé seul, hors piège, --maxWorkers=1, sur le candidat (whk2) puis sur 6303709c3d (wbase4).

1. modules/demo/wache2-der-katalog-ist-die-kopie-der-doktrin : rouge seul sur le candidat. Message : « 20261120094200_hf_vertrag_kontingent_durchgehend.sql : une écriture vers tabellen_klassen de forme inconnue (do $do$ … to_regclass('public.tabellen_klassen') … insert …) ».
   → DÉFAUT DU HOTFIX (migration). DÉJÀ CORRIGÉ dans la tête finale 164573f894 : la migration y est réécrite (+5/−11). wache2, joué seul sur 164573f894, donne 8/8 vert.
2. t18/t18-worker-tabellen-pglite (11 tests) : vert seul sur le candidat → CHARGE (double tranche).
3. sans-collision/sc1-ma-eigene-zeile-pglite (AUS) : vert seul sur le candidat ; rouge seul sur la base (délai de 20 s) → CHARGE / HÉRITÉ.
4. lib/tutorial/tutorial-moteur-monde-chapitres « zéro ancre citée et absente » : vert seul sur le candidat ; rouge seul sur la base → CHARGE sur le candidat (hérité sur la base).

La passe finale 3-4 sur 164573f894 (passe-finale.sh, une tranche à la fois) est lancée.
