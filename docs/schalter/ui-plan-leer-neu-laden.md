# ui:plan_leer_neu_laden

- **Clé** : `app_config.read_from["ui:plan_leer_neu_laden"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/components/planLeerTuer.js` (`schalterAn`, `src/data/backendFlag.js`). Client seul, aucune écriture.
- **État** : absente en prod (relevé du 17.11.2026).

## AUS (défaut)
Quand le démarrage n'a pas pu lire le plan, l'écran « plan vide » s'affiche sans aucune sortie : une relecture
ciblée ne rebâtit pas le plan depuis cet écran (`data` reste `null`). La personne doit deviner qu'il faut
recharger la page.

## AN
L'écran « plan vide » porte un bouton qui recharge la page (le démarrage rejoue), et sous le bouton une phrase
simple qui dit quand la connexion manque — cet écran passe avant `OfflineLeiste`, aucun bandeau ne le dit sinon.

## Banc
`src/__tests__/t30/plan-leer-erneut-laden.test.jsx`.

## Retour arrière
Retirer la valeur : la pièce n'affiche plus rien.
