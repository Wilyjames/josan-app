# MA-2 · Paie : fichiers récents lus en entier, défauts et corrections (24.12.2026)

Branche `c4/paie-registre-1224` (réunie avec `c4/h98-naechste-1224` @ 5f994f66b5b). Monde inventé. Aucun montant, aucun droit changé.
Registre : `docs/ablaeufe-1216/dissection/lohn/lot-08.*`, 34 fichiers ajoutés, périmètre 302.
Test : `src/modules/lohn/__tests__/ma2-paie-register-1224.test.js` ; les huit essais ont été vus rouges sans la correction.

| Défaut | Où | Correction |
|---|---|---|
| Le marqueur partait avant l'envoi : si la lecture ou l'envoi tombait, la cloche « Lohn freigegeben » ne partait plus jamais. | `freigabeWartet.js` | La cloche reste gardée et repart 30 s plus tard, une seule fois (même identifiant) ; dix essais par session, puis à la prochaine ouverture. |
| Deux personnes du même nom : la fiche de paie de l'une comptait pour l'autre ; une retenue ouverte chez l'une arrêtait l'autre. | `kette1223/kette.js` | L'identité d'abord ; le nom seulement si l'identité n'est pas celle d'une autre ligne du mois. |
| Seul le Brutto change : « 640,00 € → 640,00 € ». | `lohnStandGeaendert.js` | Le Brutto est nommé et montré. |
| « Zuletzt vollständig gelesen » suivait l'heure de l'appareil. | `lohnStand.js` | Heure de Berlin. |
| Une retenue Kraftstoff d'un mois passé, jamais décidée, manquait dans la chaîne : « Abzüge » paraissait fini. | `kette1223/lesen.js` | Elle attend encore, comme dans l'écran Abzüge ; le calcul ne prend que les retenues du mois, comme avant. |

Regardé, sans défaut : les autres fichiers du lot 08.

## Deux personnes du même nom (suite, demande de COORD4)

Branche `c4/namensgleiche-1224` (elle contient tout ce qui précède). Règle : la maId décide ; le nom seulement là où elle manque. Essais : `src/__tests__/serie-1224/namensgleiche-1224.test.js` (huit, vus rouges sans la correction).

| Où | Ce qui se passait | Maintenant |
|---|---|---|
| Schichttausch et Check-in (`tauschSchichten.js`, `MaSonstigeAntraege.jsx`) | L'écran proposait aussi les Schichten de l'autre personne. | Seulement les siennes. Le Check-in n'a pas d'essai à lui. |
| Reprendre une Schicht (`antraege/logic.js`, `planTuer.js`) | « Doppelt » parce que l'autre personne travaillait ce jour-là. | Refus seulement si c'est la même personne. |
| Case du demandeur (`tauschPruefung1213.js`, `einreichenImpakt1213.js`) | La case de l'autre pouvait être prise. | Jamais une case qui porte une autre maId. |
| Prüfassistent (`pruefassistent.js`, `PruefassistentPanel.jsx`) | Vorschuss et Kraftstoff comptés chez les deux ; une seule carte pour deux. | Chacun les siens. La carte séparée n'a pas d'essai à elle. |
| « 7. Krankheitswoche » et Kürzung (`abwesenheitHinweise.js`) | Deux maladies courtes faisaient une longue ; les jours non payés comptaient chez les deux. | Par personne. |
| Personal (`personalLage.js`) | Les Schichten de l'autre étaient « à remplacer ». | Seulement celles de la personne absente. |
| Vertragsverlauf (`vertragVerlaufNachtrag.js`) | Le journal ne porte que le nom : risque d'écrire le contrat de l'autre. | Nom partagé : rien n'est proposé, le conflit est nommé. |

Laissé, à décider par le Chef : heures et AZK par nom (clé `lohn:gruppe_maid_1122` ; corrigé le 24.12. : elle est ALLUMÉE en production, rien à décider) et la limite d'un Abzug (`abzugVerfuegbar.js`), parce que des montants changent ; Klärung, Rückmeldung et confirmations ne portent que le nom dans leurs données.
