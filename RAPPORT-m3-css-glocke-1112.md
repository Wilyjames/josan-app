# W10-glocke — les actions du panneau de notifications

Poste : `M3.audit-dispo` · chef : `M3.chef-css` · branche `m3/css-glocke-1112`, neuve depuis `@ed6b4c7ad0`.
Correction n° 2 du balayage CSS. **Rien dans `styles.js`** : tout passe par une feuille de module scopée.

## POINT D'ARRÊT (12.11, 09:38Z) — WAGON FINI, et un défaut OUVERT qui ne m'appartient pas

**Branche** `m3/css-glocke-1112`, partie de `@ed6b4c7ad0`, arbre gardé `@6dfaaf9adb`.

**Le wagon est fait.** Une règle, dans une feuille scopée, aucune ligne de `styles.js` :

```css
[data-theme="dark"] .nc-akt-bestaetigen.prim { background: var(--hd-verlauf-prim); }
```

`bestaetigen.prim` en sombre : **1,08:1 → 7,3:1**, c'est-à-dire exactement la valeur du clair,
puisque `--hd-verlauf-prim` n'est défini qu'une fois (`styles.js:81`) et jamais redéfini en sombre.
Spécificité 0,3,0 contre les 0,2,0 de `styles.js:2577` : elle gagne **sans `!important`**.

**Rouge prouvé par retrait, pas raconté.** Règle retirée → `cible construite · dunkel` tombe, et
elle seule (`1,08:1 (rgb(34,26,8) sur rgb(27,34,45))`, 09:34–09:35Z, `tentatives sortantes : 0`).
Règle remise → **7 essais verts sur 8** (09:33–09:34Z, `tentatives sortantes : 0`). Le 8ᵉ est le
rouge assumé décrit plus bas.

**Un essai reste ROUGE, exprès, et son nom le dit** :
`hors périmètre du wagon — aucun bouton ACTIF estompé sous le seuil (styles.js:6737, en attente du jeton)`.
Je n'ai pas voulu d'un vert obtenu en détournant le regard : le défaut n° 2 (section 5) est réel,
il n'est pas corrigeable depuis une feuille scopée, et sa correction est une ligne de `styles.js`.
Le tri entre les deux listes est **mécanique** — estompé par un ancêtre, ou pas — et l'essai dédié
compare l'ensemble et l'affiche en entier, donc un défaut d'opacité **nouveau** ne peut pas se
cacher derrière celui-là.

**Ce qui a tourné, et ce que ça a donné**

| vérification | comment | résultat |
| --- | --- | --- |
| banc navigateur, correctif en place | vitest, liste d'un seul fichier, `lanceur-sur.sh`, `rm -rf dist` + `test ! -e dist` dans la même commande | 7 verts / 8, `tentatives sortantes : 0` |
| banc navigateur, correctif retiré | idem | `cible construite · dunkel` rouge, et elle seule |
| lecteurs non-navigateur | **liste explicite de 41 fichiers**, jamais un filtre par sous-chaîne, chacun vérifié présent et non-`*-browser` | **41/41, 714 essais**, `tentatives sortantes : 0` |
| `npm run build` | — | **code 0**, **135 avoirs nus** (le compte de référence), 123 chunks JS |
| aucun chunk de plus | vérifié **en lisant le bundle**, pas seulement en comptant | la règle et le marqueur sont dans `dist/assets/App-*.css`, l'avoir qui existait déjà |
| eslint | sur les fichiers touchés | **0 erreur** (le `.css` est « ignoré, aucune configuration » — eslint ne lit pas le CSS ici ; dit, pas masqué) |

**Un piège de `git push`, pour qui reprendra.** La branche locale s'appelle `m3-glocke-local` et la
distante `m3/css-glocke-1112` : un `git push` nu **échoue en silence** (git se plaint du nom qui ne
correspond pas et ne pousse rien). Il faut la forme explicite :
`git push origin m3-glocke-local:m3/css-glocke-1112`. Je m'y suis laissé prendre une fois.

**Ce qui reste, et ce n'est pas à moi de le prendre** : le défaut n° 2, en attente du jeton `styles.js`.

## 1. Le défaut de TAILLE n'est pas reproduit sur cette base

`gf.json` relevait 22 px. Mesuré sur `@ed6b4c7ad0`, boîte **brute**, aucune zone `::after` n'intervenant :

