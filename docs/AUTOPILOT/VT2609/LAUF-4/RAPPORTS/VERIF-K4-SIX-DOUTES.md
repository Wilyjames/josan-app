# Les six doutes du recaleur, résolus (lecture seule)

Les six citations `src/modules/statistik/befunde.js:82` (`monatsTor`, les portes Befund/Aufgabe) sont VRAIES. Git log : le fichier n'a que deux commits anciens, aucun de K4 — le gabarit n'a jamais changé de forme.

Le `throw` s'étend sur deux lignes : `` `Monat ${monat} ist abgeschlossen — ${was || "keine Änderung mehr"}` `` (l. 82) `+ " (zuerst den Monat wieder öffnen)");` (l. 83). « zuerst » est sur 83 — absent de la seule ligne 82, d'où le doute d'un chercheur mot-à-mot sur une ligne unique.

Le banc `kontrollen.test.js` ⑦ le sait déjà : sa fenêtre (lignes 79-85, n±4/+3) couvre les deux lignes et trouve les trois morceaux du gabarit, « (zuerst…) » compris. Rejoué seul : **7/7 vert**, dont ⑦. Reproduit sans vitest, à la ligne 82 seule : « zuerst » absent — confirme la cause exacte du doute.

**Verdict : rien à reprendre.** Table et source sont d'accord ; le doute venait d'une fenêtre d'un seul recaleur plus étroite que celle de ce dépôt (convention déjà en usage pour `torwache.js:80`).
