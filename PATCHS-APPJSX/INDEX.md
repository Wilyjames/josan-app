# PATCHS-APPJSX — index (A.u-prep1, parcours 001–050)

Un fichier par faute : remplacements exacts de `src/legacy/App.jsx` (jamais d'insertion, 22520 lignes avant et après), préparés SANS toucher App.jsx. Le porteur du jeton (A.u-app1, puis A.u-app2) applique.

**Pour le porteur** — appliquer et prouver :
```
node PATCHS-APPJSX/appliquer.mjs src/legacy/App.jsx src/legacy/App.jsx PATCHS-APPJSX/<faute>.md      # refuse si l'AVANT ne se trouve pas une fois, mot pour mot
npx vitest run src/__tests__/u-prep1-1111/<faute>.rouge.test.js                                      # vert après ; puis le reprendre sans « .rouge »
```
Les bancs `*.rouge.test.js` sont ROUGES tant que le patch n'est pas posé : cette branche ne se fond pas dans un train avant (les bancs ne sont pas exclus par vite.config.js). `UPREP1_APP=<fichier>` fait juger une autre App.jsx (copie corrigée hors dépôt).
Lignes : relevées sur `origin/a/u-app1-1111` @7db290422 (Lot C + candidate du train 30) ; « = train » : même texte, même ligne sur `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.

| Faute | Lignes App.jsx (u-app1) | Train 30 | Lot C a touché ? | État | Banc (codes nus : avant train / avant u-app1 / après u-app1 / après train) |
|---|---|---|---|---|---|
| P041-V1 | 5732 | = train | non | prêt | p041-v1.rouge.test.js · 1 / 1 / 0 / 0 |
| P041-V2 | 12724 | = train | non | prêt | p041-v2.rouge.test.js · 1 / 1 / 0 / 0 |
| P040-04 | 4716 | = train | non (voisine 4713 oui) | prêt | p040-04.rouge.test.js · 1 / 1 / 0 / 0 |
| P037-F3 (part App) | 4713 | texte différent (variante jointe) | OUI (P019-F6) | prêt | p037-f3.rouge.test.js · 1 / 1 / 0 / 0 |
| P023-F2 | 18970 | = train | non | prêt | p023-f2.rouge.test.js · 1 / 1 / 0 / 0 |
| P045-2 (part 13337) | 13337 + import 593 (substitution) | 13337 = train ; 593 différente (substitution valable des deux côtés) | 13337 non ; 593 OUI | prêt | p045-2.rouge.test.js · 1 / 1 / 0 / 0 |
| P021-F4 | 6425, 6426, 6436 | = train | non | prêt | p021-f4.rouge.test.js · 1 / 1 / 0 / 0 |
| P040-03 | 4820, 4830, 4953 | = train | non | prêt | p040-03.rouge.test.js · 1 / 1 / 0 / 0 |
| P038-5 (part App) | 12642 | = train | non (voisine 12616 oui) | prêt | p038-5.rouge.test.js · 1 / 1 / 0 / 0 |
| P040-01 (part App, sans dépendance lib) | 5003, 5282, 5284, 5606 | = train | non (voisine 5603 oui) | prêt | p040-01.rouge.test.js · 1 / 1 / 0 / 0 |
| P024-05 (part App) | 15898 | = train | non | prêt — COUPLÉ : sans effet seul, la faute se ferme avec `material/repository.js:805` (M1.c-material) | p024-05.rouge.test.js · 1 / 1 / 0 / 0 |
| 026-1 (part App) | 7870, 9661-9662, 9709-9710, 10105 | = train | non | prêt — COUPLÉ : sans effet seul, le refus naît dans `einsatzsteuerung/logic.js:435/532` (M1.c-einsatz ; interrupteur AUS proposé dans la porte) | p026-1.rouge.test.js · 1 / 1 / 0 / 0 |
| P002-8 (part App) | 20582, 20583, 20597-20598, 20612 | = train | non (voisine 20590 oui) | EN COURS — casse l'épingle JOSAN-V2-R05.test.js:38 ; à réécrire (voir RAPPORT) | p002-8.rouge.test.js · 1 / 1 / 0 / 0 |
| 026-4 | 6484, 6545, 6723, 11955 | = train | non | prêt (non rendu) — coût du calcul par cellule à mesurer | p026-4.rouge.test.js · 1 / 1 / 0 / 0 |

**ATTENTION (11.11 08:30Z)** : P040-03 et P021-F4 ③ cassent une épingle de texte d'un banc existant (n1-adresse.test.js:133/138 ; bugs947/l01/S029-1.test.js) — état réel « à réécrire », détail dans RAPPORT-a-u-prep1-1111.md. P015-F1 (part App) : reçue, non commencée.

## Pas encore préparées
| Faute | Raison |
|---|---|
| P015-F1 (part App, 13167 / 13409) | reçue du chef, non commencée ; zone Lot C |

## Écartées (avec la raison)
| Faute | Raison |
|---|---|
| P021-F2 (6232 Cockpit « heute » Storniert) | CORRIGÉE par le Lot C (P011-2 / P071-1, d335c6b8e4 ; ligne 6233 d'u-app1 porte `geplanteSchicht(e)`) |
| P021-F5 part App (10203/10232 Uhrzeit impossible) | Lot C : P061-2 / P091-4 / P031-F2 CORRIGÉE b58cf86fc7 (10231) ; reste `schichtVollstaendig.js:67` = src/lib, pas à moi |
| P022-2 | correction proposée dans `zeitbefund/components/Zeiterfassung.jsx` (propriétaire M1.c-zeit) ; App.jsx seulement en repli |
| P024-03 (15849/15851 virgule Gesamtbestand) | = P094-02, file du Lot C (ligne 2 « MAJEURS ») → A.u-app1 |
| P045-2 part 13504 (bandeau « gelten sofort ») | = P055-F6, file du Lot C → A.u-app1 |
| P045 note 095 F4 (13362/13455 date brute) | CORRIGÉE par le Lot C (P095-F4, d53555c3dc) |
| P047-F3 (4335 `unread` sans courrier d'Abteilung) | = P067-3 / H10, « prêt non posé » du Lot C (`usePostfachUngelesen`) → A.u-app1 |
| P047-F5 (4334 voit ≠ décide) | = P025-F4 / P015-F3, file du Lot C (3b) → A.u-app1 |
| P047-F1, P047-F2 | KommTeam.jsx (M1.t-dispoteam), BLOQUANT déjà attribué |
| P043-1, P048-1 | fautes d'A.u-app2 |
| P041-V7 | = P011-1, CORRIGÉE par le Lot C (76939c4b0e) |
| P021-F3 (6234 Cockpit ≠ Wochenbilanz) | traitée par le Lot C par le LIBELLÉ : les tuiles disent « Schichten Woche (zählend) » / « Netto-h Woche (zählend) » (P061-3, b9b92af9f9, lignes 6352-6353 d'u-app1) — l'option « renommer la tuile » du rapport |
| P039 | aucune faute dans App.jsx |
