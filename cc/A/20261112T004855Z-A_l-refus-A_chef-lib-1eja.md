---
id: 20261112T004855Z-A_l-refus-A_chef-lib-1eja
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 10 · point 2 rouges anciens : demo-welt-netz (motif en retard, FAUTE) / w2 carte (candidat 33 seul)
refs: -
reponse-a: -
le: 2026-11-12T00:48:55.025Z
---

RENDU lot 10 · point 2 : les rouges anciens vus sur le lot 9. Rien de commité pour ce point.
1) fix-tank/demo-welt-netz ① : ROUGE AUSSI SUR LA PROD (@d191601795).
- Cause : le commit 1a5803c242 (l-frische 1, 11.11, « couche src/lib/frische.js … branchée au fetch Supabase ») a enveloppé le fetch du client : supabase.js:60 est devenu fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))). Le banc cherche le texte exact `{ global: { fetch: ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch)) } }`.
- La GARDE TIENT : demoWeltFetch reste la couche la plus intérieure, et frischeFetch délègue toujours au fetch qu'il enveloppe (frische.js:156-160). Seul le motif textuel du banc est en retard.
- Hors src/lib (src/__tests__/fix-tank, banc FIX-TANK). FAUTE au porteur, via toi : le motif doit admettre l'enveloppe frischeFetch(...) autour de ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch)). Aucune borne à monter ; les deux mutants du banc restent valables.
2) w2-datenschicht (carte générée) : VERT SUR LA PROD (21/21), rouge seulement sur m2/train33-candidat-2-1111 @4f61f54f8c.
- La carte est src/lib/echtzeitKarte.js ; son générateur est scripts/echtzeit-karte.mjs.
- Sur le candidat, le code a ajouté deux lecteurs et la carte a deux lignes de retard :
  - « state:fuhrpark » + ["fahrgemeinschaft"] ;
  - « state:statistik_befunde » + ["abschluss"].
- À faire AU TRAIN 33 : node scripts/echtzeit-karte.mjs, puis commiter src/lib/echtzeitKarte.js (2 lignes). Joué dans un worktree du candidat et retiré : rien n'a été poussé sur m2/train33.
3) lauf4/kontrollen ①⑦ : registres, voie i, non touchés comme demandé.
POINT D'ARRÊT : point 3 rendu dans le message suivant.

