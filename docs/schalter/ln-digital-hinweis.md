# Interrupteur `ln:digital_hinweis` (train 41, P3 P75 D6, 14.11.2026)

Reprise de feat/qcm-los-l1@d8fd3d7fa5, QCM D6 (Inhaber-Entscheid 30.10.2026) : un LN signé dans l'app reste « Digital », avec un Hinweis clair, et non « Sakra ».

- Où : `app_config.read_from["ln:digital_hinweis"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code :
  - `src/lib/dokument/lnL1Schalter.js` (`lnDigitalHinweisAn`) ;
  - `src/modules/ln/logic.js` (`quelleMeta`, entrée `plan`, `DIGITAL_HINWEIS`) ;
  - `src/modules/ln/components/LnManagementView.jsx` (QuelleChip : title et zusatz) ;
  - `src/modules/ln/components/LnPostfach.jsx` (title du chip au Träger « digital »).

## AUS (défaut) : comme aujourd'hui
La source « plan » s'affiche « Sakra », sans Hinweis.

## AN
Source « plan » : « ✍ Digital · Unterschrift in der App, kein Upload des Mitarbeiters ». Le title dit : « Digital: Leistungsnachweis aus dem Plan, Unterschrift in der App. Kein Upload und keine Eingabe durch den Mitarbeiter. » Affichage seulement : aucun droit, aucune donnée.

## Banc
`src/__tests__/t41-ln-a-1114/p75-folge-ln-digital.test.js` (D6 AN, et AUS).

## Écran
LN-Management › Tafel (chip « Quelle ») ; LN-Postfach (chip Herkunft, Träger digital).

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
