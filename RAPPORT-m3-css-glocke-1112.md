# W10-glocke — les actions du panneau de notifications

Poste : `M3.audit-dispo` · chef : `M3.chef-css` · branche `m3/css-glocke-1112`, neuve depuis `@ed6b4c7ad0`.
Correction n° 2 du balayage CSS. **Rien dans `styles.js`** : tout passe par une feuille de module scopée.

## POINT D'ARRÊT (12.11, 09:2xZ) — EN COURS, banc rouge voulu

**Où j'en suis.** La feuille `glockeCibles.css` existe et ne porte **que son marqueur** : c'est volontaire,
c'est l'état qui donne le ROUGE de référence. Le correctif de contraste n'est pas encore écrit.

**Ce qui reste à faire**, dans cet ordre :
1. trancher le cas `glocke.aktion-nav` estompé (voir § « Ce que la mesure a trouvé en plus ») ;
2. écrire le correctif dans `glockeCibles.css` : repeindre le fond de `.nc-akt-bestaetigen.prim` en thème
   sombre — **pas** rhabiller son texte ;
3. relancer : ROUGE prouvé par retrait du correctif, puis VERT ;
4. lecteurs sans navigateur (liste explicite, contenu vérifié), `npm run build` + assets nus, `eslint`.

**Commande exacte du banc** (depuis la racine de ce worktree) :

```
rm -rf "${R:?}/dist" && test ! -e dist && PIEGE_LOG=… W10_RELEVE=… \
  scripts/m3-css/lanceur-sur.sh npx vitest run --project baenke \
  src/__tests__/css-glocke-1112/glocke-cibles-browser.test.js
```

Arbre portant la garde `@6dfaaf9adb` (vérifié par `git merge-base --is-ancestor`). Tous les lancements
ont fini sur **`tentatives sortantes : 0`**.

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

## 5. Ce que la mesure a trouvé en plus

Après ces corrections, un cas reste rouge et **n'est pas `bestaetigen`** : `glocke.aktion-nav` à **2,54:1**,
en thème clair à 1280 px, dans une notification estompée (opacité cumulée 0,55). Blanc sur bleu estompé vers
du blanc : le contraste s'effondre pour de bon. Reste à établir si ce bouton est **inactif** — WCAG 1.4.3
exempte les contrôles désactivés, et traiter un bouton éteint comme un défaut serait un faux positif. Le
banc le dit maintenant (`inactif=…`) ; la réponse n'était pas encore lue au moment de ce push.

## 6. Règles tenues

`src/styles.js`, `src/legacy/App.jsx`, `src/lib/**` : **pas touchés**. Aucun `:has`, aucun `!important`.
`NotificationCenter.jsx` : **une ligne remplacée, zéro ajoutée** — l'import de la feuille tient sur la ligne
existante, parce que trois bancs citent ce fichier par numéro de ligne (254, 291, 384).
`dist/` supprimé et vérifié absent dans la même commande que chaque lancement.
Pas de PR, pas de force-push, pas de `git stash`, rien sur `main`.
