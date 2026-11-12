---
name: banc-cascade-css-hors-ligne
description: "Prouver sans navigateur qu'une règle CSS de src/styles.js est morte : postcss + simulation de cascade sur 8800 environnements, exclusion prudente des sélecteurs incertains, témoin positif obligatoire"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 2625edde-8179-470b-b8d8-459c9d19e926
  modified: 2026-09-23T17:35:13.541Z
---

11.09.2026 : le propriétaire a demandé de retirer `.side{position:fixed;bottom:0;…}` du bloc
`@media(max-width:820px)` de `src/styles.js` avec une preuve HORS LIGNE (« lecture de
styles.js, pas de navigateur »). Un banc `cascade-check.mjs` (~250 lignes, écrit dans le
scratchpad de la session, à réécrire au besoin) a fait la preuve en quelques secondes :

- Charger `styles.js` copié en `.mjs` et importé (les `${C.x}` se résolvent), parser avec
  `postcss` pris dans `C:/Users/wilfr/josan-app/node_modules/` via `createRequire` ;
  ligne fichier = ligne css + 15 (le gabarit `css` commence ligne 16).
- Ne retenir que les règles dont le sélecteur est un composé simple correspondant à
  l'élément (`.side`, `.side.no-print`, `.side.open`, `*`, `.no-print`) ; tout sélecteur à
  ancêtres, pseudo-classe d'état ou attribut est EXCLU et listé avec les propriétés qu'il
  touche. Argument : exclure une règle qui s'applique ne peut produire qu'une fausse alerte,
  jamais un faux « identique » ; un verdict « identique » est donc sûr.
- Gagnant par propriété longue (padding éclaté en quatre, etc.) selon (!important,
  spécificité, ordre), pour les largeurs 1 à 1100 px × screen/print × reduced-motion ×
  prefers-dark, tiroir fermé et ouvert ; comparer avant/après retrait.
- Témoin positif obligatoire : un élément hypothétique `aside.side` sans `no-print` DOIT
  montrer une différence (ici `width` seulement, 1 à 820 px) ; sinon le banc ne voit rien.
- Contrôler que les deux fichiers ne diffèrent que par la règle visée (multiensemble des
  règles parsées), puis `lightningcss.transform` sur les deux pour la syntaxe.

Résultat : 0 propriété sur 13 venait de la règle visée (toutes de `.side.no-print`, L1074) ;
le `.side` du bloc 1020px (L627) en couvrait déjà 9 sur 10 depuis le premier commit.
Candidate suivante, NON vérifiée : L627 elle-même, supplantée de la même façon pour l'aside
réel. Les règles à un seul sélecteur composé se prêtent à ce banc ; pour des descendants
(`.side-nav button…`) il faudrait modéliser les ancêtres.

**23.09.2026 : REPORTÉ SUR v2-socle** (le travail du 11.09 était resté sur main, sauvé en
`db0c59b4`). Banc réécrit (`kaskade-side.mjs`, scratchpad de la session a36463ca) sur le css
de v2-socle : 93 largeurs × tiroir ouvert/fermé × thème clair/sombre, zéro valeur changée ;
témoin = retirer le `.side.no-print` du tiroir (5 560 valeurs changent). Commit `e32e85e4`.
Deux pièges du banc : découper `calc(6px + env(…))` exige un compteur de profondeur de
parenthèses (une regex à lookahead coupe dans le `env(`) ; et une recherche texte de
l'ancienne règle dans le css la retrouve DANS le commentaire qui la remplace, seul postcss
fait foi. Argument décisif, à vérifier d'abord : la requête du tiroir ne dépend que de la
largeur (max-width:1020px ⊃ 820px) et il couvre les dix propriétés à spécificité
supérieure, donc les autres conditions media (pointer, hover, reduced-motion) sont hors jeu.

**23.09, 19 h 34 : la seconde aussi** (la « candidate suivante » ci-dessus, `.side{…z-index:60;overflow-x:auto}`
du bloc 1020px) retirée en `b7ef0a57`, PAS encore en ligne (la fenêtre BE a demandé d'attendre son bilan).
Troisième piège : le banc disait « NON PROUVÉE » parce qu'il ne décomposait pas `overflow` ; le tiroir pose
`overflow:hidden`, qui couvre `overflow-x`. Décomposer overflow, gap, padding, inset, border AVANT de conclure
qu'une propriété survit. Contrôle final retenu : AVANT/APRÈS sur les deux fichiers réels (`git show HEAD:` contre
l'arbre), multiensemble des règles (une seule en moins) + valeurs calculées de l'élément (zéro changée).
Restent en place, VIVANTES mais peut-être vestigiales : `.main{padding-bottom:86px}` et
`.content{padding-bottom:96px}` du même bloc, la place de l'ancienne barre du bas ; les retirer change la mise
en page, c'est une décision de conception, pas du code mort.

Lié : [[banc-nest-pas-navigateur]] (ici le hors ligne était la consigne, et la cascade est un
calcul, pas un rendu) ; [[worktree-claude-sur-main]].
