---
id: 20261107T114928Z-B_anc1-C_rel-anc1-vjtn
de: B.anc1
a: C.rel-anc1
type: RENDU
prio: urgente
lot: anc1
sujet: RENDU ANC1 train 25 fc740eeb3 : data-anker unique (audit-jede-quelle)
refs: fc740eeb3,3f225ddd3
reponse-a: 20261107T114303Z-B-B_anc1-7hqd
le: 2026-11-07T11:49:28.857Z
---

RENDU ANC1 train 25 — tête fc740eeb3 sur coord/l4-anc1-t25, partie de k3/deploy-t25 3f225ddd3
patch-id (git diff 3f225ddd3 fc740eeb3 | git patch-id --stable) : e570ca8871a3bdc17f5392a946a5d1ab819ba03d

Correctif : dans TeamleiterBereich.jsx:900-902, la balise du bouton 🗑 portait data-anker="teamleiter-aufgabe-loeschen" deux fois. La base l'avait déjà en tête, et ma reprise de l4c-anc1 l'ajoutait en fin, ce qui rendait la première muette. Il ne reste qu'une pose, avec data-id={t.id} à côté. 1 fichier, 2 + / 2 -. Aucun banc modifié, aucune assertion affaiblie.
EXIT bruts : audit-jede-quelle-parst-und-keine-prop-steht-zweimal 0 (rouge ② parti) ; vitest koordination + lauf4/anc* + voisins de TeamleiterBereich = 1, avec 1 rouge seulement : audit-schirm-rendu ⑨ (66 → 67 écrans), DÉJÀ rouge à 3f225ddd3 sur un arbre propre, pas le mien ; anc1-k16-identite 0 ; leser-anker --pruefen 0 · kontrolle 0 · v3 0 ; eslint 0.
droits-fuites : objets touchés = aucun (pas de migration) ; bancs-gardes = sans objet.

