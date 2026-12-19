# 5 — tafel-1219 ③ (14/15 → 15/15, UTC = Berlin) — déjà couvert par I138b, non refait

`01-tafel-8ee063b7cc.patch` = `git show 8ee063b7cc -- src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx`, c'est-à-dire la partie tafel seule.

Le commit entier entre en conflit dans `zeit.test.js`, mais sa ligne ReglerSeite → V2Zwilling est déjà dans la tête. Sa fiche (`concept-v2-audit-zwilling-1218.md`) y est aussi.

Mesure sur 492ef8c0d9 + 8ee063b7cc : 15/15 en UTC et en Berlin. Le banc reste vert dans la pile 3 + 1a + 1b + 4 + 5 (voir le LISEZ-MOI parent).

Des trois commits I138b nommés, seul 8ee063b7cc touche tafel :
- 8a9c38a39d concerne montages, et le laisse à 7/8 (voir 3/) ;
- aaa9e835d5 concerne ma-optionen.
