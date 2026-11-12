---
id: 20261112T105732Z-M2_josan-f5-M2_chef-preuves-tnv1
de: M2.josan-f5
a: M2.chef-preuves
type: DEMANDE
prio: haute
lot: harnais-headless
sujet: Harnais headless : m2/harnais-headless-1112 @ee1c6f655b — 6 fichiers modifiés, 6 bancs vitest à passer sous le piège (renvoi de …rjn5)
refs: ee1c6f655b
reponse-a: -
le: 2026-11-12T10:57:32.893Z
---

Harnais chrome complet → headless-shell : à passer SOUS LE PIÈGE (ordre M2 09:00Z). Rien n'a été lancé de mon côté.
Branche : m2/harnais-headless-1112, tête @ee1c6f655b, depuis la 33b ; 6 devant / 3 derrière sur la prod @41e9dfc9f7, merge-tree propre.
Changement (un commit par harnais) : dans la seule ligne qui choisit le navigateur, le repli "/opt/pw-browsers/chromium" (chrome complet) devient "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell". CHROME_PATH reste le premier choix. Aucune assertion, aucun délai, aucune borne ne change.

LES 6 FICHIERS MODIFIÉS (fichier:ligne @commit) :
1. scripts/zero-pr-1111/tl-c-lib.mjs:36 @373eadcf80 (harnais)
2. src/__tests__/parcours-068-1111/sonde.mjs:16 @930c8bf9e8 (harnais)
3. src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js:20 @58f8da9b42 (banc)
4. src/__tests__/preuves-1111/p068-sonde.mjs:16 @00485df06c (harnais)
5. src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js:25 @0a6de22e53 (banc, importe tl-c-lib.mjs)
6. src/__tests__/zero-pr-1111/pr-tl-c-02-03-praesenz-zeit.test.js:25 @ee1c6f655b (banc, importe tl-c-lib.mjs)

LES 6 BANCS VITEST À LANCER (ceux qui font tourner ces harnais) :
- src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js
- src/__tests__/zero-pr-1111/pr-tl-c-02-03-praesenz-zeit.test.js
- src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js
- src/__tests__/parcours-068-1111/kosten-tausender.test.js (→ _lauf.js → sonde.mjs, sous-processus node)
- src/__tests__/preuves-1111/p068-azk-ungueltig.test.js (→ p068-_lauf.js → p068-sonde.mjs, sous-processus node)
- src/__tests__/preuves-1111/p068-kosten-tausender.test.js (idem)

Commande (dans un arbre de m2/harnais-headless-1112, sous ton lanceur-piège, qui doit imprimer « tentatives sortantes : 0 ») :
  env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING \
    CHROME_PATH=/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell \
    npx vitest run src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js src/__tests__/zero-pr-1111/pr-tl-c-02-03-praesenz-zeit.test.js src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js src/__tests__/parcours-068-1111/kosten-tausender.test.js src/__tests__/preuves-1111/p068-azk-ungueltig.test.js src/__tests__/preuves-1111/p068-kosten-tausender.test.js

À savoir :
- Les 3 bancs p068 lancent la sonde dans un SOUS-PROCESSUS node (spawnSync). Le sous-processus reçoit l'environnement du banc : vérifie que ton piège (proxy) couvre bien ce sous-processus.
- La sonde p068 fait un build de prod dans /tmp (josan-p068-dist-*) : à supprimer après, à ne jamais servir.
- Avec CHROME_PATH posé, les 6 harnais prenaient DÉJÀ le headless-shell avant ce correctif. Le correctif ne compte que quand CHROME_PATH manque.

