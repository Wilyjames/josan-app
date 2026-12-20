# `perf:stamm_ma_zeilen` — Stammdaten › Mitarbeiter : les lignes loin de l'écran attendent d'approcher

* **Clé CLIENT**, lue par `perfSchalterAn()` dans `src/modules/stammdaten/stammMaZeilenSchalter.js`. Fiche seule (comme les autres clés `perf:`).
* **AUS par défaut** = le comportement d'aujourd'hui : toutes les lignes du tableau Mitarbeiter sont posées à l'ouverture.
* Lot lenteur-1118 (M3.lent, 18.11.2026), ordre du propriétaire (« Verwaltung & System »).

## Ce qui se passait
Mesuré au banc (boot-bank, build de prod, carte prod, 120 Mitarbeiter, CPU×4) : l'écran pose 8 061 nœuds, dont 5 101 pour
ce tableau, et 843 champs de saisie (7 par personne) dans la même tâche : 1 172 ms de tâche longue, 3,4 s avant l'écran stable.

## Allumée ("an")
Les 20 premières lignes se posent tout de suite. Les suivantes sont un gabarit (une ligne vide de 54 px) et se posent quand
la page les approche (600 px d'avance), puis restent posées.

## Ce qui ne change pas
* la recherche filtre la liste, pas le DOM : elle trouve une personne non encore posée ;
* « + Mitarbeiter » : la fiche neuve se pose d'emblée et l'écran l'amène sous les yeux, comme avant ;
* l'impression pose tout ; sans IntersectionObserver, tout est posé ;
* une ligne posée ne redevient jamais un gabarit (ni saisie ni focus perdus) ; aucun droit, aucune écriture ne change.

## Ce qui change pour l'œil
La barre de défilement s'ajuste un peu quand une ligne plus haute que son gabarit se pose (cartes sous 620 px).
Un outil qui compte `table.stamm-mitarbeiter tbody tr` voit des gabarits (`data-platzhalter="1"`) tant qu'on n'a pas défilé.

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/stamm-ma-zeile.test.jsx`.