| | ≤ 1180 px (doigt) | 1280 et 1920 px |
|---|---|---|
| `glocke.aktion-nav` / `-snooze` / `-snooze-24` | **44 px** | **26,1 px** |

26,1 px est au-dessus du plancher souris de 24 px (WCAG 2.5.8) ; 44 px est la cible du doigt. **Aucun défaut
de taille.** Et ce n'est pas un correctif intervenu depuis : `git log -L 2542,2542:src/styles.js` montre que
`.nc-akt` n'a pas bougé depuis l'audit — `padding:6px 11px`, `font-size:var(--fs-xs)`, `line-height:1.1`,
ce qui donne exactement les 26,1 px mesurés.

**Non reproduit sur `ed6b4c7ad0` : 26,1 px mesurés, `.nc-akt` inchangée depuis l'audit (`git log -L`) ;
cause de l'écart inconnue.** La sonde de gf n'est plus disponible pour trancher ; le chef a demandé de ne
pas chasser ce chiffre.

## 2. `bestaetigen` est inatteignable en démonstration

Vérifié sur **4 profils × 4 onglets** (Heute / Woche / Monat / Alle) : seuls `nav`, `snooze` et `snooze-24`
sont rendus. `logic.js:398` l'explique — `bestaetigen` n'apparaît que sur une notification **kritisch non
accusée**, et le jeu de démonstration n'en contient aucune.

D'où la **cible construite**, acceptée par le chef : un bouton d'action existant est cloné dans le panneau
vivant, on lui donne les classes du bouton manquant, on lit la couleur calculée, on le retire. Ce n'est pas
une mesure d'écran et le banc ne la présente jamais comme telle — elle est nommée `construit:` partout.
C'est une mesure de la **cascade de la feuille**, là où elle s'appliquerait, et c'est exactement ce que le
wagon corrige.

## 3. Le défaut de CONTRASTE est réel, et la cascade le montre

```
styles.js:2546  .nc-akt-bestaetigen.prim{background:var(--hd-verlauf-prim);color:#221A08}   0,2,0
styles.js:2577  [data-theme=dark] .nc-akt{background:var(--hd-nacht-1);…}                    0,2,0
styles.js:2579  [data-theme=dark] .nc-akt-bestaetigen.prim{color:#221A08}
```

À spécificité égale, la règle la plus tardive gagne : en sombre le bouton garde le **fond de nuit** de 2577
et le **texte quasi noir** de 2546/2579. Le fond doré n'est jamais repeint en sombre.

Mesuré (cible construite, 1280 px) :

| | clair | sombre |
|---|---|---|
| `.nc-akt-bestaetigen.prim` | 7,3:1 | **1,08:1** |
| `.nc-akt-bestaetigen` | 5,05:1 | 8,63:1 |
| `.nc-akt-ablehnen` / `.prim` | 8,35:1 | 6,67:1 |
| `.nc-akt-nav` / `.prim` | 8,18 / 6,97:1 | 10,04 / 15,99:1 |

Le chiffre du chef (1,08:1) est reproduit **exactement**, et il résiste à trois façons différentes de lire le
fond. Le défaut est strictement la combinaison `.prim` : le même bouton sans `.prim` est à 8,63:1.
`ablehnen` ne partage donc pas la règle — rien à y corriger.

## 4. Quatre défauts de MON banc, trouvés et corrigés avant d'accuser la feuille

1. **Seuil inventé.** J'exigeais 44 px au doigt à *toutes* les largeurs. Les 33 rouges sortis étaient tous à
   1280 px, là où le doigt n'est pas simulé. 44 px ne vaut qu'au doigt et jusqu'à 1180.
2. **Fond lu par la parenté du DOM** (limite signalée sur la sonde) : un voile posé par un *frère* recouvre
   l'élément sans être son ancêtre. Le fond se lit maintenant **par la peinture** (`elementsFromPoint`).
3. **Un dégradé n'était pas jugé.** « On ne sait pas quel point lire » ouvre une porte béante : il suffirait
   de repeindre un fond en dégradé pour que le contraste cesse d'être vérifié — un vert vide d'une autre
   sorte. Le banc lit désormais **tous les arrêts de couleur et garde le pire**. C'est ce qui a ramené
   `bestaetigen.prim` en clair de 1,22:1 (absurde) à 7,3:1.
