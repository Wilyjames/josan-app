# Interrupteur `read_from["lohn:buero_satz_ein_ort"]` — P1 P31 (train 41, couloir LE-a, 14.11.2026)

Code : `src/modules/lohn/bueroExportVermerk.js` (`BUERO_SATZ_EIN_ORT_SCHALTER`, `bueroSatzEinOrtAn`), `src/modules/lohn/components/BueroTab.jsx` (carte des Konditionen Büro, 2 lignes remplacées), `bueroStundenlohnAnzeige` (lohn/bueroPersonal.js, existant).
Banc : `src/__tests__/t41-le-a/p29-p31-buero-datev-satz.test.js`. Source : fix/k3-sperre-failclosed c69bffb399 (Audit Business 16-K2).
Aucune migration.

## Ce que c'est
Le Stundenlohn d'un MA du bureau se réglait à deux endroits (Büro-Personal avec « Gültig ab », et la carte Konditionen) : deux vérités possibles.

## AUS (défaut)
La carte Konditionen montre son champ « Fix €/Monat », comme avant, dans tous les modes.

## EIN
En mode Stundenlohn, la carte MONTRE le taux (lecture seule, « — wird in „Büro-Personal" gesetzt (mit Gültig ab) ») au lieu du champ Fix ; le taux à venir s'il y en a un. Le montant n'apparaît qu'à qui voit les montants par personne (`euroJePerson`, droit sonder.verdienst_je_person) ; sinon « — ». En mode Fixgehalt : le champ Fix, comme avant.

## Qui perd quoi
Personne ne perd un droit. Le taux ne se saisit plus que dans Büro-Personal.

## Basculer
`… value || '{"lohn:buero_satz_ein_ort":"an"}'::jsonb …` ; retour : `value - 'lohn:buero_satz_ein_ort'`.
