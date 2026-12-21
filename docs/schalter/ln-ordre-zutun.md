# Interrupteur `ln:ordre_zutun` (LN-ORDRE, wagon W3a, 12.11.2026)

Ordre du propriétaire (12.11) : « réorganiser efficacement le module LN, c'est trop touffu ». Concept : docs/ln-ordre/KONZEPT.md §4-§5.

- Où : `app_config.read_from["ln:ordre_zutun"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/lnOrdre.js` (`lnOrdreZutunAn`), `LnPostfach.jsx` (`eingangOeffnen`, bloc `ln-postfach-eingang-offen`), `LnEingangTafel.jsx` (prop `onOeffnen`, bouton « Prüfen »).

## AUS (défaut) : comme aujourd'hui
La lecture « Eingang » du LN-Postfach est en lecture seule : pour agir, revenir à « Zu tun » et chercher le dossier (6 à 7 clics).

## AN
- Chaque ligne de la lecture « Eingang » porte « Prüfen ».
- « Prüfen » ouvre, au-dessus de la lecture, **la ligne complète du dossier** du Postfach (Öffnen, Zuordnen, Annehmen, Korrektur anfordern, Archivieren… selon les droits) et l'aperçu à côté. 2 clics au lieu de 6-7.
- La décision reste dans le Postfach, sous les mêmes droits (`postfachRechte`) ; la tafel n'écrit rien.

## Banc
`src/__tests__/ln-ordre-1112/w3-eingang-pruefen.test.js` (rendu serveur AUS/AN ; le clic réel au navigateur : M2.chef-preuves).

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
