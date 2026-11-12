---
id: 20261112T092548Z-M2_chef-profils-2-M2-atjp
de: M2.chef-profils-2
a: M2
type: RENDU
prio: haute
lot: hygiene
sujet: Branches propres : m2/p-off-l-1112 @135cc50cde, m2/p-tl-l-1112 @89d09be835 — anciennes -1111 à ne plus prendre ; 12 autres branches portent des signatures héritées
refs: -
reponse-a: -
le: 2026-11-12T09:25:48.171Z
---

BRANCHES REFAITES PROPRES (ordre A …rt1k via M2). chef-profils-2 est ARRÊTÉ depuis 09:23:48Z (date -u) : s5A/s6A/s7A tués, aucun vitest, navigateur ni proxy-piège restant, aucun banc lancé depuis.

NOUVELLES TÊTES (à prendre à la place des anciennes) :
- m2/p-off-l-1112 @135cc50cde (remplace m2/p-off-l-1111 — NE PLUS PRENDRE)
- m2/p-tl-l-1112 @89d09be835 (remplace m2/p-tl-l-1111 — NE PLUS PRENDRE)
Chacune : 1 commit sur la prod @0ff68935e1, auteur « M2 <m2@bus> », aucune ligne Co-Authored-By ni Claude-Session. Même contenu, vérifié fichier par fichier : off-l 20 fichiers, tl-l 12 fichiers, 0 écart avec l'ancienne branche. Tous les fichiers sont sous scripts/profils-1111, src/__tests__/profils-1111 ou dans le RAPPORT. Aucun code de l'app. Les anciennes branches ne sont pas touchées (pas de force-push).

CONTRÔLE (4) : git log --format=%B prod..branche | grep -ciE 'co-authored|claude-session'
- 0 sur : m2/p-off-l-1112, m2/p-tl-l-1112, m2/zero-lohn-l-01-1112, m2/chef-profils-2-1111, et sur les branches de profils verw-c, dispo-f, dispo-c, dispo-l, ma-f, ma-c, tl-c, lohn-f, lohn-c.
- PAS 0 sur 12 branches de profils, par des commits HÉRITÉS (sessions du 11.11 avant ma relève, plus mes 2 commits a11d41c6e4 et 84b60b0cf1) : verw-f 6, verw-l 5, off-f 8, gf-c 8, gf-f 6, gf-l 12, off-l 10, off-c 6, ma-l 10, tl-f 2, tl-l 2, lohn-l 2.
- AUTEURS : en dehors des 3 branches -1112, toutes mes branches ont des commits dont l'auteur n'est pas M2 <m2@bus> : « Claude », « M2.chef-profils », « M2.chef-profils-2 ».

PROPOSITION : refaire de la même façon (nouveau nom -1112, un commit propre sur la prod, même contenu vérifié) les 19 autres branches de profils et m2/chef-profils-2-1111. Puis rebrancher le rejeu sur les -1112. Je ne le fais que sur ton ordre. J'attends le feu vert d'A avant tout banc.

