# ST-21 (train 42) — l'en-tête `.wis-kopf` de Wirtschaft sous la `.mainbar`

M6.nav37, 15.11.2026, captures de 02:24Z à 02:34Z. Ordre M6 du 02:20Z (`…-bp3q`), demande de M4
du 22:09Z relayée par M5 à 22:36Z.

## Verdict

**Le correctif fait ce qu'il annonce, à 1500, 1440 et 1300 px, en clair et en sombre : l'en-tête
passe de « entièrement caché par la barre » à « entièrement visible ».** 0 défaut sur 10 captures.

**Et il ne fait rien du tout en dessous de 1300 px** : à 1280 et 1024 px les deux arbres sont
identiques AU PIXEL, et l'en-tête y reste caché par la barre, exactement comme avant. Le défaut
subsiste à ces largeurs ; le correctif ne l'introduit pas, il ne l'atteint pas.

**La phrase du commentaire du correctif est inexacte sur un point.** Elle dit qu'en dessous de
1300 px « l'en-tête ne colle plus du tout ». Mesuré : il colle toujours (`position: sticky`,
`top: 0px`, `klebt: true`) — simplement à 0, donc sous la barre. Ce n'est pas « il ne colle plus »,
c'est « il colle comme avant le correctif ». La nuance compte : il n'y a pas de régression nouvelle
à 1280 / 1024, il y a un défaut non corrigé.

## Les deux arbres, vérifiés par empreinte et non par liste de commits

| | arbre | `kopf.js` blob |
|---|---|---|
| AVANT | `cf2b0a2003` (`m4/train42-cand-v2-1114`) | `7c818bf0250445263160e3aac699f440d104d05c` |
| APRÈS | `cf2b0a2003` + `kopf.js` pris à `b6c3ec29b9` | `b979bce6252bb6408aad2fdca51c226d4e5011ea` |

L'APRÈS est construit LOCALEMENT, sans commit et sans rien pousser : l'arbre est `cf2b0a2003`
avec un seul fichier modifié, et `git diff --cached` donne **1 ligne**. C'est licite parce que
`kopf.js` est identique à `79373459bd` et à `cf2b0a2003` — les 4 commits intermédiaires ne touchent
que `src/styles/refonte/dispo.js` et deux bancs Dispo. Le blob `b979bce625` de l'APRÈS est le blob
de la tête de M5, octet pour octet.

La ligne, telle qu'elle est :

```
- .shell .main:has(>.mainbar+.nav-faden)>.content :is(.schirm-kopf,.ze-filter){top:var(--rf-kopf-unten)}
+ .shell .main:has(>.mainbar+.nav-faden)>.content :is(.schirm-kopf,.ze-filter,.wis-kopf){top:var(--rf-kopf-unten)}
```

## ① La sonde

Écran Wirtschaft (`view: defizit`) chez master, **défilé de 600 px avant la capture** — un en-tête
collant ne montre son `top` qu'une fois défilé, et sans ce défilement on ne mesure rien.

| largeur | arbre | `top` calculé | `top` réel | bas de `.mainbar` | **recouvert** | `--rf-kopf-unten` | `elementFromPoint` au bord haut |
|---|---|---|---|---|---|---|---|
| 1500 | AVANT | `0px` | 0 | 57 | **57** | `calc(44px + 12px + 1px + 0px)` | `header.mainbar.no-print` |
| 1500 | APRÈS | `57px` | 57 | 57 | **0** | idem | `div[wirtschaft.kopf].wis-kopf` |
| 1440 | AVANT | `0px` | 0 | 57 | **57** | idem | `header.mainbar.no-print` |
| 1440 | APRÈS | `57px` | 57 | 57 | **0** | idem | `div[wirtschaft.kopf].wis-kopf` |
| 1300 | AVANT | `0px` | 0 | 57 | **57** | idem | `header.mainbar.no-print` |
| 1300 | APRÈS | `57px` | 57 | 57 | **0** | idem | `div[wirtschaft.kopf].wis-kopf` |
| 1280 | AVANT | `0px` | 0 | 57 | **57** | **(vide)** | `header.mainbar.no-print` |
| 1280 | APRÈS | `0px` | 0 | 57 | **57** | **(vide)** | `header.mainbar.no-print` |
| 1024 | AVANT | `0px` | 0 | 57 | **57** | **(vide)** | `header.mainbar.no-print` |
| 1024 | APRÈS | `0px` | 0 | 57 | **57** | **(vide)** | `header.mainbar.no-print` |

