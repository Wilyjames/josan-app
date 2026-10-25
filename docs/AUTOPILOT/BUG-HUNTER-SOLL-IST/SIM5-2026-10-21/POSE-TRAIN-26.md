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

## C. LES 5 ROUGES DU BANC ENTIER — leur cause tient, leur chiffre est faux d'une unité

La coordination annonce 5 rouges sur 38 566 et les dit étrangers au train 26.
**Sa conclusion est juste, et je l'ai vérifiée autrement qu'en la croyant :**

- les quatre ancres 1:1 attendent `src/modules/verwaltung/repository.js` à **3928**
  lignes ; le fichier en fait **3946** — **et déjà 3946 à l'assise `d413c4d18`**,
  donc le rouge précède ce train ;
- le train 26 ne touche aucun fichier de `src/modules/verwaltung/`.

⚠ **Mais le compte annoncé, 3947, est faux d'une ligne : c'est 3946.** Mesuré
deux fois (`wc -l` et `awk END{NR}`), fichier terminé par un saut de ligne, donc
pas d'effet de bord de comptage. Sur un banc d'ancres **1:1**, un écart d'une
ligne est exactement ce qui fait rougir ou verdir : le chiffre doit être juste
même quand la conclusion ne change pas.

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
Wilfrid). Arbre séparé :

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
sur l'ordre de Wilfrid **dans ta fenêtre**, **depuis ce même dossier** — le témoin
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
