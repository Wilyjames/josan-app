# W10-glocke — les actions du panneau de notifications

Poste : `M3.audit-dispo` · chef : `M3.chef-css` · branche `m3/css-glocke-1112`, neuve depuis `@ed6b4c7ad0`.
Correction n° 2 du balayage CSS. **Rien dans `styles.js`** : tout passe par une feuille de module scopée.

## POINT D'ARRÊT (12.11, 09:31Z) — EN COURS, banc rouge voulu

**Branche** `m3/css-glocke-1112`, partie de `@ed6b4c7ad0`. Arbre gardé `@6dfaaf9adb`.

**Où j'en suis.** La feuille `src/modules/notifications/components/glockeCibles.css` ne porte **que son
marqueur** : c'est l'état ROUGE de référence, voulu, pas un oubli. Le banc
`src/__tests__/css-glocke-1112/glocke-cibles-browser.test.js` tourne sous `lanceur-sur.sh`, par vitest,
liste d'un seul fichier, `rm -rf dist` + `test ! -e dist` dans la même commande, `tentatives sortantes : 0`.

**Deux défauts, pas un.**
1. `bestaetigen.prim` en **sombre : 1,08:1** (contre 7,3:1 en clair) — c'est le wagon. Cause établie :
   `[data-theme=dark] .nc-akt` (styles.js:2577) écrase le fond `var(--hd-verlauf-prim)` de la ligne 2546,
   et 2579 garde le texte `#221A08`. Texte sombre sur fond sombre.
   `ablehnen` **ne partage pas** la règle (6,67:1 en sombre) : rien à corriger de ce côté.
   `bestaetigen` sans `.prim` : 8,63:1. `nav.prim` en sombre : 15,99:1.
2. `glocke.aktion-nav` **2,54:1** en clair, à cause de `.nc-item.erledigt{opacity:.55}` (styles.js:6737),
   bouton **actif** (`inactif=false`). Hors périmètre et **non corrigeable depuis une feuille scopée** :
   voir la section 5. **En attente du jeton du chef.**

**Prochaine étape, dans cet ordre.** (a) écrire dans `glockeCibles.css` la seule règle du wagon —
`[data-theme=dark] .nc-akt-bestaetigen.prim{background:var(--hd-verlauf-prim)}`, spécificité 0,3,0 contre
0,2,0, donc elle gagne sans `!important` ; `--hd-verlauf-prim` n'est défini qu'une fois, sur `:root`
(ligne 81), jamais redéfini en sombre, donc le sombre retrouve exactement les couleurs du clair ;
(b) prouver le ROUGE par **retrait** de cette règle, puis le VERT ; (c) lecteurs non-navigateur en liste
explicite de fichiers ; (d) `npm run build` code 0 + comptage des avoirs nus ; (e) eslint sur les fichiers
touchés ; (f) RENDU au chef par send_message **et** sur le bus.

**Défaut connu de mon propre banc, à corriger avant (b).** La « cible construite » est ajoutée dans
`modele.parentElement`, qui peut être une notification `erledigt` estompée à 0,55 : la cible construite
hériterait alors d'un estompage qui n'a rien à voir avec ce qu'elle mesure. Je choisis désormais le modèle
parmi les boutons d'action **dont l'opacité cumulée vaut 1**, et je le dis dans le relevé.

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
