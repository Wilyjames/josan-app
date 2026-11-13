# Interrupteur `ln:ordre_kopf` (LN-ORDRE, wagon W1, 12.11.2026)

Ordre du propriétaire (12.11) : « réorganiser efficacement le module LN, c'est trop touffu ». Concept : docs/ln-ordre/KONZEPT.md §5.

- Où : `app_config.read_from["ln:ordre_kopf"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/lnOrdre.js` (`lnOrdreKopfAn`), `LnManagementView.jsx` (mêmes lignes qu'hier), `LnKopf.jsx` (prop `mitRe`).

## AUS (défaut) : comme aujourd'hui.

## AN
- Les quatre tuiles « Ohne LN · Ohne RE · Zu prüfen · Tage komplett (LN & RE) » quittent l'écran. La tête (LnKopf) dit déjà « ohne LN », « Rückgaben zu prüfen » et « Tage komplett » (avec l'anneau) ; elle dit en plus « N Schichten ohne RE ».
- Le bandeau rouge « N Schicht(en) OHNE Leistungsnachweis » quitte l'écran : la tête dit le même chiffre et son bouton mène à la liste.
- Ce qui reste : le bandeau « ohne LN in ANDEREN Wochen » (info unique), « Womit anfangen » (replié), les retours, les demandes des Mitarbeiter.
- Le chiffre « Zu prüfen » de la tuile (jours dont le LN est eingereicht) se lit dans « Zu tun › Nach Tag » (statut sur chaque carte).
- Aucun geste retiré, aucun droit changé.

## Banc
`src/__tests__/ln-ordre-1112/w1-ein-kopf.test.js`.

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
