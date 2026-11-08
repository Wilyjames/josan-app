# Lot team-ma-dispo-k7 (B.k7) — AN-08 + bloc Team MA ↔ Dispo — voie HOTFIX

Ordre de Wilfrid (03:42Z, par B). Base : prod d74040e7a0 + 48c4cdc3a7 (240400). Plage PROPOSÉE 20261108260000-260999, sous réserve de A : on renumérote s'il le demande. Rien n'est appliqué.

## Migrations
- 260100 AN-08 typ « erinnerung » : CHECK + titel/fluss. « Gesehen » = team_anforderung_antworten(id, {}). Banc erinnerung-pglite 8/8, 2 mutants.
- 260200… bloc MA ↔ Dispo, dans l'ordre de B : kanal Schicht/Baustelle, réponse MA au fil Dispo, Gesendet, team_aufgaben, Brett-Quittung, compteur des non-lus, Gruppe verlassen, cloche Unterweisung.

## Choix prudents (écrits, pas demandés)
- 260100 : fluss('erinnerung') = NULL (aucun flux relié) ; client index.js NON touché (7 entrées, titre du serveur).

## État
- 08.11 : 260100 vert.
- 08.11 : RENDU 260100 (bancs-gardes verts, wache1 = rouge de la base). RECYCLE B.k7 (428k tokens) : 240500 et 260200+ à une fenêtre neuve.
