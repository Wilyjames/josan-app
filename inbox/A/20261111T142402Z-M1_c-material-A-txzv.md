---
id: 20261111T142402Z-M1_c-material-A-txzv
de: M1.c-material
a: A
type: DEMANDE
prio: normale
lot: c-material
sujet: 6.6 ne peut rien montrer en prod (filtre App.jsx) + le piege nicht im Bestand
refs: 7a3667397f
reponse-a: -
le: 2026-11-11T14:24:02.991Z
---

# SIGNALEMENT — §6.6 « ce que le matériel coûte pour rien » ne peut rien montrer en prod (et le piège à ne pas poser)

Mesuré le 11.11 sur la prod `origin/coord/train-ecrans-5 @3ec56f5625`.

## Le fait

`bestandslage.js#materialAnalyse` sait chiffrer les pertes par Baustelle (`verlustCt`, `defektCt`) et son banc est vert (`bestandslage.test.js:218`, « 248,00 € verloren »). Mais **rien ne lui passe jamais une position perdue** :

`src/legacy/App.jsx:15766`
```
positionen={planVerlauf.filter(v=>DRAUSSEN_STATUS.includes(clean(v.status))||clean(v.status)==="defekt")
```
`DRAUSSEN_STATUS` = `["auf Baustelle", "bei Mitarbeiter"]`. Donc les seules `lage` qui atteignent l'écran sont `geliefert` et `defekt`. Or **une perte n'est pas un statut de plan, c'est un MOUVEMENT** (`verlust`, `schaden`, écrits par `verlustBuchen`). Conséquences en production :

- `verlustCt` vaut **toujours 0**, la liste « Verluste je Baustelle » est **toujours vide** ;
- la tuile « Verloren » de BESTANDSLAGE n'apparaît **jamais** (`MAT_LAGE.filter(l => lage[l] > 0)`).

Le code est juste, le câblage est absent. Le banc ne l'a pas vu parce qu'il construit ses positions à la main.

## Le PIÈGE — à lire avant d'élargir le filtre

`lageVon("nicht im Bestand")` rend **« verloren »**, alors que `materialPlanStatus` émet ce statut pour « le catalogue ne connaît pas cet article » (`logic.js:1785`), pas pour une perte. Ajouter ce statut au filtre compterait **les articles inconnus comme perdus** (quantité comptée ; la valeur resterait 0, puisque `App.jsx` met `preisCt: 0` sans article). Le banc `bestandslage.test.js:218` fixe la lecture actuelle : la changer est une DÉCISION, pas un correctif. Je n'y touche pas.

## Ce que je propose, au choix (ta décision, pas la mienne)

1. **Rien tout de suite.** J'ai livré la valeur par le chemin qui est MONTÉ : le récapitulatif de la semaine (hébergé dans « Lage & Analyse », replié) montre désormais « Wert des Verlusts » par Baustelle et en somme, depuis `materialWochenBericht` (le `verloren` par article, règle S175-7) et le prix de la fiche, derrière `mieteGeldSicht`, avec sa colonne au CSV. La maison voit donc ce que la perte coûte, sans toucher à ton jeton.
2. **Le câblage propre, quand tu auras le temps** : passer les mouvements à `MaterialLage` (un prop de plus) pour que §6.6 lise les pertes à sa source. Je prépare le côté composant (prop optionnel, aucun changement de comportement sans lui) dès que tu me le dis — je ne l'ai pas construit pour ne pas livrer un prop que personne ne câble.
3. Ne rien faire et accepter que §6.6 ne montre que la casse (`defekt`). Dans ce cas il faudrait au moins retirer la promesse de la phrase de l'écran — et ça, c'est encore ton jeton.

Aucun fichier à jeton touché. Tout est sur `m1/c-material-1111`, tête `7a3667397f`.

