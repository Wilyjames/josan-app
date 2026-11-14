# Interrupteur `dokument:freigabe_je_fassung` (train 41, P3 P76 K10.16b, 14.11.2026)

Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.16b (Inhaber-Entscheid 30.10.2026) : « nouvelle validation dès qu'un contenu validé change ».

- Où : `app_config.read_from["dokument:freigabe_je_fassung"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/dokument/lnL2Schalter.js` ; src/lib/dokument/ablage.js (nachfuehren, Korrektur nach Versand, versionAnlegen : `freigabeMitnehmen`) ; objekt.js#neueVersion reste pur et reçoit la décision en paramètre.

## AUS (défaut) : comme aujourd'hui
vN+1 reprend la Freigabe de vN si les Pflichtangaben ouvertes sont identiques (« Freigabe übernommen aus vN »).

## AN
vN+1 naît sans Freigabe : le LN-Management relibère. RETIRE un état acquis : AUS jusqu'à l'allumage.
Aucune migration. La part C2 de la source (droit séparé) est P93, couvert par LN-ORDRE W6 (ln:ordre_entscheid_ln).

## Banc
`src/__tests__/t41b-ln-a-1114/p76-postfach-l2.test.js` (AN et AUS).

## Écran
LN-Dokument : modifier un LN libéré (nouvelle Fassung), puis Freigabe.

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
