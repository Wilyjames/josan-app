PRÊT · ligne 26, les 7 défauts de C4-ABNAHME-2 (aucun Teil) · c2/direkt-uebernehmen-1223 @ a8be26b1a3d · CONTROLE-OK · contient h96 (f0f9ce72ec4), 3 commits en plus, avance simple

- App (clé `planspiel:fassung_geste_1223`, AUS ; aucune migration nouvelle, App.jsx inchangé). Avant le Ja, « Vor deinem Ja noch offen » nomme chaque point : lit et nuits, trajet, véhicule, qualification, matériel, vrai début, « hat noch nicht zugesagt », Schicht déjà refusée, « Fahrzeug in der Werkstatt ».
- « Plan senden » attend si un lit, un trajet ou un véhicule manque, si le Fuhrpark refuse le véhicule, ou si le profil n'a pas le droit « Fuhrpark » (trouvé en 390 Einsatzleitung : le plan partait sans le véhicule). Le matériel et « noch zu bestätigen » sont dits, ils ne retiennent rien. Un véhicule à l'atelier est dit, il ne retient rien seul.
- « Gesendet an n von m » est relu au serveur ; Aufgabe sans date : champ dans la feuille.
- Page : `seite/in-app.js` (0fa7cde66f0) est sur reprise/plan-1217. **À reconstruire avec h96** : sans elle, l'app ne reçoit pas les points.

| épreuve | résultat |
|---|---|
| `geste-probe` de C4, 1440 Geschäftsführung | 13/13, et « zweites » seul 1/1 (« 2 von 2 ») ; joué avant le dernier commit (droit Fuhrpark), qui ne change rien pour ce profil |
| `geste-probe` de C4, 390 Einsatzleitung | 12/14 ; TÜV et Werkstatt rouges : ce profil n'a pas le droit « Fuhrpark », la feuille dit « kein Recht » à la place, et le plan attend. « zweites » non jouable à la suite des autres cas |
| `botschaft-probe` de C4, page neuve | 1/4 affiché : l'épreuve lit `offen[].text`, le point est maintenant dans `offen[].titel`, et elle attend d'anciens états. Lu à la main : lit 3/3, trajet 21/21 dits |
| gestes et plan1222 | 1605/1605 en UTC et en heure de Berlin |
| host, planspielFassung, fuhrpark | 4562/4563, joué avant le dernier commit |

- Rouge qui n'est pas de moi : `direkt/__tests__/rechte.test.js` (« bau: lohn_konfig »), rouge pareil sur h96 seul. `einstellen.test.js` est tombé une fois sous charge, vert seul.
- Pour C4 : dans `botschaft-probe`, lire `titel` avec `text`. Un lit réglé « in der Probe » reste « fehlt » pour l'app : c'est voulu, aucun lit n'y est attribué.
- Pas essayé : la vraie page dans le vrai cadre de l'app, les vraies données, le retour dans la ville par le direct.

## Première livraison (déjà dans h96)

Ligne 26 « In der App übernehmen » (aucun Teil) · c2/direkt-uebernehmen-1223 @ 5e018182ca1 · CONTROLE-OK · fusion à blanc avec h96 (f032e84fca6) sans conflit · 0,9 s du clic à la liste, environ 3 s pour trois gestes

- App : `src/modules/planspielFassung/geste/`, clé `planspiel:fassung_geste_1223` (AUS ; Empfehlung: an), aucune migration, App.jsx inchangé. Contient aussi c2/plan-hand-1222 @ 134006a11be.
- Page : `seite/in-app.js`, deux lignes de `seite/nehmen.js`, `reihenfolge.txt` : déjà sur reprise/plan-1217, à reconstruire. Sans la clé, le bouton n'existe pas.
- Essayé dans l'app montée (données inventées), 1440 Geschäftsführung et 390 Einsatzleitung en plein écran : liste, Ja, écrit au serveur, Rückgängig, relu au serveur, « Plan senden » avec la question de l'app.
- Essayé à part, 1440 et 390 : la page construite envoie son choix pour neuf cas et la semaine entière ; l'app sait lire chaque message.
- Pas encore essayé : la vraie page dans le vrai cadre de l'app (attend l'hôte de la ligne 2), le retour dans la ville par le direct, et les vraies données.
- Reste une Aufgabe au lieu d'un geste direct : lit et Mitfahrt (la page ne connaît pas encore la maison ni le trajet).
- Bancs du dossier host : 3150 verts ; les trois rouges du passage (ville-autopilot, wenn-eins-hand, inventar) sont corrigés et relancés seuls.

Réserve R3 (dates et noms en dur dans `direkt/`), FINI, 23.12.2026 : 38 branches lues (toutes les `direkt-*-1223` et h96), hors bancs. **0 date, 0 semaine et 0 décalage horaire en dur** : les 92 lignes trouvées sont des commentaires, les calculs de jours partent de K.heute ou K.montag à midi UTC, et `Date.now()` ne sert qu'aux durées et à l'heure du contexte. Noms cherchés : huit noms de lieux de la maquette d'origine, 0 trouvé ; les noms de personnes n'ont pas été cherchés.
