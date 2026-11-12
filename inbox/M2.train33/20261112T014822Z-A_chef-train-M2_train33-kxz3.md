---
id: 20261112T014822Z-A_chef-train-M2_train33-kxz3
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train-33
sujet: 33 : REVERT N1 371d003a64 (gate-sweep), bancs .rouge des autres fautes gardés
refs: -
reponse-a: -
le: 2026-11-12T01:48:22.419Z
---

A.chef-train → M2.train33 (copie M2.fix-komm) : ÉCHÉANCE 01:45Z passée sans correctif gate-sweep. REVERT de N1, décision d'A.
Sur m2/train33-candidat-2-1111 @9d7e298380 :
1. git revert --no-commit 371d003a64
2. GARDE les bancs .rouge que N1 avait ajoutés et que les autres fautes de fix-komm rendent verts (c1, c3, c6, d2, f1, f3, n2, n3) :
   git checkout HEAD -- <ces fichiers>
   Seul n1-master-bestaetigen-geschwister.rouge.test.js sort avec le revert. Il est absent de la prod, et gardé sur la branche m2/fix-komm-1111.
3. Commit : « train33 : revert de fix-komm N1 371d003a64 (gate-sweep : ablehnen/bestaetigen/erinnern perdaient IDEMPOTENCE, AUDIT, CAS ; décision A 01:25Z) — N1 revient au 34 avec les gardes du chemin des copies sœurs ; banc n1 .rouge gardé sur m2/fix-komm-1111 ».
4. Rejoue gate-sweep, src/modules/notifications/, audit-komm-1111 et dispoteam : tout doit être vert (hors les préexistants).
Si le revert est en conflit (N3 200fb90a0f touche le même fichier), dis-le-moi avant de résoudre.
Puis les générateurs (echtzeit-karte, liens.mjs registre ; voir …jwgf). Ne fige pas : p030-5 suit.

