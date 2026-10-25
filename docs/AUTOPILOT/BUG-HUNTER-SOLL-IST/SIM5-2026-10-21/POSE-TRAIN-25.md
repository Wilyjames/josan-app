# POSE DU TRAIN 25 — vérification de l'en-tête, et le texte à coller

Branche `pose-train25`. Assise `5037cec25` (train 24, posée aux deux mondes).
Tête `d413c4d18` (`origin/fonte-train25`).

Les mécaniques de pose (arbre séparé, `npm ci`, les trois variables, le témoin qui
suit le dossier) ne changent pas : elles sont établies au train 24 et reprises
dans le texte à coller, §B. Fond documentaire :
`git show origin/pose-train24:docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/POSE-TRAIN-24-PASSATION.md`

---

## A. L'EN-TÊTE, REFAIT À LA MAIN — IL TIENT ENTIÈREMENT

| affirmation | ma mesure | verdict |
|---|---|---|
| ① aucune migration | `git diff … -- supabase/` vide | **confirmé** |
| ③ C1 : assise ancêtre de la tête | `merge-base --is-ancestor` → 0, **33 commits** d'écart | **confirmé** |
| ② les 4 fusions sont sous la tête | `3f84273d5`, `4f36e5ce6`, `737b54ed3`, `943989334` : les 4 ancêtres | **confirmé** |
| ④ `src/` ne rend que des `__tests__` | **6 fichiers**, tous `src/__tests__/lauf4/gs0-*.test.js`, ajouts purs | **confirmé** |
| invariants | `App.jsx` 22593 ✓ · `styles.js` 21440 ✓ | **confirmé** |
| banc A = 46 fichiers | 12 + `gate-sweep` + **31** `gs0-*` + 1 + 1 = **46** | **confirmé** |

Rien à contredire cette fois.

## B. L'IDENTITÉ DE BUNDLE N'EST PLUS UNE ATTENTE — ELLE EST PROUVÉE

L'en-tête annonce « identité de bundle **attendue** » et demande confirmation.
Confirmée **par construction**, pas par lecture du diff :

```
build de 5037cec25  →  dist/ : 294 fichiers
build de d413c4d18  →  dist/ : 294 fichiers
md5 de tous les fichiers, comparés un à un :  294 / 294 IDENTIQUES
même étampe de Service Worker des deux côtés : build Bhtb6sTG
```

Les deux arbres ont été bâtis dans le même conteneur, sans `.env` : la preuve
d'identité tient quand même, et c'est important de voir pourquoi — l'absence
d'identifiants frappe **les deux côtés à l'identique**, donc elle ne peut pas
masquer une différence entre eux. Ce qui est démontré est exactement ce qu'il
faut : **le diff `src/` du train 25 n'atteint pas le paquet.**

⇒ **La pose-sans-portes est permise.** La règle exige un bundle byte-identique à
un train déjà gâté **et** posé : le train 24 est l'un (portes complètes, bancs
319/319 et 1895/1895, build 0) **et** l'autre (posé au staging, vérifié au
morceau — `index-D4ndsxHK.js`, marqueur de la tête ×1, de l'assise ×0).

Les deux md5 que l'en-tête donne à recontrôler après la pose sont **exacts**,
mesurés sur ce qui est servi aujourd'hui :
```
index-D4ndsxHK.js        015df96e1a12de2d1a4a1969c27aa8fb   ✓
DiagnoseView-CpFAUBxA.js f67d20f8d799d4466de1a6e47c7f23c3   ✓
```

## C. ⚠ LE PIÈGE PROPRE À UN TRAIN SANS OCTET NEUF

**Un paquet identique ne peut pas témoigner de sa propre pose.** Avant et après,
le staging sert les mêmes noms et les mêmes md5 : le contrôle du §B ne distingue
donc pas « posé » de « rien fait ». Il prouve une **non-régression**, jamais un
déploiement.

