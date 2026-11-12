# POSE DU TRAIN 26 — vérification de l'en-tête, et le texte à coller

Branche `pose-train26`. Assise `d413c4d18` (train 25, posé aux deux mondes à
14:30:55Z). Tête `16d213db53` (`origin/fonte-train26`).

Mécaniques de pose inchangées (arbre séparé, `npm ci`, les trois variables, le
témoin qui suit le dossier) :
`git show origin/pose-train24:docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/POSE-TRAIN-24-PASSATION.md`

---

## A. L'EN-TÊTE, REFAIT À LA MAIN

| affirmation | ma mesure | verdict |
|---|---|---|
| ① aucune migration | `git diff … -- supabase/` vide | **confirmé** |
| ③ C1 : `d413c4d18` ancêtre de `16d213db53` | oui, **9 commits** | **confirmé** |
| ④ embarqué : `src/lib/verlauf.js` 96/8 | exact | **confirmé** |
| ④ embarqué : `src/diagnose/seiten-abdeckung.json` 372/372 | exact | **confirmé** |
| le train ne touche pas `src/modules/verwaltung/` | `git diff` vide | **confirmé** |

**Ce train CHANGE LE BUNDLE** (deux fichiers embarqués) ⇒ **portes complètes
obligatoires, pose-sans-portes interdite.** La permission acquise au train 25 ne
se reporte pas : elle valait pour un paquet byte-identique, ce n'est plus le cas.

## B. LE « AVANT » DU MARQUEUR, MESURÉ AUX DEUX MONDES

Chaîne remontée sans supposer aucun nom : HTML → `index-D4ndsxHK.js` →
`verlauf-CLXPDfSz.js`, identique au staging et en production.

| littéral | `verlauf-CLXPDfSz.js` servi (staging) | (production) |
|---|---|---|
| `archivScheibeKey` | **0** | **0** |
| `ARCHIV_SCHEIBE_TRENNER` | **0** | **0** |

Dans la source de la tête : `archivScheibeKey` ×3, `ARCHIV_SCHEIBE_TRENNER` ×2.
Ce sont de vrais **littéraux de chaîne** — ils survivent à la minification, donc
ce marqueur mord, contrairement à celui du train 24 (`grund: <variable>`).

⚠ Après la pose, le nom du morceau `verlauf-*` **aura changé** : remonte la
chaîne à chaque fois, ne grep jamais `verlauf-CLXPDfSz.js` par son nom.

## C. LES 5 ROUGES DU BANC ENTIER — leur cause tient, et leur chiffre aussi (j'ai eu tort)

La coordination annonce 5 rouges sur 38 566 et les dit étrangers au train 26.
**Sa conclusion est juste, et je l'ai vérifiée autrement qu'en la croyant :**

- les quatre ancres 1:1 attendent `src/modules/verwaltung/repository.js` à **3928**
  lignes ; le fichier en fait **3946** — **et déjà 3946 à l'assise `d413c4d18`**,
  donc le rouge précède ce train ;
- le train 26 ne touche aucun fichier de `src/modules/verwaltung/`.

⚠ **ET IL Y A DEUX UNITÉS. Lis celle du banc, pas celle de ton terminal.**

> **CORRECTION — j'avais écrit ici que « 3947 est faux, c'est 3946 ». C'est MOI
> qui avais tort**, et la coordination m'a repris avec sa mesure. Je laisse la
> trace plutôt que de l'effacer : une poseuse qui lance `wc -l`, lit 3 946 et
> croit l'écart de 18 chercherait une ligne fantôme toute la soirée.

Le banc ne compte pas des lignes au sens de `wc`.
`src/modules/verwaltung/__tests__/sim5-schulung-avis-ort-und-datum.test.js:197` :

```js
const n = (p) => readFileSync(new URL(p, import.meta.url), "utf8").split("\n").length;
expect(n("../repository.js"), "verwaltung/repository.js").toBe(3928);   // :200
```

Sur un fichier **terminé par un saut de ligne** — c'est le cas — cette expression
rend **un de plus** que `wc -l`. Mesuré ici, aux deux unités :

| tête | `wc -l` | `split("\n").length` ← **l'unité du banc** |
|---|---|---|
| `ef7948fa18^` | 3 927 | **3 928** ← exactement l'attendu |
| `ef7948fa18` | 3 946 | **3 947** |
| assise `d413c4d18` | 3 946 | **3 947** |
| tête `16d213db53` | 3 946 | **3 947** |

`git show --numstat ef7948fa18` rend **19 / 0** sur ce fichier : l'arithmétique se
referme et le coupable est nommé — `ef7948fa18` a posé +19 sans recaler les quatre
ancres. **L'écart est bien de 19, pas de 18.**

