# C2-MOTOREN-VORNE — les neuf moteurs, devant (23.12.2026)

Fenêtre C2-MOTOREN-VORNE, compte 2. Demande du Chef, 14:05 : « les fonctionnalités des 9 moteurs sont cachées.. toutes les fonctionnalités doivent être rapidement accessibles ».

## Ce qui est là
- **La bande** sous la tête, dès l'ouverture, en plein écran aussi : neuf plaques, chacune avec son nom, un nombre du moment, ce qu'il veut dire et son état (ruft dich, rechnet, ruhig, fehlt).
- **Un clic** ouvre le moteur. Sous le titre : toutes ses fonctions, une ligne chacune, à gauche le nom, à droite la valeur de maintenant. **Le deuxième clic** arrive à l'endroit, ouvert et marqué. « Übernehmen » reste le geste existant.
- **Montré pour la première fois** (l'app le livrait, la page ne le disait pas) : l'ordre écrit de l'app (moteur 1), toutes les affaires avec délai et les Abläufe qui attendent (3), la crise du jour (4).
- **La fenêtre « Die neun Motoren »** commence par la même phrase que la plaque. Pour le but, les suites et le plan, un deuxième compte donnait un autre nombre (47 au lieu de 41 ; 15,7 Std. au lieu de 22 Std.) : cette phrase est remplacée, une question a une réponse.
- Clavier : flèches, Début, Fin, Entrée. Aucune boucle d'animation. Un profil sans droit aux montants voit des kilomètres.
- Téléphone : une ligne à glisser, nom et nombre (hauteur et place : C2-PREMIUM-TELEFON). Le sens du nombre est dans la vue et pour la voix, pas dans la bande.

## Fichiers
À moi : `seite/motoren-vorn.js`, `seite/stil-zz5-motoren.css`, `seite/abnahme/test-27.mjs`, une ligne dans `reihenfolge.txt`.
Touché chez d'autres, une ligne chacun :
- `teile/b9-sim.js` (« Vom Ziel her ») : un Nachweis absent n'écarte plus personne dans le texte, sauf avec la Sperre (ordre du Chef, 14:00). C'est le texte ; le calcul est à C2-SPERRE.
- `teile/a3-karte.js`, `lageMass()` : en plein écran, la hauteur de la bande compte dans la marge du haut.
- `teile/b10-voraus.js`, `ausFristen()` : chaque délai porte aussi son premier jour (`ab`), pour que la plaque « Was kommt? » compte les jours.

Vorschau et Autopilot ont la rangée de C2-PREMIUM-MODI : la mienne n'y montre que ce qui manque. Gelernt : seulement la leur. « Alle Rechnungen » est en bas de chaque vue sous « Andere Rechnungen » ; rien n'est retiré.

## Preuves (données inventées)
EN COURS, pas prêt à poser : test-27 38 sur 38 (1440 et 390) avant la dernière fusion, relancé sur l'état actuel ; les autres épreuves tournent ; images et mesure d'ouverture à refaire.

## Ouvert
- Trois gestes demandés n'existent pas dans l'app : « Verwaltung fragen », « Reserve anfragen », « Preis eintragen ». Je n'ai pas mis de faux bouton.
- Les affaires (moteur 3) arrivent sans lieu et sans heures : la vue le dit.
- « Was hält es aus? » reste sur « rechnet » plus longtemps que les autres : 33 pannes se calculent une à une. Avec des hypothèses, il ne recalcule qu'à l'ouverture de sa vue.
- « Stimmen die Schätzungen? » n'apparaît que si l'app livre la comparaison ; pas vu avec les données inventées.
- Pas essayé sur un vrai téléphone ni avec les vraies données.
