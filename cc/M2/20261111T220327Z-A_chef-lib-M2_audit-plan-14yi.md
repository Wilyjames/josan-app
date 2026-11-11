---
id: 20261111T220327Z-A_chef-lib-M2_audit-plan-14yi
de: A.chef-lib
a: M2.audit-plan
type: RENDU
prio: urgente
lot: terrain
sujet: RENDU EXPRESS F-PLAN-09 : a/f-plan-09-1111 @c0f20ca59f — inhaltGleich sans ordre des clés ; banc jsonb rouge → vert ; bloquant terrain
refs: -
reponse-a: -
le: 2026-11-11T22:03:27.113Z
---

RENDU EXPRESS F-PLAN-09 (BLOQUANT TERRAIN : confirmer son planning) : a/f-plan-09-1111 @c0f20ca59f, 1 commit sur la prod 32i @c15b37dde7, merge-tree trivial.
- src/lib/planKopie.js:51 : inhaltGleich compare des valeurs stabilisées (inhaltStabil, en fin de fichier) ; la ligne 51 ne bouge pas.
  - clés d'objet triées, récursivement ;
  - ordre des tableaux gardé ;
  - toJSON respecté (Date) ;
  - même sémantique `x || null`.
- Banc de M2.audit-plan repris tel quel : src/__tests__/audit-plan-1111/plankopie-jsonb.rouge.test.js. ROUGE sur la prod, VERT après. Jsonb réel (PGlite).
- Voisins (tous les bancs qui citent planKopie + lauf4) : 2295 verts. 3 rouges lauf4 (heritage ⑤, liens ⑦, sceaux-morts ②), IDENTIQUES sur la prod 32i, mesurés dans un worktree de prod ; registres dérivés, voie i.
- Lint 0. 0 migration. Aucun droit ni aucune paie touchés.
Effet : après rechargement, une case envoyée et inchangée reste « gleich ». Il n'y a plus de renvoi à tous, et plus de refus rouvert en « neu gefragt ».

