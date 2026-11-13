# Interrupteur `ln:ordre_entscheid_ln` (LN-ORDRE, wagon W6, 12.11.2026)

Décision D1 du propriétaire (12.11) : accepter ou refuser un LN, c'est le droit « Leistungsnachweise » (`ln`), surtout le LN-Manager. Concept : docs/ln-ordre/KONZEPT.md §0, §8.

- Où : `app_config.read_from["ln:ordre_entscheid_ln"]`. **`"ein"` = allumé écran ET base** (migration umlauf-natur ②) ; `"an"` = écran seul ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/lnOrdre.js` (`lnOrdreEntscheidAn`, `LN_ENTSCHEID_GESTEN`), `src/modules/ln/postfachFile.js` (`postfachRechte`, motif `RECHT_TEXT.entscheiden`). roles.js n'est pas touché : le domaine `ln` existe déjà.

## AUS (défaut) : comme aujourd'hui
Dans le LN-Postfach, tout profil qui voit le module (vue `ln` ou `postfach`) et écrit « dateien » peut Annehmen, Korrektur anfordern, Archivieren.

## AN
- **Annehmen**, **Korrektur anfordern** (avec « Annahme zurücknehmen » et la demande aux destinataires) et **Archivieren** demandent EN PLUS le droit `ln` (darfSchreiben("ln"), surcharges de la matrice comprises). Le bouton reste visible, grisé, avec le motif : « Annehmen, Korrektur und Archiv entscheidet nur, wer die Leistungsnachweise schreiben darf (LN-Management). »
- Déposer, ranger (Zuordnen), libérer, priorité, attentes, clôture de semaine : inchangés (« dateien »). Büro et Dispo déposent toujours le papier.
- Sur l'écran principal, Akzeptieren / Ablehnen passaient déjà par la porte `ln` : les deux écrans disent maintenant la même règle.

## PORTE SERVEUR (12.11, VERDICT M2 …43ef) : migration umlauf-natur ②
Sous `"ein"`, la base juge sur un LN (vorlage LNW-) : Annehmen et Korrektur (manager) = part `ln` (schreiben.ln) ; la part `dateien` garde zuordnung / freigabe. Fiche : docs/schalter/ln-ordre-umlauf-natur.md. Archivieren : part `dokument_archivieren` (administrator, geschaeftsfuehrung), inchangée.

## LIMITE d'origine (avant la migration)
La **porte serveur** du Postfach (`dokumentAblage`, `lnPostfachRepository`) juge encore « dateien » (`POSTFACH_BEREICH`). Sous AN, l'écran ne propose plus le geste aux profils sans `ln`, mais un appel direct passerait encore. Pour l'imposer côté serveur : faire juger `annehmen` / `korrektur` / `archivieren` sur `ln` dans la porte (et la migration si la base vérifie le domaine). `getrennt` reste `false` tant que ce n'est pas fait.

## Banc
`src/__tests__/ln-ordre-1112/w6-entscheid-ln.test.js` (tous les profils de la matrice, AUS et AN).

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
