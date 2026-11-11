# RAPPORT — fahrgemeinschaft (`a/rev-fahrgemeinschaft-1111`) — reprise M1.c-flotte, 11.11.2026

## État à la reprise (04:50Z)
- Tête reçue de l'autre compte : ed3652d85e (Revue 17, FINIE ; audit `a/mod-fahrgemeinschaft-1111` @dacc93f599 déjà fusionné : `merge-base --is-ancestor` = 0).
- Rien de la branche n'était dans `origin/coord/train-ecrans-5` @ac82d59cc9 : 15 commits devant (le wagon 2.2 « train 30 » n'est pas dans cette tête). La branche est aussi contenue telle quelle dans `a/lot-j-geld-sicht-1111` (aucune différence sur ses fichiers).
- Fusion de la tête du train @ac82d59cc9 : propre, aucun conflit.

## Ce que la branche porte (fait par Audit 17 + Revue 17, non refait)
| id | ce qui change |
|---|---|
| mod 1 | « Einsteigen » sans Mitarbeiter choisi n'assoit plus un passager fantôme |
| mod 2 | refuser/confirmer une proposition revenue sous le même id agit de nouveau |
| mod 3 | un refus levé ne confirme plus une Simulation, ne garde plus d'adresse privée |
| mod 4 | « ich komme » seulement par un membre de l'équipage |
| mod 5 | heure de départ recommandée = celui qui commence le plus tôt |
| mod 6/7 | double tap sans effet (Anlegen/Einsteigen, bestaetigen/ablehnen) |
| rev 1 | 2 bancs repassent eslint (F06) |
| rev 2 | fins de Schicht 23:45 / 00:30 : 45 min, pas 23 h 15 |
| rev 3, 7 | dates « 10.08.2026 » dans les cloches et à l'écran |
| rev 4 | deux refus du même équipage → une seule pièce « Abgelehnt » (F2) |
| rev 5 | « Ablehnung aufheben » éteint sur une Simulation (F4) |
| rev 6 | voiture pleine = « 100 % besetzt » |
- Décision n° 14 (F5) : pas de nettoyage des données, l'avenir seulement — c'est l'état de la branche.

## Migrations
Aucune.

## Bancs joués après fusion du train (codes nus)
- `npx vitest run src/modules/fahrgemeinschaft src/__tests__/rev-fahrgemeinschaft-1111 src/__tests__/mod-fahrgemeinschaft-1111` → 63 fichiers, 495 tests → 0
- `npx eslint` mêmes dossiers → 0 (0 erreur, 0 avertissement)

## Verrou de lot
`git diff --name-only origin/coord/train-ecrans-5...origin/a/lot-j-geld-sicht-1111` nomme les 22 fichiers de cette branche (le lot J l'a fusionnée) : jusqu'au VERDICT du lot J, la seconde revue n'écrit que dans des fichiers du module qui n'y figurent pas (bancs neufs compris) et note le reste ici.

## POINT D'ARRÊT
Wagon rendu à A (tête de ce commit). Suite : seconde revue — lenteur mesurée, collisions, serveur (RLS, index, N+1), CSS 390/820/1440.
