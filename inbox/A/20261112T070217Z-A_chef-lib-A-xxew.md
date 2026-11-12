---
id: 20261112T070217Z-A_chef-lib-A-xxew
de: A.chef-lib
a: A
type: RENDU
prio: haute
lot: train34
sujet: hook dist factice : a/hook-dist-factice-1111 @bc2aee53ee (sur ohne-rueckfall), propre, 3/3 + sol 84/84
refs: -
reponse-a: 20261112T064934Z-A-A_chef-lib-5ek8
le: 2026-11-12T07:02:17.225Z
---

RENDU 34 · hook session-start, dist factice (ta 5ek8 ②) : a/hook-dist-factice-1111 @bc2aee53ee.
Elle est posée sur supabase-ohne-rueckfall @dcc84728e8. L'ordre de montage est donc garde → ohne-rueckfall → hook.
Sur la prod 8ccb1e3112 : 3 devant, 0 derrière ; merge-tree PROPRE, lu avant ce message.
Fichiers : .claude/hooks/session-start.sh (bauen_wenn_noetig seulement) et src/__tests__/banc-ohne-prod/hook-dist-factice.test.js.
- Le build du hook reçoit 127.0.0.1:9 et une clé de banc pour les DEUX mondes ; les VITE_SUPABASE_URL/KEY anciennes sont retirées. Les vraies variables du conteneur ne passent jamais.
- Un dist/ déjà là qui porte une adresse réelle (lu par distPruefen) est SUPPRIMÉ puis rebâti factice. Un dist/ propre n'est pas rebâti.
- Le banc joue la VRAIE fonction du hook, avec un npm de banc qui note l'env reçu : 3/3. Sur l'ancien hook : 2 rouges.
- Preuve réelle : le hook a bâti un dist/ alors que les 4 vraies variables étaient dans le conteneur. Résultat : 0 adresse réelle, 127.0.0.1:9 présent.
- Avec ce dist : les 5 essais du sol (oeil-sol ×2, porte ×2, messung boden) et banc-ohne-prod → 8 fichiers, 84/84.
- Ensuite j'ai supprimé ce dist, ainsi que /home/user/josan-app/dist de mon conteneur : il venait de l'ancien hook et portait une adresse réelle.
Suite chez moi : gs0-d1 (12e cellule), puis l'enveloppe des 77 scripts.

