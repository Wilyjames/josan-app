# W11-chat-cls — `chat⧉neue-nachricht`, CLS 0,22 en sombre

**Branche** `m3/css-chat-cls-1112`, neuve depuis `@ed6b4c7ad0`.
**État : AUCUN CORRECTIF POSÉ.** Le défaut ne se reproduit pas, et je ne corrige pas ce que je ne
peux pas mettre au rouge.

## 1. Ce que dit l'audit

`ma.json` (profil Mitarbeiter, base `4962005cec + PATCH-App.jsx`) donne sur cette modale :

| largeur | thème | CLS |
|---|---|---|
| 320 | dunkel | 0,216 |
| 412 | dunkel | 0,221 |
| les 18 autres cases | — | aucun CLS |

Le motif est déjà suspect : **2 cases sur 20**, et pas deux largeurs voisines. 360 et 390 sont dans
le même contexte tactile, le même thème, et ne montrent rien. Un décalage de mise en page qui
dépend du thème ne saute pas une largeur sur deux.

## 2. Ce que j'ai mesuré moi-même

Le chef a prévenu : « pour le CLS, mesure toi-même et ne te fie pas au chiffre d'audit seul ».
Instrument : `PerformanceObserver` sur `layout-shift`, avec `sources[]` — nœud, rectangle avant,
rectangle après. Sous `lanceur-sur.sh`, vitest, liste d'un fichier, `rm -rf dist && test ! -e dist`,
**tentatives sortantes : 0** aux deux lancements.

| arbre | thèmes | largeurs | résultat |
|---|---|---|---|
| `@ed6b4c7ad0` (base du wagon) | hell + dunkel | 320, 360, 412, 1280 | **CLS 0 · 0 secousse** |
| `@14d830855b` (base d'audit admin), boucle du pilote à l'identique | hell + dunkel | 320…1180, les 7 | **CLS 0 · 0 secousse** |

L'ouvreur a été trouvé à chaque fois (`ouvreur trouvé=true`) : la feuille s'ouvrait bien.
J'ai mesuré séparément **l'ouverture à fenêtre fixe** — le CLS que voit la personne — et **ce qui
suit un redimensionnement**, parce que la sonde remet son compteur à zéro juste avant de changer de
largeur et peut compter la secousse du redimensionnement comme si elle venait de la page. Les deux
donnent zéro.

## 3. Ce que je ne peux PAS faire, et pourquoi

**La base d'audit de `ma` n'existe plus.** `4962005cec` n'est pas dans le dépôt : comme la mienne,
c'était une fusion montée localement dans la fenêtre d'audit, et cette fenêtre est fermée. Je ne
peux donc pas rejouer leur mesure à l'identique. Je dis ce que j'ai mesuré sur deux arbres
atteignables, pas ce qui s'est passé sur le leur.

## 4. La piste de l'image non dimensionnée, examinée et ÉCARTÉE

`src/modules/maTeamB1/TeamChats.jsx:72` rend `<img className="mx-cav-bild" …>` **sans attribut de
taille** — la cause classique d'un CLS. Mais elle ne tient pas ici :

```
.mx-cav       width:44px; height:44px; flex:none; display:grid; place-items:center
.mx-cav-bild  (aucune règle)
```

Le conteneur est à **taille fixe**. Une image qui arrive tard y déborde, elle ne pousse pas ses
voisins : la piste donne un défaut **visuel**, pas un décalage de mise en page. Je ne l'annonce
donc pas comme la cause. (Elle reste à signaler pour elle-même, hors de ce wagon.)

## 5. Ce que je propose

Je ne pose pas de correctif. Le banc exigé demande un **ROUGE prouvé par retrait du correctif** :
sans décalage reproductible, il n'y a pas de rouge à prouver, et un correctif invérifiable est pire
que pas de correctif — il donne l'impression que la chose est réglée.

Deux suites possibles, c'est au chef de trancher :
1. **classer le wagon** et marquer le 0,22 comme non reproductible dans `ma.json` ;
2. me donner une piste de reproduction que je n'ai pas (un état de données, une police lente, un
   réseau ralenti) et je remesure.

À noter : le `sticky-transparent` ×2 de cette modale, lui, sort aux **20 cases sur 20**. S'il y a un
défaut constant sur cet écran, c'est celui-là — pas le CLS.
