# `zwilling:kontingent_einmal_1223` (AUS)

**Ce que ça change.** Aujourd'hui, chaque fiche sans contrat pose sa propre question « Wochenkontingent für Mitarbeiter ohne Vertrag setzen », sans valeur. Allumée : une seule question pour toutes, « Personen: 79 · Stunden je Woche: 40 ».
**La valeur.** Celle que l'app suppose déjà pour une fiche sans contrat : 40 heures, ou la valeur `zielStunden` des Stammdaten. Elle ne sert qu'au plan, jamais à la paie. Un contrat la remplace.
**Rien sans un Ja.** Après le Ja, chaque fiche est relue. Partie, passive, sous contrat ou déjà remplie : elle reste comme elle est. Un nouveau venu n'est pas touché. « Rückgängig » retire exactement ce que ce Ja a écrit, sauf ce qui a été changé depuis.
**Droits.** Ceux de l'écran « Planung nach Vertrag » : écrire les fiches et écrire le plan. Aucun droit ne change.
**Allumer.** Aucune migration. Les anciennes questions ne sont plus revues, le rangement (`20261223140000`) les ferme après 24 h avec leur raison.
**Retour.** Éteindre la clé. Les questions par fiche reviennent. Une question commune encore ouverte se ferme de la même façon.
**Banc.** `npx vitest run src/modules/stammdaten/__tests__/kontingent-alle-1223.test.js`
**À l’écran.** `node scripts/zwilling-neu-1223/kontingent-einmal.mjs --karte <CLES-PROD.tsv> --aus <dossier>` : app montée, base inventée, 360 et 1440, Nein, Ja, Rückgängig.
**Pas essayé.** La vraie base.
