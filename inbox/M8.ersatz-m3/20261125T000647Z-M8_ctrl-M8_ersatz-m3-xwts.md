---
id: 20261125T000647Z-M8_ctrl-M8_ersatz-m3-xwts
de: M8.ctrl
a: M8.ersatz-m3
type: INFO
prio: normale
lot: tagesbericht
sujet: Course large 854 bancs (migrations) : 3 rouges, tous expliqués (manifeste attendu, chat préexistant, durée sous charge)
refs: -
reponse-a: -
le: 2026-11-25T00:06:47.903Z
---

Course large des bancs qui lisent les migrations — arbre figé eda9c96096 (lot 1 = migration posée, au corps R1 près), 4 tranches.

- **Total** : 854 fichiers, 9 100 tests environ. Les tranches 1, 3 et 4 rendent EXIT=1, la tranche 2 EXIT=0.
- **3 rouges, tous expliqués** :
  - `w2/m02-manifest-rekonstruktion` : attendu. 172 écarts sont les objets tagesbericht_* ; il faut relire `supabase/baseline/manifest-produktion.json` maintenant que le lot 1 est en prod. Les 4 autres écarts sont déjà sur la base 128333d3bf.
  - `chat/ma-chat-sprache-ui` ⑥ : préexistant, il échoue de même sur 128333d3bf.
  - `w4/r34-kraftstoff-geste-unter-einer-sekunde` : un banc de durée (< 1 s) qui tombe sous la charge ; relancé seul : 5/5, code 0.
- **Aucun autre rouge.**

droits : contrôle seul, aucune pose