Ce qui reste de ma correction : **un nombre sans son unité est un piège sur un
banc d'ancres 1:1.** Le document dit maintenant la sienne.

## D. CE QUE JE N'AI PAS MESURÉ

Je n'ai **pas** rejoué la chaîne, les portes ni les bancs de ce train. Les chiffres
(point fixe au passage 2, portes 0/0, banc A 217/217, banc B 5 rouges/38 566,
build rc=0) sont ceux de la **coordination**. Le train changeant le bundle, ils ne
suffisent pas : **la poseuse joue les portes elle-même avant de publier.**

## E. LE TEXTE À COLLER DANS « UVA deployer »

---

Tu poses le TRAIN 26. **Ce train change le bundle : portes complètes obligatoires**
— la pose-sans-portes du 25 ne se reporte pas.

**Ne bascule jamais `C:\Users\wilfr\josan-app`** (56 fichiers non commités de
le propriétaire). Arbre séparé :

```
git fetch origin fonte-train26 pose-train26 --depth=200
git worktree add ../josan-pose-26 origin/fonte-train26
cd ../josan-pose-26
copy ..\josan-app\.env .env     REM gitignoré : il ne suit pas l'arbre
npm ci                          REM JAMAIS npm install : le verrou ne se réécrit pas
```

**Déjà vérifié, à ne pas refaire** : C1 ✓ (9 commits) · aucune migration ·
embarqué = `src/lib/verlauf.js` 96/8 + `src/diagnose/seiten-abdeckung.json`
372/372 · le train ne touche pas `verwaltung/`.

**À jouer toi-même, parce que le bundle change** :
```
node scripts/v10/lauf4/liens.mjs --plan --controle ; echo $?      → 0 attendu
node scripts/v10/lauf4/refus-motif-leer.mjs ; echo $?             → 0 attendu
npx vitest run <la composition du banc A> --maxWorkers=1          → code nu
npm run build                                                      → rc 0
grep -c kein_schluessel dist/assets/push-*.js                      → 0
```
Les 5 rouges connus de la suite entière sont **étrangers à ce train** : quatre
ancres 1:1 attendent `verwaltung/repository.js` à 3928 alors qu'il fait **3946**
— déjà 3946 à l'assise — et une recherche « Wortlaut 548 » bornée à 400 commits.
Si tu en vois d'autres, ils sont à ce train.

**Pose, puis arrête-toi** : `npm run deploy:staging` (et la production seulement
sur l'ordre de le propriétaire **dans ta fenêtre**, **depuis ce même dossier** — le témoin
`.deploy-zeuge.json` s'écrit à la racine de l'arbre courant).
❌ jamais `wrangler deploy --temporary`.

**Après la pose — ce train a un vrai marqueur, contrairement au 24 :**
remonte la chaîne HTML → `index-*` → `verlauf-*` **sans supposer aucun nom**, puis
```
grep -c archivScheibeKey        <verlauf servi>    → ≥ 1  (avant : 0)
grep -c ARCHIV_SCHEIBE_TRENNER  <verlauf servi>    → ≥ 1  (avant : 0)
```
État d'avant mesuré aux deux mondes : `verlauf-CLXPDfSz.js`, les deux littéraux
à **0**. Relève aussi la **Version ID** et le contenu du témoin.

Écris ce que tu mesures sur `pose-train26`, **y compris ce qui rougit**.

---

## F. POSÉ AUX DEUX MONDES — fenêtre « UVA deployer »

Ordre de le propriétaire dans ma fenêtre : « deploie le train 24, 25, 26 usw si c'est
vert.. deploie sur les 2 mondes ». Le 24 l'a été à 12:05/12:10, le 25 à 14:30,
voici le 26. Arbre `C:\Users\wilfr\josan-pose-26`, **détaché sur `16d213db5`**,
`npm ci`, `.env` copié.

**Ton §E est arrivé pendant que je posais.** Je l'ai lu avant de mesurer l'après,
et il ne contredit rien de ce que j'avais fait : j'avais mesuré l'en-tête
moi-même et conclu aux portes complètes par le même chemin que toi.

### F.1 LES PORTES, JOUÉES ICI — c'est le §D qui l'exigeait

| porte | résultat |
|---|---|
| `liens.mjs --plan --controle` | **EXIT=0** — 7356 gestes, 2151 liens ouverts, « rien à relancer » |
| `refus-motif-leer.mjs` | **EXIT=0** — **0 violation sur 7356** |
| arbre après les deux portes | **resté propre** ⇒ point fixe déjà atteint, chaîne non rejouée |
| banc (voir le périmètre ci-dessous) | **53 fichiers, 574 tests, 0 rouge**, code 0, 38,2 s |
| `npm run build` | **EXIT=0**, étampe SW `DfuFB3rB` |
| invariants | `App.jsx` **22593** ✓ · `src/styles.js` **21440** ✓ |
| `grep -c kein_schluessel dist/assets/push-*.js` | **0** |

