# Interrupteur `ln:postfach_tafel` (train 41, P3 P76 K10.12b, 14.11.2026)

Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.12b (Inhaber-Entscheid 30.10.2026) : « l'acceptation du tableau suffit et la boîte la reprend ».

- Où : `app_config.read_from["ln:postfach_tafel"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/dokument/lnL2Schalter.js` ; src/modules/ln/postfach.js (naechsteAktion, deckungsStandVon)

## AUS (défaut) : comme aujourd'hui
Un LN accepté sur la LN-Tafel (klassisch) demande encore « Prüfen » au Postfach, et la prestation reste « Prüfung erwartet ».

## AN
Accepté sur la Tafel : action suivante « nichts », prestation « gedeckt ». Aucun droit changé.
Aucune migration. La part C2 de la source (droit séparé) est P93, couvert par LN-ORDRE W6 (ln:ordre_entscheid_ln).

## Banc
`src/__tests__/t41b-ln-a-1114/p76-postfach-l2.test.js` (AN et AUS).

## Écran
LN-Postfach : un LN accepté sur la Tafel (file, Abdeckung).

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
