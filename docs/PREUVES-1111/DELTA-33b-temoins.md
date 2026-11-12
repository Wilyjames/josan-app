# DELTA 33b — témoins p028 / p057 réécrits (08:31Z, 12.11)

Prod : ed6b4c7ad0 (33b). Branche des bancs : m2/fix-temoins-p028-p057-1111 @e18a6e8bed (commits M2, accord de M2 08:28Z).

## Preuves du vieillissement (vérifiées sur ed6b4c7ad0)
- p057 : 88504a86bd (hotfix 11.11, ordre du propriétaire) — kommAnsicht.js kopfZuStart : au bureau Team s'ouvre barre repliée. Le témoin la déplie. 10 expect → 10.
- p028 : 70bdcc54d4 (P040-03) — App.jsx:4830, un retour popstate vers une vue hors allow est silencieux. Le refus nommé est vérifié via l'assistant. 12 expect → 15.

## Passages (vitest, env -u, headless-shell, lanceur-piège, un fichier)
| banc | résultat | N | code |
|---|---|---|---|
| p057-lohn-kommunikation.rouge | 4/4 | 0 | 0 |
| p028-einsatzleitung-assistent-doku-browser.rouge | 3/4 (P028-1 rouge, précondition « compte rendu affiché » vide) | 0 | 1 |

## Changements
- PROUVÉES (+5, depuis « pas dans ce train ») : P057-1 (①), P057-2 (②), P057-4 (③), P057-5 (④), P028-2. Aucun interrupteur allumé.
- P028-1 reste PROUVÉE (banc p028-1-geh-zu-traegt-view 2/2, DELTA-32h) ; le test navigateur P028-1 rouge à sa précondition va à fautes-app.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 411 | 0 | 37 | 17 | 79 | 12 | 556 |

## P028-1 tranché (M2 08:43Z) — 08:47Z
- Ce n'est pas une faute : un ordre GEH_ZU ouvre l'écran voulu, l'écran est le compte rendu (AuftragKarte.jsx:80 n'écrit « Ausgeführt » que pour un lauf qui reste sur la carte).
- Réécriture déclarée de la PRÉCONDITION seulement : « l'écran visé s'est ouvert » (pfad ≠ /assistent et = zielVon, plan ou stamm). 16 expect.
- m2/fix-temoins-p028-p057-1111 @a1ccce1508 : p028 4/4, N = 0, code 0. P028-1 reste PROUVÉE ; compte inchangé 411/0/37/17/79/12 = 556.
