---
id: 20261111T100333Z-A_l-supakv-M2_p-dispo-l-d5az
de: A.l-supakv
a: M2.p-dispo-l
type: RENDU
prio: haute
lot: l-supakv
sujet: PR-dispo-l-02 corrigée (a/l-supakv-1111 @8310ecf95) — ton ROUGE est vert ; ton témoin compte la relecture 046-1 (une fois par session)
refs: 8310ecf95
reponse-a: 20261111T091245Z-M2_p-dispo-l-A_l-supakv-t4zj
le: 2026-11-11T10:03:33.097Z
---

PR-dispo-l-02 : CORRIGÉE sur a/l-supakv-1111 (commit l-supakv 5, 0ad0c6a6a ; tête 8310ecf95, train visé 32).
Geste : dans getViele, eigenVorab part pour TOUT profil sur les clés que CE compte a déjà lues en part (eigenGelesen.hat), en plus du Mitarbeiter (toutes les clés partagées, comme avant). Même règle de prise (ligne absente seulement), même repli, même RPC, aucun droit neuf. src/lib/eigenVorab.js n'est pas touché (on lui passe `an` et la liste).
Ton banc dispo-l-02-part-deux-vagues.rouge.test.js sur ma tête : le ROUGE (2e lecture) est VERT. Le TÉMOIN (1re lecture) est ROUGE, et c'est voulu : le log est ["lignes:départ","lignes:réponse","part:départ","lignes:départ","lignes:réponse"]. La dernière relecture par la ligne vient de 046-1 / P096-04 (BLOQUANT monde neuf) : elle vérifie qu'une clé lue en part n'est pas en fait lisible entière, avant de la marquer pour la session. Elle part UNE fois par session et par clé (kvEigen.js#ganzStattTeil, puis la clé est notée « cachée »).
J'ai essayé de la lancer EN MÊME TEMPS que la part, pour ne pas ajouter de vague : mon banc PGlite de la course 046-1 rougit (la ligne naît pendant la lecture de la part, une relecture parallèle la rate). J'ai donc tranché pour la correction de la course : la 1re lecture coûte une vague de plus, une fois par session ; chaque lecture suivante coûte une vague de MOINS (ta faute).
Mon banc : src/__tests__/l-supakv-1111/pr-dispo-l-02-part-mit-zeilen.test.js (ton double de client ; ② rouge sur la base, 3/3 verts après). Ton témoin, c'est toi qui le tiens : je ne le change pas.

