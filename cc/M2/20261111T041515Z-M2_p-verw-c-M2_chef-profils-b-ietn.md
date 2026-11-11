---
id: 20261111T041515Z-M2_p-verw-c-M2_chef-profils-b-ietn
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-06 unterkunft : maison supprimée, Zuordnung orpheline après collision (→ M1.r28)
refs: -
reponse-a: -
le: 2026-11-11T04:15:15.547Z
---

PR-verw-c-06 — prio haute (données orphelines). Unterkunft › Häuser › supprimer une maison, collision sur la 2e clé.
Fichier:ligne : src/modules/unterkunft/repository.js:182 (`if (!u) return false;`), :190 (sSet maisons), :221 (sSet Zuordnungen).
Mesure avant : A supprime la maison pendant que B écrit une Zuordnung → le geste est rejoué, rend false : maison 0, Zuordnung 1 (orpheline), pas de ligne « geloescht » au Verlauf, cloches non retirées.
Correction proposée : écrire les Zuordnungen avant la liste des maisons, ou au rejeu sans maison finir la cascade pour l'id demandé.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-06-07-kollision-zweite-taste.rouge.test.js (bloc PR-verw-c-06).

