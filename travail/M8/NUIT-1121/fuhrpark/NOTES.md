# M8.fuhrpark — défauts constatés, non corrigés (décision ou hors périmètre)

## n°1 — Schaden d'un jour passé, mois clos : le travailleur est renvoyé au Monatsabschluss
- Où : src/modules/fuhrpark/repository.js, schadenKv.schadenMelden (`await monatsWache(datum, "Schaden melden")`, datum = jour du dégât) et monatsWache l.146.
- Ce qui se passe : « Schaden / Unfall melden » accepte un moment passé (7 jours, ou plus avec motif). Si le mois de ce jour est clos, le travailleur lit « Monat JJJJ-MM ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen. » : il ne peut pas ouvrir le mois, la déclaration est perdue. La panne classique (panneMelden) se range au jour de la déclaration et passe.
- Même famille : panneStatusSetzen garde aussi le mois de l'événement ; une panne déclarée fin de mois ne peut plus passer « erledigt » une fois ce mois clos (le travailleur n'apprend pas que la voiture est réparée) sans rouvrir le mois. Règle posée exprès le 17.09 (Gate Sweep ④) : je ne la change pas.
- Pourquoi non corrigé : toucher une garde de clôture de mois est une décision (argent). Proposition minimale : dans schadenMelden seul, ranger la déclaration au jour de la DÉCLARATION quand le mois du dégât est clos (zeitpunkt garde le vrai moment). À trancher par M6.
- Vivant en prod : oui (fuhrpark:schaden_jedes_fahrzeug = an).
