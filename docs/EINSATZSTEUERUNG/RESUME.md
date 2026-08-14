# CAPSULE — Einsatzsteuerung 360°

**Étape** E0 SOCLE · **Unité close** U0.1 · **Curseur → U0.2**
Prochain défaut libre : **n153** (n152 consommé, série globale du dépôt)

## U0.1 — CLOS, PASS-JOUE (build `HWChQlnZ`)
La Schicht porte le `maId` à côté du nom. Écrit par `setP`, transporté par les
trois chemins de sérialisation, lu par `personDerZelle` (identifiant d'abord,
nom ensuite pour les semaines anciennes, **aucune migration**).
Défaut **n152** trouvé À L'ÉCRAN : le datalist rendait « Daniel Hebinger »
deux fois → l'identifiant s'écrivait quand il ne sert à rien et jamais quand
il sert. `namensListe` distingue les homonymes, et eux seuls.
Chiffres : liste 5 noms nus inchangée · `★ 4.6` disparaît quand on désigne
l'autre Daniel · Teddy Noumsi garde `★ 3.2` · console 0 · réseau 0 4xx/5xx ·
suite 371 fichiers / 6456 tests / 0 échec.
**Garde G8 armée** (bancs F1, F3, F5, F9, F10).

## U0.2 — L'UNITÉ SUIVANTE, à ouvrir maintenant
UNE porte pour la couche A : `darfEingeplantWerden(ma, schicht) -> {erlaubt, gruende[]}`
dans `src/modules/einsatzsteuerung/logic.js`, appelée par l'écran ET par `setP`.
Elle doit **absorber** les verrous existants, pas les dupliquer :
`planbarGrund` (App.jsx ~2536) · `absenzGrund` (App.jsx ~2552) · `inSchulung`
(dans absenzGrund) · `isAbsent` · `verfuegbar!=nein` · `busy`.
PREUVE EXIGÉE : retirer un verrou DANS la porte → l'écran et `setP` changent
ENSEMBLE. Garde **G1**.
Note utile : `setP` résout déjà l'identifiant en tête (fait en U0.1) — la porte
doit recevoir la personne RÉSOLUE, pas une chaîne.

## Action suivante exacte
1. lire `planbarGrund` + `absenzGrund` dans `src/legacy/App.jsx` (~2536-2570)
   et `kandidatenBefund`/`gesperrt` dans `src/lib/planungsAssistent.js`.
2. écrire le banc `__tests__/u0-2-eine-tuer.test.js` AVANT le code.
3. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie dans le fichier, jamais la valeur annoncée par
   le harness** : `; echo` en fin de ligne rend toujours 0 (piège vécu 2×
   aujourd'hui, et déjà vécu le 12.08 en production).

## Navigateur — état à reprendre tel quel
Onglet `seed` sur `https://josan-cockpit.de`, **connecté** (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé, donc rien à restaurer.
Mode démo : **éteint** (vérifié `sessionStorage.josan_demo === null`).
Pour mesurer un homonyme : Stammdaten → `+ Mitarbeiter` → nom identique +
adresse différente, EN DEUX FRAPPES (la tabulation dans `type` ne change pas
de champ — elle atterrit dans le nom).
Aucun objet `P-*` en production : la démo vit en mémoire.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `43e17a9`.

## Trois derniers commits
43e17a9 E0 U0.1 : la Schicht porte le maId, et l ecran sait dire lequel
a5bc798 capsule autopilot : TEST 52 clos, curseur 53, TEST 53 arme
9ab6311 DEFAUT n151 : un conducteur sans permis, accepte sans un mot
