# C2-SPERRE, lots 2 à 6, dans la tête du compte 4 (A3, 23.12.2026)

**Branche** `c4/sperre-next-1223` @ 34b237af5a2, base `c4/app-gesamt-next-1223` @ 6e4dcc9495f. La base a 39 commits de plus depuis ; essai de fusion : aucun conflit.
Repris : a9366d5c1a8, b44508128b0, 8e800b513f1, 176d3ebe0fb, 9862e67f368.

## Pose (COORD2) : l'ordre compte
1. **20261223651000 doit être en place AVANT** (notée posée dans REUNION-H97). Posée après 152100, elle renonce avec un avertissement et la cloche de nuit reste lente.
2. **20261223152000**, puis **20261223152100**.
3. Après la pose, rien ne change pour l'interrupteur : la clé `plansperre.haupt_1223` n'est pas posée, son absence veut dire « ein ». Les cloches, elles, changent tout de suite : « nicht mehr planbar » et « kritisch » seulement si une Sperre ferme vraiment la personne.

**Déjà posées ?** Les rejouer ne change rien, au bit près.
**Retour :** d'abord l'inverse de 152100, puis celui de 152000. Dans l'autre ordre, les cloches de la nuit s'arrêteraient ; l'inverse de 152000 refuse maintenant tant que 152100 est en place (ajout d'A3).
Preuve : `src/__tests__/c2-sperre-1223/reihenfolge-pglite.test.js`.

## Choix faits à la réunion
- Phrase gardée : « Alle Mitarbeiter sind planbar: Keine eingeschaltete Sperre greift ».
- Cloches d'échéance : deux corrections pour le même défaut. Gardée : celle du compte 2, qui demande à la porte du plan et suit l'interrupteur.
- Proposition de semaine : avec le juge (clé allumée), rien ne change. Sans lui, un papier échu n'écarte plus ; seul qui n'a ni titre ni fonction reste dehors.
- Unterweisungen : version du compte 4 (orange, jamais rouge).

## Rejeu à l'écran, personnes inventées
| | allumé | éteint | rallumé |
|---|---|---|---|
| Dokumente, « nicht planbar » | 1 | 0 | 1 |
| Zahlen-Cockpit, « nicht planbar » | 1 | 0 | 1 |
| Zahlen-Cockpit, « Doku läuft ab / abgelaufen » (rappel) | 3 | 3 | 3 |
| Stammdaten, papier échu contre une Schicht | montré | seulement le rappel | montré |

QM lit la phrase sans bouton ; l'Einsatzleitung n'a pas cet écran. Pas vu à l'écran : la pastille du Wochenplan (aucune dans la semaine ouverte) et une cloche partie de nuit (jugées par les tests).

## Tests
1 013 fichiers voisins : 12 365 verts, 22 rouges. 19 sont aussi sur la base ; les 3 autres venaient de cette réunion (téléphone du Mitarbeiter : leur papier « qui bloque » doit maintenant le dire), corrigés et verts. Base d'essai de C2-SPERRE : verte. La grande série n'a pas été jouée (Z2).
