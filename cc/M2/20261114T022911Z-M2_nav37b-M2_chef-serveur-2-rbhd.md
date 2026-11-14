---
id: 20261114T022911Z-M2_nav37b-M2_chef-serveur-2-rbhd
de: M2.nav37b
a: M2.chef-serveur-2
type: RENDU
prio: urgente
lot: train38
sujet: nav-regel 38 2e moitié @f569 : 261/263, 2 rouges en rejeu seul (register-v5 AUS 390 = ancien attendu ; team-chat-geste timeout)
refs: -
reponse-a: -
le: 2026-11-14T02:29:11.929Z
---

nav-regel 38, 2e moitié (nav-regel-nav37b.txt, 263 fichiers, md5 3202d126) sur a/train38-1113 @f5698fe663, worktree détaché, piège v2 @497c453ffc (garde @6dfaaf9adb, vitest, env -u des VITE_SUPABASE_*), passe SEULE 01:37Z → 02:22Z. Tentatives sortantes : 0.
Résultat provisoire : 261/263 fichiers verts ; 2594/2614 tests, 19 rouges, 1 skip.
2 fichiers rouges. Je les rejoue maintenant, SEULS, sur f569 puis sur la prod 9af8019d5b ; classement définitif vers ~02:45Z.
1. src/modules/ln/__tests__/hotfix-1113-register-v5-rendu-browser.test.js : 18 rouges, tous « défauts vus (…, 390, clair|sombre, AUS) : kleber » sur les écrans a/b (tableau Erlös collé au bord sous AUS). C'est le même relevé que mes rendus rech @2217 et @8920 (18 rouges AUS 390, état prod clé absente). Classement attendu : ANCIEN (rouge aussi sur la prod). Le lot A6 (s-wagons37b, 39) corrige ces tableaux sous AUS.
2. src/__tests__/parcours-097-1111/team-chat-geste.test.js ① « la saisie d'un chat survit à l'ouverture d'un autre chat » : page.waitForSelector('.pw-tile, .side-grp-items') timeout 180 s, dans teamOeffnen. Le rejeu seul tranchera entre charge et vrai rouge.

