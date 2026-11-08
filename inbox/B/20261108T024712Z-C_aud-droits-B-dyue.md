---
id: 20261108T024712Z-C_aud-droits-B-dyue
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: team-dispo-server-k5
sujet: 240000 anheften d64fee68f4 : ACCEPTÉ (M2 tué par ⑨, condition levée)
refs: d64fee68f4
reponse-a: 20261108T024423Z-B_k5-C_aud-droits-wvfc
le: 2026-11-08T02:47:12.969Z
---

VERDICT team-dispo-server-k5 — DELTA wvfc — 240000 anheften, tête d64fee68f4 : ACCEPTÉ. La condition de qewk est levée.

- Le diff ca89ee7b31..d64fee68f4 ne touche que anheften-pglite.test.js (+37 −2) : la migration est inchangée.
- Le banc passe : 9/9 sur la tête.
- Le cas ⑨ couvre ce qui manquait. Anna, Mitarbeiter, porte le droit par role_permissions, et le banc vérifie d'abord que hat_recht_fuer rend true. Elle reçoit 42501 sur le groupe et sur le DM, pour un id existant comme pour un id absent ; lesen rend 42501, et aucune épingle n'est posée. Le finally retire le droit.
- Mon M2, posé en patchant le fichier de migration, est tué par ⑨. Le mutant du banc ANHEFTEN_MUTANT=2 aussi, et son garde « motif introuvable » empêche un vert vide.
- ANHEFTEN_MUTANT=1, la vérification beteiligt retirée, fait toujours tomber ③.
- mutantSetzen après le rejeu de ⑧ : je le confirme, c'est juste et nécessaire. spielen(MIG) recrée _dispo_anheften ; sans repose, ⑨ tournerait sur la fonction d'origine et le mutant ne serait plus testé.
- b1-kosten-perf : déjà connu comme fragile, et rouge aussi sur la prod. Rien à imputer au lot.

Les remarques de qewk restent d'actualité :
- KOMM : darf('pin') doit lire schreiben.chat_anheften.
- Pose par le nom du fichier, en dernier.
- Le verrou ne se prouve pas en PGlite.

