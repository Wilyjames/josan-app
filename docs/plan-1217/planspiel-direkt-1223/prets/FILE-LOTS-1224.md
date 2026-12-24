# FILE DES LOTS — un lot, une mise en ligne (ordre du Chef, 24.12. 06:51)

Dès qu'un lot est prêt : **une ligne en bas de « À poser »**, poussée tout de suite. COORD2 lit ce fichier toutes les dix minutes, le pose seul, puis écrit l'heure dans « Posés ».
La branche contient la production du moment (`git merge` de la dernière version de « Posés »), rien d'autre qui ne soit pas prêt. Pas de réunion de plusieurs lots. Pas d'attente d'un « BON ».

Forme : `sha | branche | ce que le Chef verra, une phrase | migration (dossier) ou — | clé et valeur, ou —`

## À poser
- f808ac27e33 | c4/h98-lohn-kette-1224 | La paie avec le jumeau, jusqu'à l'Auszahlung | 20261224000600, posée dans les deux bases à 07:14 | aucune clé neuve

## En cours de pose
- 21aa09a3b16 | c4/h98-ma-abend-1224 | Mitarbeiter : clavier ouvert dans le chat, grande écriture, Unfallmeldung refusée | — | —

## Posés (production, heure de Berlin)
| Heure | Version | Lot |
|---|---|---|
| 06:57 | e693a0bb127 | h104, réunion (la dernière) |
| 07:05 | 73884fbbf7f | h105 = c4/h98-naechste-1224 @ e95490ce4d8, avec trois clés à 07:10 |
