83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb
NOTE CTRL, tranche 4/8, HN5 @0d7d3389d3. Elle vaut aussi pour 726322de76, qui n'ajoute que docs WORTLAUT. 08:57Z.
Worktree propre /home/user/wt-h5. Build aux adresses fausses : exit 0. Même commande que passe-finale.sh 4, plus le rapporteur json (c12).
Résultat : 1127 fichiers, dont 1120 verts, 5 rouges, 1 sauté et 1 entièrement sauté parce qu'il a échoué. Tests : 10100 verts, 13 rouges, 118 sautés.

ROUGES, chacun joué SEUL et classé :
1. lauf4/modelle-im-journal (2) : BRUIT CONNU, clone superficiel.
2. sans-collision/sc1-ma-eigene-zeile-pglite (1) : joué seul, 50/50 → CHARGE.
3. t18/t18-worker-tabellen-pglite (9) : joué seul, 13/13 → CHARGE (PGlite lourd sous double charge).
4. lib/tutorial/tutorial-moteur-monde-chapitres (1) : joué seul, 30/30 → CHARGE.
5. ln/hotfix-1113-register-v5-rendu-browser : le fichier échoue, et ses 104 tests sont sautés, au lancement du rendu navigateur (rendu-v5.mjs). C'est l'HÉRITÉ connu (register-v5 browser, environ 2 h, déjà rouge avant HN3).
→ 0 DÉFAUT DU TRAIN dans la tranche 4.

SAUTÉS, nommés par le json (c12) :
- v3f/v3f-lohn-server : 12/12 sautés, skipIf(!DA), banc serveur. Il est de la famille v3f de la liste de référence. Environnement, aucun lot de HN5.
- register-v5 : sauté parce que le fichier a échoué (voir 5).
Les 117 autres tests sautés sont dispersés dans des fichiers verts.

Rejeux imposés sur 0d7d3389d3 : S145-S150 + agenten-responsive-planung + src/modules/kraftstoff → 173 fichiers, 1609/1609. Sur 726322de76 : tous les lecteurs de WORTLAUT sont verts (n486 ⑨ = env CTRL).
Build CTRL : index-DEtoqbm8.js (md5 6922378e888a).
VERDICT TRANCHE 4 : VERTE.
