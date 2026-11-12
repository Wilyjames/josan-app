# RAPPORT M1.ba-14 — aides navigateur : la source du Chrome complet (12.11.2026)

Branche `m1/ba-14-aides-garde-1112`, tirée de la prod @41e9dfc9f7. Ligne de M1 (09:36Z) : corriger les AIDES de la prod, pas chaque banc. « pris » annoncé à A (…516t), M2 (…a8xp) et M3.chef-perf (…y6c8). **Aucun banc n'est modifié, aucun fichier de l'app.**

## Ce qui lançait le Chrome complet
Aides qui lançaient `executablePath: [CHROME_PATH, "/opt/pw-browsers/chromium"]` :
- 11 trouvées par le filtre transitif de ba-02 ;
- 5 de plus que le filtre ne voit pas. Leurs bancs nomment eux-mêmes le navigateur, si bien que la chaîne s'arrête au banc. Je les ai trouvées par `git grep` sur `src/**` hors `*.test.*`.

| Aide | Avant | Après |
|---|---|---|
| harnisch.mjs ×4 (corr-g3-divers, parcours-094, parcours-084, mod-mab3) et rev-components/harnisch-084.mjs | Chrome complet ; `vite build` avec l'env ENTIER du conteneur (seule la staging remplacée) ; dist réutilisé sans contrôle | headless-shell ; env `envOhneSupa()` + prod morte (`envTot()`) + staging au faux hôte ; dist vérifié et marqué, un dist sans marque est rebâti ; `CHROME` = « headless-shell est là » (même sens pour `skipIf`) |
| tank-buehne.mjs ×3 (mod-mab3, corr-g3-divers, preuves) | Chrome complet, WebSocket ouverts | headless-shell, `define: supaLeer()`, paquet vérifié hors du try (échec, jamais silence), WebSocket coupés |
| _buehne.js ×3 (parcours-093, rev-components, corr-g3-divers) | idem | idem (scène en mémoire vérifiée par `textPruefen`) |
| mod-rev-ma-design/_browser.js (vite dev) | Chrome complet, WebSocket ouverts | headless-shell, `define: supaLeer()`, `devEnvPruefen(server)`, WebSocket coupés |
| mod-gemeinsam/_chromium.js | Chrome complet | headless-shell, `supaLeer()` dans le define de rolldown, paquet vérifié, WebSocket coupés |
| u-styles-hotfix/_feuille.js | Chrome complet | headless-shell, WebSocket coupés (CSS seule) |
| parcours-068/sonde.mjs, preuves/p068-sonde.mjs (lancés par spawnSync) | Chrome complet ; build avec l'env du conteneur ; dist réutilisé | headless-shell ; VITE_SUPABASE_* retirées de l'env du processus, prod morte, staging au faux hôte ; marque + vérification du dist |
| scripts/v10/gemeinsam.mjs `chromePfad` | chemins du Chrome complet | **refuse sous vitest** (aucun banc ne l'appelle ; les outils de campagne hors banc restent tels quels) |

Garde commune NEUVE : `src/__tests__/_garde-aide-navigateur.mjs`.
- **Adresses mortes, jamais `undefined`.** Les adresses viennent de `scripts/lib/banc-ohne-prod.mjs` (FAUX_URL / FAUX_KEY, la règle d'A.chef-lib). Avec `undefined`, `src/supabase.js` retomberait sur l'adresse de prod écrite en dur ; c'est la première course qui me l'a montré.
- **La vérification ignore les valeurs mortes.** Sous vitest, `banc-ohne-prod` les pose lui-même dans `process.env`.

## Preuve
Conditions :
- garde @6dfaaf9adb dans l'arbre ;
- vitest ;
- `env -u` des 7 VITE_SUPABASE_* ;
- lanceur-piège de M2.

Ensemble des bancs : les 89 bancs dont les imports relatifs transitifs atteignent un fichier touché. Résolveur : import/require/import() et `path.join(HIER, …)` pour la sonde. Aucun de ces bancs ne lance lui-même un chemin d'exécutable.

| Course | Résultat | Tentatives sortantes |
|---|---|---|
| 1 (garde stricte sur le serveur de dev) | 87/89 ; les 2 p002 arrêtés par `devEnvPruefen` sur les adresses mortes de banc-ohne-prod, faux positif corrigé | **0** |
| 2 (adresses mortes posées) | 73/89 ; `containerWerte` comptait les valeurs mortes, faux positif corrigé | **0** |
| **3 (finale)** | **89/89 fichiers, 917 verts, 1 sauté** (`lauf4/banc-jourjeu`, `describe.skipIf(!JOUR)`, déjà sauté en prod) | **0** — aucun CONNECT, Google compris |

Aucune assertion retirée, aucune borne montée, aucun skip ajouté. `./dist` retiré après la course.

## Déclarés, non touchés
- `src/modules/dispoteam/__tests__/outils/team-captures.mjs` : un outil de captures lancé par node, qu'aucun banc n'importe. Le banc statique l'exempte nommément.
- `src/__tests__/rev-datencenter-1111/fautes/h7-tablette-aktionen-spalte.rouge.js` : un fichier FAUTE d'un autre poste. Vitest ne le ramasse pas (`.rouge.js`).
- `scripts/v10/lauf4/ecran/spielen.mjs` : le chemin d'exécutable n'existe que dans sa fonction principale en ligne de commande. Les bancs n'importent que ses fonctions.
- Course parallèle préexistante : `parcours-084-1111` et `rev-components-1111` bâtissent le MÊME dossier `/tmp/josan-parcours-084-dist`. Un `vite build` a échoué une fois sur ce dossier (course 2), puis a passé à la course 3. Ce n'est pas lié à la garde. Je le signale au propriétaire.
- Mes bancs p099, p099b et p015 (déjà livrés) posaient `undefined` ; voir la remarque sur les adresses mortes. Le réseau y était coupé et la course passait sous le piège, mais la règle d'A veut des adresses mortes. Correction proposée à M1.

## POINT D'ARRÊT
Livré ; RENDU WAGON à A. Ensuite : T51 W1, toujours au point d'arrêt 1.
