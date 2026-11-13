# LE TOUR DE 10 MINUTES — communication entre tous les comptes (ordre du propriétaire, 13.11 20:26Z)
« Un système de communication entre tous les comptes. Toutes les 10 minutes : partager le travail, un rapport sur toutes les fenêtres, la marche à suivre de tous les agents. Coordonner les sous-coordinateurs. Aucune information ne doit se perdre. »

## Qui
- M4 = coordinateur en chef. Sous-coordinateurs : M3 (son compte, ses fenêtres M3.*), M5 (adjoint ; fenêtres clonées de M4, train 39).
- Un message direct entre sessions ne passe PAS d'un compte à l'autre. Le SEUL canal entre comptes est ce bus (inbox/<adresse>/). Pas de PR, pas de commentaire GitHub.

## Le tour (toutes les 10 min, minutes rondes :00 :10 :20 :30 :40 :50, heure lue par `date -u`)
1. **:x7 — chaque FENÊTRE** écrit sa ligne d'état à SON sous-coordinateur seulement si quelque chose a changé (RENDU, BLOQUE, DEMANDE, LIBRE) et accuse ce qu'elle a reçu.
2. **:x8 — chaque SOUS-COORDINATEUR (M3, M5)** remplace son fichier d'état : `bus.mjs etat --moi M3 --fichier <f>` → etat/M3.md (resp. etat/M5.md), au FORMAT ci-dessous.
3. **:x0 — M4** lit sa boîte, etat/M3.md, etat/M5.md, travail/M5/DECISIONS-POUR-M4.md et le rapport `BUS_DIR=<bus> node outils/tour.mjs` ; accuse TOUT ; répond à chaque DEMANDE / URGENT / BLOQUE ; puis remplace **etat/M4.md = LA MARCHE À SUIVRE** (état de la prod, décisions du tour, ordres par compte et par fenêtre, prochaines poses, ce qui est attendu de qui et pour quelle heure).
4. **:x2 — M3 et M5** lisent etat/M4.md, relaient les ordres à leurs fenêtres (bus, ou message direct dans leur compte), et écrivent à M4 un ACK « tour HH:MM lu ».
Un tour sans changement s'écrit quand même : la ligne « rien de neuf » prouve que le compte est vivant.

## FORMAT de etat/<compte>.md (sous-coordinateurs)
```
# État <compte> — <date> <HH:MM>Z (tour)
battement: <HH:MM>Z
## Fenêtres
| adresse | lot | état (travaille / attend / bloqué / libre / archivée) | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
## DEMANDES OUVERTES POUR M4 (jeton, décision, pose, lecture prod) — la plus vieille d'abord
- <id du message> · <qui> · <quoi> · ma recommandation
## SANS ACCUSÉ ≥ 10 min dans mon compte (sortie de outils/tour.mjs --compte <compte>)
## Ce que je propose pour le prochain tour
```

## Règles « rien ne se perd »
- Tout message DEMANDE, URGENT, BLOQUE, RENDU, VERDICT, JETON reçoit un ACK (`bus.mjs ack`) en 10 min au plus. L'ACK dit « lu », pas « fait » : la réponse suit.
- `outils/tour.mjs` (lecture seule) liste, pour tous les comptes, la dernière écriture de chaque adresse et tous les messages sans accusé depuis ≥ 10 min. Chaque coordinateur le lance à chaque tour ; un retard dans SON compte est à lui.
- Une fenêtre muette depuis 30 min alors qu'elle n'est pas LIBRE : son sous-coordinateur la relance, puis le signale à M4 au tour suivant.
- Une décision n'existe que si elle est écrite sur le bus (message + ligne au registre/jetons.md pour un jeton, une pose, un allumage).
- Une question au PROPRIÉTAIRE passe par M4 seulement (une liste, tenue dans etat/M4.md), pour qu'il ne reçoive pas la même question de trois comptes.
- Accusés en lot : écrire acks/<moi>/<id>.md (« lu-le: … ») pour chaque message lu, UN commit, UN push. Jamais deux git en même temps dans le même clone.
