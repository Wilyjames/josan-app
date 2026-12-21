# ics:alt_uid_bereinigung_1122

- **Clé** : `app_config.read_from["ics:alt_uid_bereinigung_1122"]` — allumée : `"an"` (`schalterAn(K) === true` de `src/lib/schalterKarte.js`, dans un try/catch : `icsAltUidBereinigungAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/lib/woche.js` (`buildICSWecker`), appelé par les deux écrans « Wecker laden (.ics) » : `src/modules/maDesign2/plan/Plan.jsx` et `src/modules/ma/MaPlan.jsx`.
- **État à la livraison** : AUS (clé neuve, 22.11.2026, M8, n°753, branche `m8/nuit-ics-alt-uid-1122`). Aucune migration, aucune écriture.

## Pourquoi
Mesure E2 (n°753, banc `ics-uid-stabil` de `a/rev-lib-1111`) : depuis `2061e16498` (l-woche 2c), « Wecker laden » (`buildICS`) porte un événement par Schicht (n°270 ⑨, n°320 ⑦ le comptent) et les annulations des UID de position des imports d'avant (`josan-<name>-<i>`) ont été déplacées dans `buildICSAltBereinigung`, qu'aucun écran n'appelle. Un téléphone qui avait importé l'ancien fichier garde chaque Schicht en double, avec ses trois rappels.

## AUS (défaut)
Le fichier téléchargé est celui d'aujourd'hui : `buildICSWecker` rend `buildICS`, octet pour octet.

## AN
Le fichier téléchargé = `buildICS` entier, puis, dans le même VCALENDAR et avant `END:VCALENDAR`, les annulations de `buildICSAltBereinigung` (`STATUS:CANCELLED`, sans rappel ni lieu). Une annulation dont l'UID est déjà dans le fichier n'entre pas (un UID = un événement). `buildICS` lui-même ne change pas et ne lit pas la clé : un événement par Schicht (ce que `2061e16498` voulait garder). Un téléphone qui n'a jamais importé l'ancien fichier reçoit ses Schichten une fois chacune ; les annulations portent des UID qu'il ne connaît pas.

## Preuve
`src/__tests__/m8-ics-alt-uid-1122/ics-alt-uid-1122.test.js` : ① AN = le banc `ics-uid-stabil` de `a/rev-lib-1111` sur le fichier de l'écran ; ② les deux écrans ; ③ AUS = octet pour octet ; ④ témoin fichier neuf (RFC 5545, aucun UID en double, événements actifs = ceux de `buildICS`) ; ⑤ `buildICS` inchangé sous AN.

## Avant d'allumer
Certaines applications de calendrier affichent (barré) un événement annulé dont elles ne connaissent pas l'UID : sur un téléphone neuf, les annulations peuvent apparaître comme « Alter Eintrag (ersetzt) ». À regarder sur un iPhone et un Android avant d'allumer.

## Retour arrière
Retirer la valeur.
