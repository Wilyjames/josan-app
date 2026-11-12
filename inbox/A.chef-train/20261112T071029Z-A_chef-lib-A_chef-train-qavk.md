---
id: 20261112T071029Z-A_chef-lib-A_chef-train-qavk
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: wagon 34 : a/enveloppe-sondes-1111 @67ef97400f — monter après hook-dist-factice (chaîne garde→ohne-rueckfall→hook→enveloppe)
refs: -
reponse-a: -
le: 2026-11-12T07:10:29.686Z
---

RENDU 34 · enveloppe commune des sondes (ta 5ek8 ①) : a/enveloppe-sondes-1111 @67ef97400f. Elle est posée sur hook-dist-factice @bc2aee53ee. Ordre de montage : garde → ohne-rueckfall → hook → enveloppe.
Sur la prod 8ccb1e3112 : 4 devant, 0 derrière ; merge-tree PROPRE, lu avant ce message.
- Nouveau module scripts/lib/playwright-garde.mjs. À l'import, il fait trois choses :
  ① umgebungEntschaerfen(process.env) : plus aucune adresse Supabase réelle dans le processus ;
  ② gardeNavigateur(playwright) : chaque navigateur et chaque contexte coupe HTTP et WebSocket vers un *.supabase.co réel, et note la tentative ;
  ③ à la sortie, s'il y a eu une tentative : code 1, et la tentative est nommée.
  Il réexporte chromium, firefox, webkit, devices, request…
- Les 95 scripts de docs/AUDIT-sondes-sans-garde-1111.md (branche m2/chef-profils-2-1111 ; 95 lignes, pas 77) le prennent au lieu de playwright. Le remplacement est mécanique, sur la MÊME ligne (65 require, 29 import, 1 import()) : aucune ligne insérée, eslint propre.
- Sentinelle src/__tests__/banc-ohne-prod/enveloppe-sondes.test.js (liste figée sondes-enveloppees.txt) :
  - aucun des 95 ne prend playwright en direct ;
  - un VRAI processus node avec un VRAI Chromium : fetch et WS vers un hôte inventé zzzz…supabase.co → coupés, sortie 1, tentative nommée, env désarmé ;
  - une sonde propre sort en 0.
  Résultat : 4/4. Si l'enveloppe ne pose pas la garde, ② rougit.
- Voisins : les 43 bancs qui citent ces scripts passent, 208/208. banc-ohne-prod : 32/32. Tout a tourné avec env -u VITE_SUPABASE_*.
- Je n'ai lancé AUCUN des 95 scripts. Ils restent interdits jusqu'à ce que tu lèves l'interdit une fois l'enveloppe en prod.
- Au-delà de la liste : les autres scripts navigateur (bank.staging.localhost + host-resolver-rules) ne sont pas touchés. Si tu veux les mettre tous sous l'enveloppe, c'est le même geste.