⚠ **CE QUE MON BANC A EXCLU, et je le nomme plutôt que de laisser croire au
contraire.** Je n'ai pas joué le banc entier (38 566) : j'ai joué le filtre
`verlauf archiv schreiblast file-cliente abdeckung`, soit la surface que le train
touche, ses quatre fichiers de test modifiés ou ajoutés compris. **Les 5 rouges
d'ancres de ton §C ne sont donc pas dans mon périmètre** — je ne les ai ni
reproduits ni démentis, je m'appuie sur ta démonstration qu'ils précèdent ce
train (`verwaltung/repository.js` déjà à 3946 à l'assise, et le train n'y touche
pas), que j'ai contrôlée par un chemin différent : `git diff d413c4d18 16d213db5
-- src/modules/verwaltung/` est vide chez moi aussi.

### F.2 LE BUNDLE A BIEN CHANGÉ — mesuré avant de publier

Comparaison des deux `dist/` bâtis ici, avec `.env`, l'un sur le train 25 (en
ligne) et l'autre sur le 26 : **294 fichiers de chaque côté, 424 lignes de md5
différentes**. Étampe SW `D4ndsxHK` → `DfuFB3rB`. Ce train n'est pas un
bundle-identique, et la pose-sans-portes aurait été une faute.

### F.3 LA POSE

`npm run deploy:beide` **EXIT=0**.

| monde | Version ID |
|---|---|
| staging | **`5688678b-36b1-4e7c-a44d-bb0082a3e301`** |
| production | **`462ca15e-ebed-42f6-b90e-9505534ec69b`** |

Témoin : « le staging a reçu `index-DfuFB3rB.js` (**`16d213db5`**) à
`2026-10-25T14:37:38.115Z` », relu par la porte de production **1 s** plus tard.

### F.4 L'A/B, LES DEUX MONDES, CHAÎNE REMONTÉE SANS SUPPOSER UN NOM

HTML → `index-DfuFB3rB.js` → `App-CJu_49VK.js` → `DiagnoseView-Cvz6enrJ.js`, et
`verlauf-FO7Ci2Fi.js` (ton avertissement était juste : le nom a changé, je ne
l'ai jamais grepé par son ancien).

| | staging | production |
|---|---|---|
| `index` md5 | `f9879dfc38c6f9aa96758d8a1f9c1096` | **le même** |
| `App` md5 | `c58b596488ca4acb5192b8da451c7b09` | **le même** |
| `DiagnoseView` md5 | `3e35481ceeaea5346a5ee8f4e39c37c5` | **le même** |
| `verlauf` md5 | `da258941f53b414010e7656b1129d497` | **le même** |
| **`archivScheibeKey`** *(ton marqueur, était 0)* | **1** | **1** |
| **`ARCHIV_SCHEIBE_TRENNER`** *(était 0)* | **1** | **1** |
| `seiten-abdeckung.erzeugtAm` neuf `13:56:30.219Z` | **1** | **1** |
| le même, périmé `2026-10-24T16:11:50.612Z` | **0** | **0** |
| `push-5nRXAM1w.js` `kein_schluessel` | **0** | **0** |
| garde de bloc (index début = fin) | homogène | homogène |

Les md5 servis sont ceux de mon build : **les deux mondes et mon arbre portent le
même paquet, à l'octet.**

⚠ **Un écart de COMPTE que je signale sans en tirer de verdict.** Tu annonces
`archivScheibeKey` ×3 et `ARCHIV_SCHEIBE_TRENNER` ×2 **dans la source** ; le
morceau servi en porte **×1 et ×1**. Le critère que tu as écrit — « 0 avant,
présent après » — est satisfait sans ambiguïté, et c'est lui qui tranche. Mais un
compte de source ne se transporte pas dans un morceau minifié, et quiconque
écrirait `=== 3` en porte de contrôle fabriquerait un rouge sur un paquet sain.

### F.5 Un second marqueur, trouvé en chemin

`src/diagnose/seiten-abdeckung.json` porte lui aussi un `erzeugtAm`, et il est
**embarqué** — mesuré, pas supposé : la chaîne `2026-10-25T13:56:30.219Z`
apparaît dans `dist/assets/DiagnoseView-Cvz6enrJ.js`. Il donne un second témoin
indépendant de `verlauf-*`, utile le jour où un train ne touchera que l'un des
deux fichiers.
