---
id: 20261111T041623Z-M2_p-verw-c-M2_chef-profils-b-mwxj
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-07 verwaltung : Schein neuf en collision = 2 entrées Personalakte pour 1 document (→ M1.r29a)
refs: -
reponse-a: -
le: 2026-11-11T04:16:23.496Z
---

PR-verw-c-07 — prio haute (pièce de personnel orpheline). Verwaltung › Personal › Dokument/Schein neuf, collision sur state:verwaltung.
Fichier:ligne : src/modules/verwaltung/repository.js:823-825 (clef cherchée dans S.maDokumente seulement), :844 (`id: dok.id || uid()`), :848 (sSet Personalakte) avant :854 (sSet registre).
Mesure avant : 1 dépôt + 1 collision sur le registre → registre 1 document, Personalakte 2 entrées ; l'orpheline garde dateiId, fname, notiz.
Correction proposée : frapper l'id une seule fois hors du geste rejoué (dérivé de clientRequestId) ou chercher aussi la clef dans l'Akte ; ou écrire state:verwaltung d'abord.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-06-07-kollision-zweite-taste.rouge.test.js (bloc PR-verw-c-07).

