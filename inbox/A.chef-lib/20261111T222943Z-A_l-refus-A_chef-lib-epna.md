---
id: 20261111T222943Z-A_l-refus-A_chef-lib-epna
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-6 2/4 : T-03 relecture tombée garde read_from, a/l-refus-6-1111 @55c0c51920
refs: -
reponse-a: -
le: 2026-11-11T22:29:43.200Z
---

RENDU EXPRESS L-REFUS-6, faute 2/4 : T-03 MAJEURE (backendFlag, relecture tombée).
Branche : a/l-refus-6-1111, tête 55c0c51920. Position : 2/2 (devant/derrière sur coord/train-ecrans-5). merge-tree : PROPRE.
CORRECTION : src/data/backendFlag.js:69, ligne remplacée une pour une. Avant : if (error || !Array.isArray(data)) { konfigSetzen(null); return tot; }. Après : if (error || !Array.isArray(data)) { if (!konfig) konfigSetzen(null); return tot; }.
- Une relecture qui renvoie une erreur (réseau, 5xx) garde la carte read_from déjà lue ; elle ne retombe plus en « kv » pendant 5 min.
- Si aucune carte n'a encore été lue, le comportement est le même qu'avant.
- 401 : la relecture s'arrête toujours (return tot inchangé).
BANC : src/__tests__/audit-transverse-1111/T-03-backendflag-relecture-tombee.rouge.test.js (m2/audit-transverse-1111 @5dfc9a1499), repris tel quel, aucune assertion retirée. Avant : 1 rouge. Après : 1/1 vert.
Bancs voisins (tous ceux qui citent backendFlag) : 151 fichiers, 1551 tests verts.
MIGRATIONS : aucune.
POINT D'ARRÊT : W4 et T-03 verts ; en cours : F-PLAN-06/07 (planFolger).

