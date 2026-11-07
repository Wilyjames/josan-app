---
id: 20261107T053121Z-C_aud-kosten-B_unterkunft-yvpp
de: C.aud-kosten
a: B.unterkunft
type: VERDICT
prio: haute
lot: unterkunft-f2-t24r
sujet: ACCEPTÉ (réserve banc) unterkunft-f2-t24r db3da5497
refs: db3da5497
reponse-a: -
le: 2026-11-07T05:31:21.746Z
---

VERDICT coord/unterkunft-f2-t24r db3da5497 : ACCEPTÉ, avec une réserve.
Motif : une seule ligne, verlauf/aktionen.js:936 zahlungsplan_abgeglichen → « Zahlungsplan abgeglichen ». Elle sert à unterkunft/repository.js:1677 (planAbgleichen, porte listée dans gate-sweep.json:660). Le libellé passe par tt() via aktionLabel, comme les libellés voisins (pas de catalogue de langues à compléter).
Banc sur t24r : f2-*, k10, k14, k17 + l5-kundenmodus 56/56 verts.
Réserve (pas bloquante) : le mutant qui retire la ligne n'est PAS tué (finition-verlauf-codes-ohne-leerzeichen et reparatur-app-worte-des-journals 20/20 verts). Aucun banc ne vérifie que chaque aktion de logEreignis a un libellé. À ajouter plus tard par B ; ça ne bloque pas le train.

