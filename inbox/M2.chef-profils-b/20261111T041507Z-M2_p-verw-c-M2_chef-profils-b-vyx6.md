---
id: 20261111T041507Z-M2_p-verw-c-M2_chef-profils-b-vyx6
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-c
sujet: FAUTE PR-verw-c-04 dateien : restauration en collision = erreur pour un geste réussi, corbeille bloquée (→ M1.r30b)
refs: -
reponse-a: -
le: 2026-11-11T04:15:07.468Z
---

PR-verw-c-04 — prio normale. Baustellen-Postfach › corbeille des photos : restauration en collision.
Fichier:ligne : src/modules/dateien/repository.js:583 (`throw new Error("Foto ist bereits im Dossier")`), :588-590 (deux sSet sur deux clés).
Mesure avant : B restaure X ; un autre poste met une autre photo à la corbeille entre les deux écritures → erreur « Foto ist bereits im Dossier » pour un geste réussi, X au dossier ET en corbeille ; chaque nouveau clic relève la même erreur (entrée de corbeille irrécupérable).
Correction proposée : si la photo est déjà au dossier et encore en corbeille, finir le geste (retirer l'entrée, tracer) au lieu de lever.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-04-foto-wiederherstellen-kollision.rouge.test.js.