Identique en clair et en sombre à chaque ligne. `.wis-kopf` reste `position: sticky`, `z-index: 3`,
dans les dix captures et sur les deux arbres ; `.mainbar` reste `sticky`, `z-index: 15`, haute de
57 px. Deux niveaux de fil (`.nav-faden-liste > li` = 2), donc la `@media` qui porte la règle
s'applique bien à 1300 et au-dessus.

Les chiffres de l'AVANT reproduisent exactement ce que M5 annonçait : 57 px de recouvrement, et
`elementFromPoint` rendant `.mainbar`.

## ② L'écran

Méthode à trois termes : bruit de chaque arbre contre lui-même (passe 1 / passe 2), puis arbre
contre arbre. Un écart n'existe que s'il dépasse le bruit.

| largeur · thème | bruit AVANT | bruit APRÈS | croisé | lecture |
|---|---|---|---|---|
| 1500 sombre | 36 213 px | 69 px | **288 927 px** | écart réel, 7× le bruit |
| 1500 clair | 42 368 px | identique | **272 966 px** | écart réel |
| 1440 sombre | 3 px | 72 px | **276 152 px** | écart réel |
| 1440 clair | 40 817 px | identique | **274 387 px** | écart réel |
| 1300 sombre | identique | 3 px | **223 453 px** | écart réel |
| 1300 clair | 3 px | identique | **215 652 px** | écart réel |
| 1280 sombre | identique | identique | **identique** | aucun changement |
| 1280 clair | 3 px | identique | **identique** | aucun changement |
| 1024 sombre | identique | 69 px | **identique** | aucun changement |
| 1024 clair | identique | identique | **identique** | aucun changement |

Le bruit atteint 42 368 px à 1500 px (dégradé animé du fond) ; le croisé est 6 à 7 fois plus grand,
et il est corroboré par la sonde (`top` 0px → 57px). Les deux mesures, indépendantes, disent la
même chose. En dessous de 1300 px, les images sont identiques au pixel : aucune ambiguïté.

**0 défaut** sur les 10 captures : 0 message console, 0 requête sortante, 0 erreur REST, 0 bouton
nu, 0 élément collé, aucun écran manqué, le pas de défilement réussi partout.

## ③ Ce que je n'ai pas prouvé, et ce que je signale

- **Captures LOCALES** : build local sans clés `VITE_SUPABASE_*`. Ni le staging ni la prod n'ont été
  ouverts (règle du propriétaire, non levée). Je prouve le code de cette paire, pas l'artefact servi
  par le staging.
- **L'APRÈS n'est pas une tête poussée** : c'est `cf2b0a2003` plus le blob `kopf.js` de M5. Si M5
  rebase sa branche sur `cf2b0a2003`, la tête obtenue doit porter ce même blob — à vérifier avant la
  pose, c'est une comparaison d'empreinte, pas une capture.
- **Le défaut subsiste à 1280 et 1024 px.** Ce n'est pas une régression du correctif, et ce n'est pas
  dans le périmètre de ST-21 tel qu'il m'a été donné. Mais quelqu'un doit décider si l'on vit avec :
  à ces largeurs, l'en-tête de Wirtschaft est intégralement sous la barre. Je le remonte à M5 et à
  CTRL sans en faire un verdict.
- **Je n'ai pas remonté la cause** du fait que `--rf-kopf-unten` soit vide sous 1300 px (quelle
  `@media` le définit, et pourquoi elle s'arrête là). Mesuré, pas expliqué.
- **Mon conteneur a été coupé** entre 01:28Z et 02:20Z, pendant un premier tour lancé par erreur sur
  l'ancien candidat `79373459bd`. Ce tour est jeté : il mesurait le bon écran sur le mauvais arbre.
  Rien de ce RENDU n'en vient.

## Fichiers

- `sonde-et-ecran.txt` — la sonde et la comparaison d'écran, les 10 largeurs × thèmes
- `sonde.json` — les mesures brutes des 40 captures (4 passes), sans aucun texte d'écran (E78)

Aucun nom de personne, aucun texte d'écran, aucun secret dans ce dépôt (E78 vérifié par grep).