4. **L'opacité était disqualifiante au lieu d'être composée.** Un groupe à `opacity:.55` estompe le texte
   **et** son fond vers ce qu'il y a dessous ; je rejetais le fond du bouton et retombais sur du blanc par
   défaut, d'où douze faux défauts à 1:1 — un ratio impossible pour du blanc sur bleu moyen. Les deux
   couleurs sont maintenant **composées** sur le fond réellement peint dessous.
   Une cible **hors de la fenêtre** n'est plus jugée du tout : elle est dite, pas comptée.

## 5. Ce que la mesure a trouvé en plus — un SECOND défaut, hors du périmètre annoncé

Après ces corrections, un cas reste rouge et **n'est pas `bestaetigen`** : `glocke.aktion-nav` à **2,54:1**,
en thème clair à 1280 px (doigt comme souris), dans une notification estompée.

Relevé, ancêtre nommé en entier (rejeu 09:27–09:29Z, `tentatives sortantes : 0`) :

```
glocke.aktion-nav « Öffnen » 2.54:1 (rgb(255,255,255) sur rgb(46,92,138)
  · fond pris par propre compose@0.55
  · opacite 0.55 par div.nc-item.p-info.erledigt@0.55
  · inactif=false · pile 14)
```

**La règle responsable est `src/styles.js:6737` — `.nc-item.erledigt{opacity:.55}`** (qui écrase le
`.6` de la ligne 2527). Une notification déjà traitée est estompée **en entier**, boutons compris ;
blanc sur bleu composé vers du blanc, le contraste tombe à 2,54:1.

**`inactif=false`** : ni `disabled`, ni `aria-disabled`, ni `pointer-events:none`. L'exemption de
WCAG 1.4.3 vise les contrôles **désactivés**, pas les contrôles simplement **dé-emphasés**. Le bouton
reste cliquable : c'est donc un vrai défaut, et non un faux positif.

**Je ne le corrige pas dans ce wagon, et voici pourquoi.** L'opacité d'un ancêtre crée un groupe de
composition : **aucune règle posée sur le descendant ne peut en sortir**. Ni une couleur, ni un
`opacity:1` sur le bouton. La seule correction possible est de relever l'opacité du groupe, c'est-à-dire
**un remplacement d'une ligne dans `src/styles.js`** — dont le jeton appartient au chef. Le périmètre
qui m'a été fixé est le contraste de `bestaetigen` en sombre. Je mesure, je nomme, je transmets ;
je ne prends pas le jeton tout seul.

Ce qu'il faudrait, chiffré plutôt qu'estimé — blanc composé sur `rgb(46,92,138)` composé, sur fond
clair :

| opacité du groupe | contraste obtenu |
| --- | --- |
| 0,55 (actuel) | 2,54:1 |
| 0,80 | 4,34:1 — encore court |
| **0,85** | **4,87:1 — passe** |
| 1,00 | 6,96:1 |

Soit, si le chef ouvre le jeton, **un seul remplacement, zéro insertion** :
`src/styles.js:6737` · avant `.nc-item.erledigt{opacity:.55}` · après `.nc-item.erledigt{opacity:.85}`.
À vérifier alors aussi en sombre, que ce relevé-ci ne couvre pas (le cas n'y est apparu qu'en clair).

Deux autres effets de la même cascade ont été vus et **laissés tels quels, parce qu'ils sont conformes** :
en sombre, `[data-theme=dark] .nc-akt` (2577) écrase le fond de `.nc-akt-nav.prim` et sa bordure
`transparent` — le bouton perd son bleu et reprend une bordure `#2A3442`, mais son texte blanc sur
`--hd-nacht-1` donne **15,99:1**. Régression visuelle, pas défaut d'accessibilité : je n'y touche pas.

## 6. Règles tenues

`src/styles.js`, `src/legacy/App.jsx`, `src/lib/**` : **pas touchés**. Aucun `:has`, aucun `!important`.
`NotificationCenter.jsx` : **une ligne remplacée, zéro ajoutée** — l'import de la feuille tient sur la ligne
existante, parce que trois bancs citent ce fichier par numéro de ligne (254, 291, 384).
`dist/` supprimé et vérifié absent dans la même commande que chaque lancement.
Pas de PR, pas de force-push, pas de `git stash`, rien sur `main`.
