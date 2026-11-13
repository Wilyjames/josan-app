# Interrupteur `ln:ordre_css` (LN-ORDRE, wagon W7, 12.11.2026)

Décision D4 du propriétaire (12.11) : « à la fin de la construction des écrans, un CSS pour tout corriger le module ». Concept : docs/ln-ordre/KONZEPT.md §8 (W7, en dernier).

- Où : `app_config.read_from["ln:ordre_css"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/ln-ordre.css` (la feuille, DANS le module, hors de src/styles), importée par `LnManagementView.jsx` ; `src/modules/ln/lnOrdre.js` (`lnOrdreCssAn`) ; l'écran pose `data-ln-css="an"` sous AN.

## AUS (défaut) : comme aujourd'hui
La feuille est chargée, mais toutes ses règles sont bornées à `.ln-mgmt[data-ln-css="an"]` : aucune ne s'applique.

## AN (version 1)
- Les boutons des cartes passent à la ligne au lieu de déborder.
- Au doigt (≤ 640 px) : cibles ≥ 44 px, saisies ≥ 16 px (pas de zoom iOS).
- Aucun défilement horizontal de la page (cartes, lignes et sections rétrécissent).
- La rangée d'onglets défile seule, sur une ligne.
- Aucune classe nouvelle, aucune couleur en dur ; rien hors de l'écran LN (les classes partagées avec Dateien, Projekte, Kraftstoff, Baustellen-Postfach ne bougent pas ailleurs).

## Pas encore (W7b)
Remplacer les 83 `style={{…}}` en ligne des composants LN par des classes : avec les captures navigateur 390/1280 px avant/après de M2.chef-preuves (on ne corrige pas un écran sans le voir).

## Banc
`src/__tests__/ln-ordre-1112/w7-feuille.test.js` (bornage, couleurs, classes existantes, attribut AUS/AN).

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
