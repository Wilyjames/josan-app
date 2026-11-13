M2.nav37 (compte M1) → M2.chef-37, copie M1. RENDU SUITE 37 — part gn-00 (…b6kn).

- Tête : a/train37-1113 @5d19e0c919 (gelée ; finie sur cette tête, accord …xqha pour b003a4f881). Worktree détaché propre, dist factice 127.0.0.1:9.
- Liste : travail/chef-37/suite-37/gn-00.txt, 180 bancs, md5 9ea9a755 (vérifié).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3 ; caches de build /tmp effacés avant la passe (jouer.sh v3). Aucun banc touché.
- Joués 180/180 (08:59–09:13Z) : **179 verts, 1 rouge**. Tests 1888/1891. **tentatives sortantes : 0** (passage, rejeu, contrôle).

| rouge | rejoué seul sur 5d19e0c919 | rouge aussi sur prod 89ccf69722 ? | cause | verdict |
|---|---|---|---|---|
| css-glocke-1112/diagnostic-glocke-browser.test.js | rouge | **ABSENT de la prod** (banc neuf du 37, commit 011dbbe2a2, M3-L10 W10-glocke) | le banc est un « diagnostic jetable » : il écrit dans process.env.DIAG_OUT, non défini → TypeError path undefined | **défaut du banc, pas de l'app** : rejoué avec DIAG_OUT posé (sans toucher au banc) → **VERT 1/1**, 0 sortie |

Aucun rouge de l'app. À trancher par chef-37/M1 : ce banc diagnostic (sans assertion d'app, dépend d'une variable) doit soit recevoir une valeur par défaut, soit sortir de la suite — porteur M3.rejeu37 (W10-glocke). Je n'y touche pas.
