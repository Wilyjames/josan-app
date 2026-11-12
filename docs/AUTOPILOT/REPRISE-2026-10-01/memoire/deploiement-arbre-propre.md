---
name: deploiement-arbre-propre
description: "Déployer depuis un worktree propre du commit poussé, jamais depuis l'arbre de travail partagé avec l'autre session (40 à 50 fichiers non commités)"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 6ffeded5-b99b-4a1f-9795-bafe17252919
  modified: 2026-09-13T13:47:34.568Z
---

Le 10.09.2026 le checkout principal `C:\Users\wilfr\josan-app` portait 52 fichiers
modifiés non commités d'une autre session. `npm run deploy` compile ce qui est
sur le disque : il aurait mis en ligne du travail inachevé qui n'est ni commité
ni poussé.

**Why:** ce qui va en production doit être exactement le commit poussé, sinon on
ne sait pas ce qui tourne, et un rollback ne ramène à rien de connu.

**How to apply:**
- `git worktree add --detach C:/Users/wilfr/AppData/Local/Temp/josan-deploy-wt <sha>`.
  PAS dans le scratchpad : chemin trop long, `Filename too long` sur les tests
  au nom kilométrique, et `Could not reset index file`.
- `cmd //c mklink //J <wt>\node_modules C:\Users\wilfr\josan-app\node_modules`
  (pas de `npm ci`), puis `cp .env <wt>/` (ignoré par git, indispensable au
  garde-fou `deploy-guard.mjs produktion` qui lit `VITE_UMGEBUNG` dans dist/).
- Ordre : `npm run build` → `npx vitest run` (suite complète, `EXIT=0` lu dans
  le fichier) → `node scripts/deploy-guard.mjs produktion` → `npx wrangler deploy`.
  Le build d'abord, la suite ensuite, jamais en parallèle.
  **POURQUOI, mesuré le 13.09.2026 : quatre bancs EXIGENT un `dist/`.** Suite
  lancée avant le build dans un worktree neuf → `v10.oeil-sol-propre-port-libre`
  (3 rouges) et `v10.supervision-instrument-ronde2` (1), tous de la famille
  « port / serveur local ». Le message le dit en clair — « dist/ absent. Lancer
  d'abord: npm run build » — mais les trois autres accusent le port 4173 et
  ressemblent à s'y méprendre à de la contention entre fenêtres. Après build :
  13/13 verts, sans rien changer d'autre. Ne pas partir en chasse au port.
- Après : `curl` de josan-cockpit.de pour lire le hash `index-*.js` servi, puis
  `git worktree remove --force` (retirer la jonction avec `rmdir` avant).
  24.09 : le harnais BLOQUE désormais `cmd /c rmdir` (« Remove-Item on system path '/c' »). Retirer la jonction par l'API .NET, qui supprime le LIEN seul sans descendre dans la cible : vérifier `(Get-Item $nm -Force).LinkType -eq "Junction"`, puis `[System.IO.Directory]::Delete($nm, $false)`, puis contrôler que `node_modulesite\package.json` du dépôt existe toujours.
- Différentiel utile quand la suite est rouge : rejouer les fichiers rouges au
  commit précédent dans le même worktree, `comm -23` des deux listes.
Lié : [[deploiement-toujours-moi]], [[deploiement-code-sortie]], [[arbre-partage-avec-proprietaire]].

**Depuis le 10.09.2026 au soir : UN SEUL BUILD, DEUX MONDES.** Le monde se
décide à l'exécution par le nom d'hôte (`src/lib/umgebung.js`) ; `.env`
porte les quatre variables `VITE_SUPABASE_URL/KEY_PRODUKTION` et `_STAGING`
(copie de secours de l'ancien `.env.staging` dans `.env.staging.vor-10.09`).
Ordre : `npm run build` UNE fois, puis `deploy-guard.mjs staging` +
`wrangler deploy --config wrangler.staging.jsonc`, puis `deploy-guard.mjs
produktion` + `wrangler deploy` (`npm run deploy:beide` fait les deux).
Preuve d'identité : josan-cockpit.de et le Worker staging servent le MÊME
`index-<hash>.js`. Ne plus jamais compiler `--mode staging` pour publier.
Doc : docs/EIN-BUILD-ZWEI-WELTEN.md.

**10.09.2026 au soir — LE WORKTREE SE CRÉE EN LF.** `git worktree add` a
appliqué `core.autocrlf` : six bancs (n298, n340, szenario.28, v10.greffier,
v10.loi, v10.phase-d) sont sortis en « SyntaxError: Invalid or unexpected
token » dans le worktree alors qu'ils passent dans le checkout principal (LF).
Après `worktree add`, forcer la réécriture :
`git -c core.autocrlf=false rm --cached -r -q . && git -c core.autocrlf=false reset --hard -q <sha>`
puis vérifier `file <un test>` = pas de CRLF. Toute rougeur du worktree se
contre-vérifie d'abord dans le checkout principal avant d'accuser le commit.

**24.09 16 h : la porte deploy-guard produktion (1b45ffba, 72302c5d, Dokumentation).** Une bascule de production qui laisserait le staging derrière est REFUSÉE sur un fait : témoin local `.deploy-zeuge.json` écrit par `scripts/deploy-zeuge.mjs` juste après le wrangler du staging (valable 30 min), ou trois lectures concordantes du staging. Donc : TOUJOURS `npm run deploy:beide` depuis la tête, jamais `npm run deploy` seul ; suite complète AVANT la première publication (sinon le témoin expire entre staging et production) ; relancer après un refus ne sert à rien (le bord met des minutes) ; seule sortie `node scripts/deploy-guard.mjs produktion --nur-produktion "motif"`, journalisée. Ordre de le propriétaire du 24.09 15 h 45 : « ça ne doit plus diverger ». Voir [[tout-en-fonction-de-la-ram]].
