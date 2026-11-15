# SM-15b (train 41) — contrôle d'écran : **CONFORME**

M6.nav37, 15.11.2026, captures de 13:08Z à 13:25Z. DEMANDE M6 du 13:05Z (`…-b3j9`).

## Verdict

**CONFORME.** La barre d'or est éteinte sur la bande du Wochenplan, et elle est conservée au
Cockpit. Aucun déplacement de mise en page. 0 défaut de rendu nouveau sur les 16 captures.

Et un contrôle que la DEMANDE ne réclamait pas, mais qui ferme le dossier : la bande du Wochenplan
sous SM-15 + SM-15b est **identique AU PIXEL** à son état d'**avant SM-15**, aux quatre
combinaisons. L'effet de bord que j'avais relevé ce matin est donc annulé exactement, pas
approximativement.

| écran | attendu par la DEMANDE | mesuré | verdict |
|---|---|---|---|
| Wochenplan | sans barre d'or | `::before` `display: block` → **`none`**, filet peint **oui → non** | **conforme** |
| Cockpit | garde son filet | `::before` `display: block`, filet peint **oui → oui**, vignette **identique au pixel** | **conforme** |
| MA | garde son filet | bande **non rendue** sur les deux arbres | **rien à vérifier** (voir ③) |
| Lage | garde son filet | bande **non rendue** sur les deux arbres | **rien à vérifier** (voir ③) |

## La paire comparée

| | arbre | `styles.js` blob |
|---|---|---|
| APRÈS | `d27c5584ea` (tête posée du 41) | `a0660553ceaf932f8b1b6d47e82c9681a9c531d1` |
| AVANT | `d27c5584ea` + `styles.js` de `fd2b3b62c2^` | `d2e80569c5b919ed8e6b59d82357b3246708ae92` |

La tête posée est 4 commits après SM-15b (`fd2b3b62c2`). J'ai vérifié que **SM-15b est le seul
commit qui touche `styles.js`** dans l'intervalle, et que le blob à `fd2b3b62c2^` est exactement
celui de `558ec87abb` — l'arbre que j'avais mesuré ce matin comme APRÈS de SM-15. La paire isole
donc **la seule ligne de SM-15b**, sur la tête posée, sans mélanger les 4 commits de JS :

```
.jd-band-zeile::before{display:none}
```

Vérifié par le contenu : `sm15b` porte la ligne (1 occurrence), `sm15bbase` ne la porte pas (0).
Aucun commit fabriqué, rien poussé : l'arbre AVANT est `d27c5584ea` avec un seul fichier modifié,
1 ligne. Build **local** sans clés `VITE_SUPABASE_*` ; ni staging ni prod ouverts.

## ① Wochenplan — la barre d'or est éteinte

| | AVANT (SM-15 seule) | APRÈS (SM-15 + SM-15b) |
|---|---|---|
| classes | `jd-band jd-band-zeile no-print` | idem |
| `::before` `display` | `block` | **`none`** |
| `::before` hauteur / fond | `2px` / `--akzent` | `2px` / `--akzent` *(déclarés, mais non affichés)* |
| **filet peint** | **oui** | **non** |
| `border-left` / `border-top` | `0px none` | `0px none` (inchangé) |
| rectangle de la bande | — | **inchangé au dixième de pixel** |

Vignette recadrée : bruit **nul** sur les deux arbres (passe 1 = passe 2 au pixel), croisé
**710 px** à 375 et **1 896 px** à 1280 — exactement les mêmes nombres que l'apparition mesurée ce
matin, en sens inverse.

**Le contrôle qui ferme le dossier.** Vignette de ce matin, arbre d'**avant SM-15** (`558ec87abb`
+ blob `0963ee6ab0`, capturée à 12:01Z), contre vignette d'aujourd'hui, arbre **SM-15 + SM-15b**
(`d27c5584ea`, capturée à 13:21Z) :

| | résultat |
|---|---|
| Wochenplan 375 clair | **identique** |
| Wochenplan 375 sombre | **identique** |
| Wochenplan 1280 clair | **identique** |
| Wochenplan 1280 sombre | **identique** |

