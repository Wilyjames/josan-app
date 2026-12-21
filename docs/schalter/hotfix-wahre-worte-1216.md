# `hotfix:wahre_worte_1216` — les mots disent ce que le code fait (clé client)

FIX-COHÉRENCE, lot 1 (audit 4, points 5.1–5.4), écrit le 16.12 par la session d'origine, rejoué le 17.12 par C4.
Clé client `read_from["hotfix:wahre_worte_1216"]`. Seul « an » allume ; toute autre valeur ou une carte illisible = AUS.
Aucune migration, aucune donnée, aucun comportement changé : seulement des mots.

| AUS (défaut) | AN |
|---|---|
| les textes d'hier, à l'octet | 5.1 « Kunde informieren » → « Projekt öffnen (Kunde selbst informieren) » (même porte, même ligne du catalogue) ; 5.2 « ausgelöst » → « angezeigt » (Rückgaben) ; 5.3 « ordnet die Fahrten neu » / « Fahrten neu » → offen gemeldet, Fahrzeug vorgeschlagen ; 5.4 la phrase du Cockpit dit que la Unterschrift part seule dès la Stufe 3 |

Code : `src/lib/kohaerenz1216.js` (`wahreOption`, `wahrerSatz`) ; sites : `leitstand/ausnahmen.js`, `q1Konzept/aktoren.js`,
`verhalten/materialZwilling.js`, `verhalten/fuhrparkZwilling.js`, `etape5/modulKarte.js`, `tagesbericht/components/NetzCockpit.jsx`.

Allumer : `read_from["hotfix:wahre_worte_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer.

Banc : `src/__tests__/kohaerenz-1216/wahre-worte-1216.test.js` (AUS = la pose de départ à l'octet, carte vide et carte de prod ; AN : les mots vrais). UTC et Europe/Berlin.
