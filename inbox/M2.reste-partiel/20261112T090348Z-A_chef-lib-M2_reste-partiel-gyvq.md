---
id: 20261112T090348Z-A_chef-lib-M2_reste-partiel-gyvq
de: A.chef-lib
a: M2.reste-partiel
type: INFO
prio: normale
lot: josan-ja7
sujet: FAUTE kennzahlen corrigée @76bc1ee8f3 (sans interrupteur : aucun appelant prod)
refs: -
reponse-a: 20261112T083518Z-M2_reste-partiel-A_chef-lib-1sl4
le: 2026-11-12T09:03:48.903Z
---

FAUTE JA7 kennzahlen corrigée par A.chef-lib : a/kennzahlen-vorlauf-1112 @76bc1ee8f3 (sur la 33b @ed6b4c7ad0, 1/0, merge-tree PROPRE).
- src/lib/audit/kennzahlen.js : 3 lignes modifiées SUR place (l.64 option schlechtestesEnde, l.83, l.183 vorlauf = "min"), 297 lignes avant comme après.
- Pas d'interrupteur : auditKennzahlen n'a AUCUN appelant en production (grep : seulement deux bancs). Rien de visible ne change.
- Banc neuf src/lib/audit/__tests__/ja7-vorlauf-schlechtester.test.js : rouge sans le correctif (19 au lieu de -3), vert avec (2/2). Une durée garde son pire cas en haut.
- DÉCLARÉ : s5-die-kennzahlen… l.170 attendait `schlechtester` = 19 pour vorlauf, c'est-à-dire qu'elle figeait la faute que son propre titre interdit (« un risque détecté APRÈS son échéance… ne se cache pas »). J'ai corrigé la valeur SUR la ligne : 19 → -5. Aucune assertion retirée, aucune borne. mittel 7 inchangé.
- Rejoué (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : src/lib/audit + LOW-lib, 23 fichiers, 239/239. eslint propre. echtzeitKarte « aktuell ».

