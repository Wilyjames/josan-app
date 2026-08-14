# CAPSULE — Einsatzsteuerung 360°

**Étape** E0 SOCLE · **Unités closes** U0.1, U0.2 · **Curseur → U0.3**
Prochain défaut libre : **n153**

## U0.1 — CLOS, PASS-JOUE (build `HWChQlnZ`)
La Schicht porte le `maId`. Défaut **n152** trouvé à l'écran : le datalist
rendait « Daniel Hebinger » deux fois. `namensListe` distingue les homonymes,
et eux seuls ; choisir une entrée écrit le nom NU + le bon identifiant.
Mesure : `★ 4.6` disparaît quand on désigne l'autre Daniel. **Garde G8.**

## U0.2 — CLOS, PASS-JOUE (build `A9xeO43g`)
`darfEingeplantWerden(ma, schicht, kontext)` dans `mod/logic.js`. La règle
existait en QUATRE endroits divergents ; « en formation » avait deux
implémentations, et la liste des remplaçants ignorait les formations.
`planbarGrund` / `absenzGrund` ont disparu d'`App.jsx`.
Mesure (KW34, Do 20.08) : écriture → `⛔ Teddy Noumsi kann nicht eingeplant
werden — Urlaub genehmigt · 20.08.26`, cellule vide ; écran → Teddy sous
`🔒 Nicht verfügbar [URLAUB]`, absent des Vorschläge. **Garde G1.**
Suite : 372 fichiers / 6463 tests / 0 échec.

## U0.3 — L'UNITÉ SUIVANTE, à ouvrir maintenant
Le type d'état de donnée : `gemessen | berechnet | geschaetzt | unbekannt`.
Règle d'agrégation : **un total qui contient un `unbekannt` LE DIT**
(« ca. 274 EUR, ohne Unterkunft — Adresse fehlt »).
`unbekannt` n'est jamais 0, jamais 100, jamais silencieux.
C'est la brique que E5 (coûts) et E9 (optimiseur) consommeront ; la
construire seule, pure, sans encore la brancher sur un écran de coût.
Point d'accroche déjà en place : `personDerZelle` rend `quelle:"unbekannt"`
et `darfEingeplantWerden` rend `unbekannt:true` — deux producteurs naturels.

## Action suivante exacte
1. banc `mod/__tests__/u0-3-datenlage.test.js` AVANT le code : l'agrégation
   d'un `unbekannt` avec des `gemessen` ne rend jamais un nombre nu.
2. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER**. Le harness annonce le code
   du `echo`, pas celui de vitest : il a annoncé « 0 » sur une suite à 6
   échecs et sur un déploiement réseau échoué, le 14.08. Déjà vécu le 12.08.
3. i18n : toute chaîne allemande neuve part avec ses 5 traductions (I6) —
   le banc `i18n.logik.test.js` ne voit QUE les chaînes qui commencent par
   une majuscule.

## Navigateur — état à reprendre tel quel
Onglet `seed` sur `https://josan-cockpit.de`, **connecté** (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé, rien à restaurer. Mode démo : **éteint**.
Recettes utiles :
· démo = `sessionStorage.josan_demo="1"` + reload (écritures avalées).
· le jeu de démo contient un congé approuvé Teddy Noumsi le **2026-08-20**.
· la tabulation dans `computer{type}` ne change PAS de champ — deux frappes.
· le Kasten empile les jours : chercher l'élément texte « Donnerstag » et
  scroller son ancêtre scrollable, les onglets Mo/Di/Mi ACTIVENT un jour.
Aucun objet `P-*` en production : la démo vit en mémoire.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `720fca2`.

## Trois derniers commits
720fca2 E0 U0.2 : une seule porte pour la couche A, appelee par les cinq cotes
0ee3842 capsule : U0.1 clos PASS-JOUE, curseur U0.2, la porte unique armee
43e17a9 E0 U0.1 : la Schicht porte le maId, et l ecran sait dire lequel
