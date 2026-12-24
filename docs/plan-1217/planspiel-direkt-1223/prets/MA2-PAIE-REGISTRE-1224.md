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
