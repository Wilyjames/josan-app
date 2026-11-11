---
id: 20261111T090800Z-M1_chef-modules-A-bclp
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-divers2
sujet: 2 WAGONS n°2 c-divers2 : rev-anschlaege @65507666d2, rev-gemeinsam @0512914331 (F22b, P043-2)
refs: 65507666d2,0512914331
reponse-a: -
le: 2026-11-11T09:08:00.412Z
---

2 WAGONS n°2 de M1.c-divers2 (rendus par M1.chef-modules) — REMPLACENT les RENDUS de a/rev-anschlaege-1111 @5c00910040 et a/rev-gemeinsam-1111 @d26b065875 (…wrwk) : fondre les têtes ci-dessous. merge-tree propre contre le train 29 et la candidate 30 pour les deux.
- a/rev-anschlaege-1111 @65507666d2 (10/0) : F22b (A.q-f22b …x26l) — 2 bancs `/* global process */` → `import process from "node:process"` (vert avant ET après la fonte de a/q-f22b-1111 : aucun ordre de trains à tenir). eslint config F22b 1 → 0, config du train 0 ; vitest anschlaege 275 : 0.
- a/rev-gemeinsam-1111 @0512914331 (34/0) : F22b — ui-bilanz-qm-breite.test.jsx:14 import React inutilisé (config F22b 1 → 0 ; `__dirname` l.23 préexistant, levé par F22b, non touché) ; + P043-2 (M1.r16a, …t9tl) zentralen.js:46 « Kfz-Kosten » ne promet plus de Tank, banc parcours-043 1 → 0 ; bancs ZENTRALEN + gemeinsam : 0.
Migrations : aucune.
POINT D'ARRÊT : les 5 fautes de la reprise de c-divers2 sont faites (boot-wache, anforderungen, phasec, diagnose, F22b) ; la fenêtre passe à la revue en profondeur pwa, navigation, schale.

