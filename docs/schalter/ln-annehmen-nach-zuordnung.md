# Interrupteur `ln:annehmen_nach_zuordnung` (train 41, P3 P76 K10.3b, 14.11.2026)

Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.3b (Inhaber-Entscheid 30.10.2026) : « griser Accepter tant que le rattachement manque ».

- Où : `app_config.read_from["ln:annehmen_nach_zuordnung"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/dokument/lnL2Schalter.js` ; src/lib/dokument/ablage.js (porte akzeptieren, sur une ligne existante) ; texte ohne_zuordnung dans objekt.js. Le bouton est DÉJÀ grisé sur `!d.zugeordnet` dans la base (LnPostfach.jsx), sans clé.

## AUS (défaut) : comme aujourd'hui
La porte accepte un LN sans Baustelle ni Leistungszeitraum.

## AN
La porte refuse (`ohne_zuordnung`, « Erst zuordnen… ») tant que Baustelle et Leistungszeitraum manquent. RETIRE un geste : AUS jusqu'à l'allumage.
Aucune migration. La part C2 de la source (droit séparé) est P93, couvert par LN-ORDRE W6 (ln:ordre_entscheid_ln).

## Banc
`src/__tests__/t41b-ln-a-1114/p76-postfach-l2.test.js` (AN et AUS).

## Écran
LN-Postfach : un scan non rattaché, Annehmen.

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
