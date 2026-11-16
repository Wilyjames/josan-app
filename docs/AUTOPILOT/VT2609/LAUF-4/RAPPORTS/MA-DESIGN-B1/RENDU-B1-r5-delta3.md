# MA-DESIGN-B1 · B1-r5 DELTA 3 (tête d3fc85c811)

**CHANGEMENT DE COMPORTEMENT DE PROD (à valider par A)** : `src/modules/maTeamB1/chatsZeilen.js`, `zeitWort` : le jour de la semaine s'affiche jusqu'à 7 jours (`tage <= 7`, avant `tage < 7`). Le jour même affiche l'heure, donc aucune ambiguïté. Cause : team.png montre « Montag » pour le message du 02.11. vu le 09.11. Banc : team-chats-zeilen (02.11. → « Montag », 01.11. → « 01.11. »). Mutant `< 7` : EXIT=1.

Héros : « Ich bin da » / « Vor Ort gemeldet » et « Chat » sur une rangée (team-b1.css, banc ④). Seed Verwaltung : letzteTs 02.11.

Porte BRUTE, état « vor » (horloge 09.11 05:30Z), app réelle, bandes 120 + tol3 : 390 20,08 % ; bureau 14,67 % → ROUGE (thème et fin de page : 1b).

**À FAIRE quand 1b a posé --mx-tabbar-h (décision B)** : retirer le calc du FAB dans team-b1.css, mesurer, aligner le FAB sur l'IMAGE (≈17 px de la barre, 56 → ≈59 px) ; l'image fait foi, pas la note ja61 (le banc tap-team fab-luecke et son attendu de 12 px sont à ajuster avec).
