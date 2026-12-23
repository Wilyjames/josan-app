PRÊT · ligne 26 « In der App übernehmen » (aucun Teil) · c2/direkt-uebernehmen-1223 @ 5e018182ca1 · CONTROLE-OK · fusion à blanc avec h96 (f032e84fca6) sans conflit · 0,9 s du clic à la liste, environ 3 s pour trois gestes

- App : `src/modules/planspielFassung/geste/`, clé `planspiel:fassung_geste_1223` (AUS ; Empfehlung: an), aucune migration, App.jsx inchangé. Contient aussi c2/plan-hand-1222 @ 134006a11be.
- Page : `seite/in-app.js`, deux lignes de `seite/nehmen.js`, `reihenfolge.txt` : déjà sur reprise/plan-1217, à reconstruire. Sans la clé, le bouton n'existe pas.
- Essayé dans l'app montée (données inventées), 1440 Geschäftsführung et 390 Einsatzleitung en plein écran : liste, Ja, écrit au serveur, Rückgängig, relu au serveur, « Plan senden » avec la question de l'app.
- Essayé à part, 1440 et 390 : la page construite envoie son choix pour neuf cas et la semaine entière ; l'app sait lire chaque message.
- Pas encore essayé : la vraie page dans le vrai cadre de l'app (attend l'hôte de la ligne 2), le retour dans la ville par le direct, et les vraies données.
- Reste une Aufgabe au lieu d'un geste direct : lit et Mitfahrt (la page ne connaît pas encore la maison ni le trajet).
- Bancs du dossier host : 3150 verts ; les trois rouges du passage (ville-autopilot, wenn-eins-hand, inventar) sont corrigés et relancés seuls.

Réserve R3 (dates et noms en dur dans `direkt/`), FINI, 23.12.2026 : 38 branches lues (toutes les `direkt-*-1223` et h96), hors bancs. **0 date, 0 semaine et 0 décalage horaire en dur** : les 92 lignes trouvées sont des commentaires, les calculs de jours partent de K.heute ou K.montag à midi UTC, et `Date.now()` ne sert qu'aux durées et à l'heure du contexte. Noms cherchés : huit noms de lieux de la maquette d'origine, 0 trouvé ; les noms de personnes n'ont pas été cherchés.