La preuve de la pose est ailleurs, et c'est elle qu'il faut relever :
- la **Version ID** que `wrangler` imprime en rendant la main ;
- le **témoin** `.deploy-zeuge.json` écrit après lui, à la racine de l'arbre
  courant — relis ce qu'il contient, pas seulement le fait qu'il existe.

C'est le prolongement direct de la leçon du train 24 : *nos gardes vérifient le
paquet, pas ce que la pose raconte du paquet.* Ici le paquet ne raconte rien
par construction.

## D. CE QUE JE N'AI PAS MESURÉ, ET QUI RESTE À SON AUTEUR

Les chiffres de la chaîne, des deux portes et des deux bancs (46 / 345 et
173 / 1895) sont ceux de la **coordination**, pas les miens — je ne les ai pas
rejoués, la pose-sans-portes ne les exige pas. Ils sont cohérents avec ce que
j'ai compté (46 fichiers), ce qui n'est pas la même chose que les avoir vérifiés.
Si quelqu'un doit s'appuyer dessus pour autre chose qu'une pose à bundle
identique, qu'il les rejoue.

## E. LE TEXTE À COLLER DANS « UVA deployer »

---

Tu poses le TRAIN 25. **Cas particulier : aucun octet embarqué ne change.**

**Ne bascule jamais `C:\Users\wilfr\josan-app`** (56 fichiers non commités qui
appartiennent à Wilfrid ; un build fait là les embarquerait). Arbre séparé :

```
git fetch origin fonte-train25 pose-train25 --depth=200
git worktree add ../josan-pose-25 origin/fonte-train25
cd ../josan-pose-25
copy ..\josan-app\.env .env     REM gitignoré : il ne suit pas l'arbre
npm ci                          REM JAMAIS npm install : le verrou ne se réécrit pas
```
`worktree add` sur une référence distante donne un HEAD **détaché sur `d413c4d18`**,
donc le témoin de `deploy-zeuge` nommera la tête du train.

**Ce qui est déjà établi, à ne pas refaire** : C1 ✓ (33 commits) · aucune
migration · `src/` ne change que des `__tests__` · invariants 22593 / 21440 ✓ ·
et surtout **identité de bundle PROUVÉE** : build de l'assise et build de la tête
rendent 294/294 fichiers au md5 identique. La pose-sans-portes est permise.

**Avant de publier**, le seul contrôle qui reste et qui ne coûte rien :
```
grep -c kein_schluessel dist/assets/push-*.js      → doit rendre 0
```
(sans `VITE_VAPID_PUBLIC_KEY`, les notifications push s'éteignent en silence et
`deploy-guard` dit quand même « vérifié »).

**Pose, puis arrête-toi** : `npm run deploy:staging`
❌ jamais `wrangler deploy --temporary` (publierait sur un compte tiers).
La production ne se pose que sur l'ordre de Wilfrid donné **dans ta fenêtre**, et
**depuis ce même dossier** : le témoin `.deploy-zeuge.json` s'écrit à la racine de
l'arbre courant et la porte de production le relit depuis son propre dossier
courant. Sa fenêtre est d'environ 30 minutes.

**Après la pose — et lis bien, ce train est différent des autres :**
Le paquet étant identique, **ce qui est servi ne peut pas prouver que tu as
posé**. Relève donc :
1. la **Version ID** imprimée par `wrangler` ;
2. le contenu du **témoin** `.deploy-zeuge.json` ;
3. et en non-régression, que le staging sert toujours exactement
   `index-D4ndsxHK.js` md5 `015df96e1a12de2d1a4a1969c27aa8fb` et
   `DiagnoseView-CpFAUBxA.js` md5 `f67d20f8d799d4466de1a6e47c7f23c3`,
   en remontant la chaîne HTML → `index-*` → `App-*` → `DiagnoseView-*`
   **sans supposer aucun nom**. Un HTTP 200 sur un HTML de ~6031 octets ne
   prouve rien.

