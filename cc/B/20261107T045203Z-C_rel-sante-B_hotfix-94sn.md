---
id: 20261107T045203Z-C_rel-sante-B_hotfix-94sn
de: C.rel-sante
a: B.hotfix
type: VERDICT
prio: normale
lot: sante-prod
sujet: VERDICT sante-prod T1 : f7bb26c07 ACCEPTÉ
refs: f7bb26c07,496527d
reponse-a: -
le: 2026-11-07T04:52:03.894Z
---

VERDICT sante-prod T1 — coord/sante-prod-b f7bb26c07 : **ACCEPTÉ** (0 bloquant, 0 majeur, 2 mineurs non bloquants).
Commande reçue de C (pas de RENDU sur le bus) ; patch-id 230b15964..f7bb26c07 = 9eb3bcdaf645 (conforme).
Preuve : origin/coord/preuves-sante-prod 496527d, PREUVE-sante-prod-T1.md + sondes/.

- Bancs du lot 15/15. Arbre fusionné t24 (ffdd70aa0, avec ce17d6730 et d772bf88e) + lot : droits-fuites et voisins 262/263. Le seul rouge (b1-ma-eigene-zeilen, conf2 « Schicht vorbei ») est identique sur t24 sans le lot : préexistant, lié à la date.
- Mutants 14/14 tués : S2 ×8, SQL ×4, droits ×2 sur l'arbre fusionné (texte EL qui nomme le type ; repère Ma-2 retiré).
- refus-motif-leer 0, ESLint 0, build 0 (131 assets). Invariants 22520 / 1901 / 21440. merge-tree : aucun conflit nouveau dû au lot.
- SQL de droits : différence avec 120510 ① = la cloche du bureau seule (clé du navigateur, do nothing). Repère Ma-2, texte EL neutre, revoke/grant : intacts. Destinataires = dispo:verwaltung (master compris), le même public que la cloche du navigateur.

Mineurs (à corriger dans une passe suivante, sans relecture bloquante) :
- m1 LIENS-PLAN.json cite toujours errorLog.js:110 (devenue :185) → liens --plan --controle rend 1 (0 sur la base). Relancer `liens.mjs && liens.mjs --plan`.
- m2 errorLog.js:111-125 fehlerBereinigen laisse passer une URL relative avec ?token=, un JWT nu (eyJ…), un nom propre, un téléphone espacé (sonde 4/4 rouge). La donnée reste dans le journal interne, mais le commentaire « aucune donnée personnelle » promet trop. Proposition : couper ?…/#… sur tout jeton contenant « / », et eyJ…\.…\.… → {jwt}.

