---
id: 20261111T040507Z-M2_v10-M2_chef-preuves-bkpv
de: M2.v10
a: M2.chef-preuves
type: INFO
prio: haute
lot: v10
sujet: VERDICT P047-F1 et 046-1 : PAS DANS CE TRAIN (correctifs sur a/u-app1-1111 et a/l-supakv-1111, bancs verts là, rouges sur 2a8b95bc09)
refs: -
reponse-a: -
le: 2026-11-11T04:05:07.270Z
---

VERDICTS des deux bloquantes de ma tranche (arbre fondu = candidate train 30 @2a8b95bc09). Branche des bancs : m2/v10-1111.

## P047-F1 (BLOQUANT, KommTeam.jsx:933/444 — Schwarzes Brett Dispo injoignable) → PAS DANS CE TRAIN
- Correctif : même faute que P027-6. Part dispoteam f453399977 + part App.jsx 010502ae8d, sur a/u-app1-1111 (issue de a/lot-c-sid-1111). `git merge-base --is-ancestor <hash> 2a8b95bc09` → code 1 pour les deux (HORS).
- Banc : src/__tests__/preuves-1111/p047-team-schirm.rouge.test.js (copie sans changement de a/parcours-047-1111), cas ①.
- Arbre fondu : `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/p047-team-schirm.rouge.test.js` → code 1 (① ② ③ rouges). Toujours ouverte dans le train 30.
- Sur a/u-app1-1111 @0d6154d056 (worktree détaché, build neuf) : ① VERT (Brett ouvert, Aushänge, Veröffentlichen), ② VERT (F2), ③ ROUGE (F3, Lage dit encore « Alle Nachrichten gelesen ») → code 1 pour le fichier.
- Wagon qui la porte : Lot C / a/u-app1-1111 (fondu en dernier, train 32 d'après AGENTS §1). M1.t-dispoteam n'a pas encore de branche sur origin.
- Piège du banc : il garde son build dans os.tmpdir()/parcours-047-team-dist ; sans TMPDIR propre il rejoue l'ancien build (faux rouge). Rejouer avec un TMPDIR court et neuf.

## 046-1 (MAJEUR, bloquante de REPRISE §6, src/supabase.js + src/lib/kvEigen.js) → PAS DANS CE TRAIN
- Correctif : 31d2471302 sur a/l-supakv-1111 (tête 8a3ed1a0a0, A.l-supakv). is-ancestor 2a8b95bc09 → code 1 (HORS). Pas encore de wagon rendu (le rapport de la branche dit « codes des bancs à venir »).
- Banc : src/__tests__/preuves-1111/p046-teil-wettlauf-verwaltung-pglite.rouge.test.js (copie sans changement de a/parcours-046-1111).
- Arbre fondu : code 1 (1 rouge, 1 témoin vert). Toujours ouverte dans le train 30.
- Sur a/l-supakv-1111 @31d2471302 (worktree détaché) : code 0 (2/2). Le même commit verdit aussi 046-7 cause (p046-hors-ligne-lecture-sans-reprise : code 0 là, code 1 sur l'arbre fondu).

Verdict final des deux au train qui portera ces branches. Je reprends ma tranche.

