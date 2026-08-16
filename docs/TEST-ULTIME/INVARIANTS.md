# TEST-ULTIME — INVARIANTS TRANSVERSAUX

| id | invariant | formule / question | unités qui le prouvent | dernière preuve | état |
|---|---|---|---|---|---|
| MONEY | Conservation de l'argent | Aucun euro perdu, créé ou compté deux fois |  |  | OPEN |
| MATERIAL | Conservation du matériel | stock0 + entrées - sorties + retours = stock1 |  |  | OPEN |
| TIME | Conservation du temps | chaque heure réelle a une destination unique et n'est pas doublée |  |  | OPEN |
| IDENTITY | Identité | le même objet/personne reste le même entre modules |  |  | OPEN |
| STATUS | Cohérence d'état | aucun état contradictoire sans transition tracée |  |  | OPEN |
| SINGLE_SOURCE | Source unique | un fait calculé a un moteur autoritaire, les consommateurs le lisent |  |  | OPEN |

Un invariant peut être `PARTIAL` pendant la campagne. `DONE` exige une preuve finale ou une RESERVE explicite pour chaque invariant.
