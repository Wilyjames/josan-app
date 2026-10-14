---
name: lauf4-train
description: Le train du LAUF 4 (josan-app) — fusionner les lots livrés sur v2-socle, chaîne, deux portes, banc, push. À charger par la coordinatrice (et par l'assistante de contrôle pour ses essais à blanc) avant chaque train. Ne sert à aucun autre lot.
---

# Le train du LAUF 4

La loi complète : `docs/AUTOPILOT/VT2609/LAUF-4/PROMPT-REPRISE-COORDINATION.md` (« LE TRAIN »)
et `LANCEMENT-CLOUD-LAUF-4.md` §5. Ce skill en est la forme courte : ne relis pas les
longs documents à chaque train.

## Avant
- Il n'y a qu'UNE poseuse : toi. Jamais la production (guichet, ordre de Wilfrid seul).
- Ne fusionne que ce que l'assistante de contrôle a dit « BON POUR TRAIN ».
- Une branche qui fait tourner un rejeu (K2) ne monte pas.
- `w477-kontoid-wert` ne se fusionne jamais : elle est périmée.

## Les gestes, dans l'ordre
1. `git fetch origin --prune`, puis
   `git for-each-ref --sort=-committerdate refs/remotes/origin` : juge chaque branche en
   avance sur ce qu'elle porte, jamais sur son nom.
2. Arbre d'intégration : `git checkout -B train-<n> origin/v2-socle`, puis `git merge` de
   chaque lot.
   - Conflit sur un artefact FABRIQUÉ (tables `LAUF-4/*.json`, `gate-sweep.json`,
     `*.kontrolle.json`, `ecran-schirmnamen.test.js`) ou sur
     `scripts/v10/lauf4/kontrollen.mjs` : `git checkout --ours`, la chaîne le refabrique.
   - Conflit de CODE : `git merge --abort`, branche EXCLUE, avec son motif.
3. Si `src/` a bougé — LE RECALAGE, DEUX INSTRUMENTS, DEUX CIBLES. Les fichiers
   touchés se LISENT, ils ne se devinent pas :
   `git diff --name-only origin/v2-socle...HEAD -- src/`.
   - `node scripts/v10/lauf4/recale-un-passage.mjs <racine> <fichier-rel> <base>`,
     UN passage par (fichier, base) — il recale les citations de `kontrollen.mjs`,
     et de lui seul.
   - `node scripts/v10/lauf4/recale-invarianten.mjs --stand "<tête> (train <n>)"; echo $?`
     — il recale les ancres d'`INVARIANTEN-LAUF-4.json`, que la chaîne ne
     refabrique PAS : le moteur des invariants a pour première promesse de
     n'écrire rien. Il ne touche qu'aux pointeurs (`zeile`), jamais aux ancres,
     et ne réécrit pas la mise en forme du registre. **Il REFUSE au lieu de
     deviner** : une ancre disparue ou lue à plusieurs endroits sort 1 et se
     nomme. Un refus est un ROUGE QUI A UN PROPRIÉTAIRE — le lot qui a bougé la
     ligne, parce que le code ne promet plus ce que l'ancre promettait. Ne
     l'écrase pas : nomme-le dans le message et rends la branche à son lot.
     `--controle` fait la même lecture sans rien écrire.
4. LA CHAÎNE, une fois, chaque commande `> log 2>&1; echo $?` :
   - `node scripts/v10/lauf4/kontrollen.mjs`
   - `liens.mjs`, `liens.mjs --plan`, `--tabellen`, `--ancres`
   - `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs`
   - `leser-anker.mjs --tabelle`, `--lots v3 --tabelle`, `--lots kontrolle --tabelle`
   - `leser-anker-poser.mjs`

   CE QUE CETTE CHAÎNE REFABRIQUE, DONC CE QU'AUCUN LOT NE DOIT POSER (15.10, la
   moitié des rouges d'un lot venait de l'ignorer) : `LIENS-LAUF-4.json`,
   `LIENS-PLAN.json`, `LESEPLAN-P5.json`, `JOUBAR-TABELLE.json`, les trois
   `ANKER-LECTEUR-*-TABLE.json`, `ANKER-APP-A-POSER.md`, `INVARIANTEN-LAUF-4.json`
   (par `recale-invarianten.mjs`), `gate-sweep.json` et les `*.kontrolle.json`. Un lot
   qui en pose un fabrique un conflit ET un rouge d'« artefact en retard » ; il mesure,
   puis il REVERTE. Un artefact qui change au FOND et non en horodatage doit quand même
   repasser ici, sinon son banc reste rouge (mesuré : `liens.test.js` ⑨).

   Un 1 de `liens.mjs` (sentinelle 502/513) ou de `leseplan` est un rouge qui a un
   propriétaire (LANCEMENT §2). Nomme-le dans le message.

   CE QUE LA CHAÎNE REFABRIQUE, ET QU'AUCUN LOT NE DOIT DONC POSER : les
   `*.kontrolle.json` (`kontrollen.mjs`), la table des liens (`liens.mjs --plan`)
   et l'extraction des ancres d'app (`leser-anker-poser.mjs`). Une branche de lot
   qui corrige une source les laisse ROUGES par construction, et c'est normal :
   ils se ferment ICI, à l'étape 4, avec le recalage de l'étape 3. Ne demande pas
   à un lot de reposer un artefact fabriqué — il livre des sources.
5. LES DEUX PORTES, lues EN CLAIR, jamais à travers un tube :
   - `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?`
   - `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?`
6. LE BANC, au code de sortie nu :
   - `npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,recale-invarianten,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser}.test.js src/__tests__/gate-sweep.test.js <bancs des lots> > log 2>&1; echo $?`
   - puis seulement `grep -E "Test Files|Tests " log`.
7. `npm run build` si `src/` a bougé — et de toute façon avant la suite ENTIÈRE :
   sans `dist/`, trois essais du sol (`v10.oeil-sol-propre-port-libre.test.js`, n436)
   sont de FAUX rouges. Le crochet de démarrage le bâtit désormais (15.10).
8. SEULEMENT si les deux portes ET le banc sont à 0 : `git add -A docs`, commit, puis
   `git push origin HEAD:v2-socle`. Refais un `fetch` juste avant ; si le socle a bougé,
   reconstruis le train sur la nouvelle tête et rejoue.

## Le message du train
Il porte, en peu de lignes :
- les branches fusionnées et leur tête, les branches exclues et leur motif ;
- le code de chaque étape de la chaîne, les deux portes et le banc (code nu, nombre
  d'essais) ;
- les rouges qui restent et leur propriétaire ;
- le thermomètre en TRIPLET : `JOUBAR <n>/<total> (<%>) ; tête : ce commit (socle mesuré
  <hash>) ; instrument scripts/v10/lauf4/joubar.mjs` ;
- « PRODUCTION : au guichet, sur l'ordre de Wilfrid seul. »

## Économie
- Ne jamais afficher un JSON fabriqué entier : une ligne par `tail -1` ou `node -e`.
- La suite complète n'est pas ton travail. C'est celui de l'assistante de contrôle, aux
  jalons.
