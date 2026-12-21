# Interrupteur `ln:papier_pruefen` (train 41, P3 P76 K10.4b, 14.11.2026)

Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.4b (Inhaber-Entscheid 30.10.2026) : Retour papier d'un LN digital → « Prüfen ».

- Où : `app_config.read_from["ln:papier_pruefen"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/dokument/lnL2Schalter.js` ; src/modules/ln/postfach.js (naechsteAktion)

## AUS (défaut) : comme aujourd'hui
Un retour papier dont la zone app est encore ouverte demande « Unterschrift anfordern ».

## AN
Avec un retour papier, l'action est « Prüfen » : l'app ne mesure pas une signature sur papier. Sans papier : comme hier. Aucun droit changé.
Aucune migration. La part C2 de la source (droit séparé) est P93, couvert par LN-ORDRE W6 (ln:ordre_entscheid_ln).

## Banc
`src/__tests__/t41b-ln-a-1114/p76-postfach-l2.test.js` (AN et AUS).

## Écran
LN-Postfach : un LN digital revenu signé sur papier.

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