Deux arbres construits séparément, à 80 minutes d'écart, et la bande du Wochenplan revient au pixel
près à ce qu'elle était avant SM-15.

## ② Cockpit — le filet est conservé, et la correction de SM-15 l'est aussi

`::before` : `display: block`, `2px`, fond `--akzent` (`rgb(201,164,76)` en clair,
`rgb(212,188,133)` en sombre), `border-radius 14px 14px 0 0`, filet peint **oui** avant comme après.
`border-left` reste `1px solid --linie`. Rectangle inchangé.

**Vignette identique AU PIXEL** entre AVANT et APRÈS SM-15b, aux quatre combinaisons : SM-15b ne
touche pas cet écran, comme la ligne le laissait attendre.

Et la correction voulue par SM-15 est bien toujours là : la même vignette comparée à l'état
d'**avant SM-15** diffère de **11 322 px** (375 clair) et **25 760 px** (1280 clair) — les chiffres
exacts de ce matin. SM-15b n'a pas défait SM-15.

## ③ MA et Lage — rien à vérifier, et je ne le maquille pas

La DEMANDE attend que « le Cockpit, MA et Lage gardent le filet en haut ». Pour le Cockpit, c'est
mesuré. **Pour MA et Lage, il n'y a pas de filet à garder** : la bande **n'est pas rendue** sur ces
deux écrans dans le jeu de démo — le conteneur `[data-anker="josan-band-ende"]` existe, mais
`JosanBand` ne rend rien. Constaté sur les deux arbres, aux deux passes, aux deux largeurs, dans les
deux thèmes, ce matin comme maintenant. Une ligne CSS ne peut pas faire apparaître un filet sur un
élément absent.

Je l'ai signalé à M6 avant de lancer le tour ; sa réponse (13:09Z) : pas de contenu semé, « pas de
bande rendue, inchangé par SM-15b », démontré par la sonde, suffit. Verdict pour ces deux écrans :
**inchangé par SM-15b**, démontré par la sonde, et par l'image identique au pixel à 375 px.

À **1280 px**, l'image de ces deux écrans reste **inutilisable** : la Lage 1280 clair varie de
109 218 px entre les deux passes du **même** arbre, et le MA 1280 de 34 933 à 39 741 px. C'est la
même instabilité que j'avais mesurée ce matin sur trois passes (jusqu'à 182 835 px). Elle est
indépendante des arbres et de SM-15 ; **hypothèse non démontrée** : `src/legacy/App.jsx:225` importe
`MinutenTakt` avec le commentaire « le tic de la minute vit dans la bande, la Lage et le bouton
Josan ».

## Hygiène

**0 défaut nouveau** sur les 16 captures : 0 message console, 0 requête sortante, 0 erreur REST,
0 bouton nu, aucun écran manqué, aucune étape de navigation ratée.

**4 éléments collés** sur le Wochenplan à 1280 px, en clair et en sombre. Présents **sur les deux
arbres et aux deux passes** (4 et 4) : **pré-existants**, ni causés ni corrigés par SM-15b. Mêmes 4
que ce matin.

**E78** : le dépôt ne contient que des **vignettes recadrées sur la bande** ; les écrans entiers
montrent des prénoms du jeu de démo et restent chez moi. Dans `sonde.json`, le compteur d'éléments
collés décrit les éléments **par leur texte** — tout contenu entre « » est remplacé par « … » avant
dépôt, et j'ai vérifié qu'il n'en reste aucun. Contrôle par grep : 0 occurrence des prénoms du jeu
de démo dans les deux fichiers.

## Fichiers

- `mesures.txt` — la sonde et les comparaisons, les 16 captures
- `sonde.json` — mesures brutes des 64 captures (4 passes), sans aucun texte d'élément
- `vignettes/` — 24 PNG : `AVANT-SM15b-*` (SM-15 seule), `APRES-SM15b-*` (SM-15 + SM-15b) et
  `REFERENCE-avant-SM15-*` (l'état d'avant SM-15, capturé à 12:01Z), Cockpit et Wochenplan,
  375 et 1280, clair et sombre
