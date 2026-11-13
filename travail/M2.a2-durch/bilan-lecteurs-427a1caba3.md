# Bilan lecteurs — m2/a2-durch-min4-1113 @427a1caba3 (après merge du 37 @e40a89899d)
Base de comparaison : e40a89899d (worktree $HOME/wt-t37). lecteurs-complets : 5363/7809 (md5 bfb6bda41595c1dd6f613ebb14b8dc5c) < 80 % → lecteurs seuls, pas de suite entière.
Liste : filtre-transitif.mjs --propres = 5103 bancs ; p033-f1-doppeltipp-frage absent au vitest list. Piège v2, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node.

| partie | tests | rouges | rouge | rouge aussi sur e40a89899d ? | rouge aussi sur la PROD 5e92b454df ? (même message) | note |
|---|---|---|---|---|---|---|
| 00 | 6841 | 1 | design.klassen-existieren | OUI | OUI, même message | préexistant |
| 01 | 4941 | 4 | lauf4/kontrollen ② bis (porte kraftstoff d'un autre lot) | OUI | NON (vert sur la prod) | apporté par le 37 (pas par moi) ; règle 13:38Z : « latent » non accepté → au 37 |
| 01 | | | lauf4/sceaux-morts ② | OUI (12, même liste) | 10 sur la prod | +2 apportés par le 37 (rueckRepository.validieren/zuruecknehmen#kontrolle), ma liste = celle du 37 |
| 01 | | | lauf4/liens ⑧ (4 liens neufs « schalter_gemerkt » : lecture des interrupteurs 08, 22, 27) | NON | NON (sur la prod c'est ⑦ qui rougit, pas ⑧) | À MOI : table de jeu de la chaîne (liens.mjs --plan) |
| 01 | | | lauf4/leser-anker-poser ⑬ | NON (vert sur le 37) | OUI, même message | artefact de la chaîne (leser-anker-poser.mjs) |
| 02 | 6151 | 1 | w2-datenschicht (carte echtzeitKarte) | NON (vert) | NON (vert) | À MOI : carte de la chaîne (echtzeit-karte.mjs), en retard sur mes lectures d'interrupteurs ; je ne régénère rien |
| 03 | 7605 | 0 | — | | | |
| 04 | 5101 | 0 | — | | | |
| 05 | 5812 | 0 | — | | | |
| 06 | 5078 | 0 | — | | | |
| 07 | 5319 | 0 | — | | | |

Total : 5103 fichiers, 46848 tests, 6 rouges ; journaux du piège vides (0 tentative). Rouges à moi : liens ⑧ et w2-datenschicht (fichiers de la chaîne, régénérés au gel). leser-anker ⑬ : rouge aussi sur la prod (même message). Apportés par le 37 lui-même (rouges sur e40a89899d, verts ou différents sur la prod) : kontrollen ② bis, sceaux-morts ② (+2). Préexistant : design.klassen-existieren.