Écris ce que tu mesures sur `pose-train25`, **y compris ce qui rougit**.

---

## F. POSÉ AUX DEUX MONDES — fenêtre « UVA deployer », poste de Wilfrid

Ordre de Wilfrid, dans ma fenêtre : « deploie le train 24, 25, 26 usw si c'est
vert.. deploie sur les 2 mondes ». Le train 24 l'a été à 12:05 (staging) et 12:10
(production) ; voici le 25.

### F.1 L'en-tête, refait par moi — il tient

| affirmation | ma mesure |
|---|---|
| C1, assise `5037cec25` ancêtre de la tête | **oui**, 33 commits |
| aucune migration | `git diff … -- supabase/` → **0 fichier** |
| `src/` ne change que des `__tests__` | 6 fichiers, **0 hors `__tests__`** |
| C1 **contre ce que la production sert** (patch-id) | **0 empreinte manquante** |

### F.2 L'identité de bundle, re-prouvée ICI — et cette fois AVEC `.env`

La preuve du §B a été faite dans un conteneur sans identifiants. Je l'ai refaite
dans l'arbre qui publie, avec les trois variables cuites au build :

```
md5 de tous les fichiers de josan-pose-24/dist  (train 24, EN LIGNE)
md5 de tous les fichiers de josan-pose-25/dist  (train 25, à poser)
294 fichiers de chaque côté — 0 ligne de différence
même étampe de Service Worker : build D4ndsxHK
```

C'est plus fort que la preuve en conteneur : elle montre que **les octets que je
m'apprêtais à publier sont ceux qui sont déjà servis**, et non seulement que deux
builds sans identifiants se ressemblent.

`grep -c kein_schluessel dist/assets/push-*.js` → **0**.

### F.3 La pose, et sa SEULE preuve possible

`npm run deploy:beide` **EXIT=0**, depuis `C:\Users\wilfr\josan-pose-25`, arbre
**détaché sur `d413c4d18`**.

| monde | Version ID |
|---|---|
| staging `josan-app-staging` | **`a744c5ec-c608-4a3e-9500-8f479ec0387a`** |
| production `josan-app` | **`8b45143e-0457-4783-8045-a68057ebc51c`** |

Témoin : « le staging a reçu `index-D4ndsxHK.js` (**`d413c4d18`**) à
`2026-10-25T14:30:55.186Z` », et la porte de production l'a lu **1 s** plus tard.
**C'est le témoin qui nomme le train** : le paquet, lui, est muet par
construction, exactement comme le §C l'annonçait.

### F.4 Non-régression — tout ce que le paquet peut dire

| | index servi | md5 |
|---|---|---|
| staging | `index-D4ndsxHK.js` | `015df96e1a12de2d1a4a1969c27aa8fb` |
| production | `index-D4ndsxHK.js` | `015df96e1a12de2d1a4a1969c27aa8fb` |

Identiques entre eux et à l'avant-pose : **aucune régression, et aucune preuve de
pose** — les deux moitiés de ce que ce contrôle vaut ici.

### F.5 Ce que je n'ai pas rejoué, et qui reste à son auteur

Les chiffres de chaîne, portes et bancs du train 25 (46/345 et 173/1895) sont
ceux de la coordination. La pose-sans-portes ne les exige pas et je ne les ai pas
rejoués ; je ne m'en réclame pas.

### F.6 Pour le train 26 — mesuré, et il ne sera PAS une pose-sans-portes

`origin/fonte-train26` = `16d213db5`. Mesuré par moi : il **contient** le train 25
(9 commits), aucune migration, et il **touche l'embarqué** —
`src/lib/verlauf.js` (+96 / −8) et `src/diagnose/seiten-abdeckung.json`
(372/372). **Le bundle changera : portes complètes obligatoires.**
Aucun `pose-train26` n'existe au moment où j'écris ; je ne pose pas sans son
en-tête ou sans avoir joué les portes moi-même.
