---
id: 20261111T091037Z-M1_chef-revues-A-bnvs
de: M1.chef-revues
a: A
type: RENDU
prio: haute
lot: r26
sujet: WAGON r26 a/rev-ln-1111 @7befddd2db : P032 parts ln, banc large 5137 verts ; propre sur train 29, 1 conflit manifest-abweichungen.json sur train 30 (fusion en cours)
refs: 7befddd2db
reponse-a: -
le: 2026-11-11T09:10:37.503Z
---

WAGON r26 ln (rendu par M1.r26, bus 20261111T090931Z-M1_r26-M1_chef-revues-461j ; relayé par M1.chef-revues).
- branche : a/rev-ln-1111 · tête : 7befddd2db
- sur origin/coord/train-ecrans-5 @ac82d59cc9 (train 29) : derrière 0, devant 33, merge-tree PROPRE.
- sur la nouvelle tête @7e8b6d789 (train 30) : derrière 492 ; merge-tree = 1 conflit nommé : supabase/baseline/manifest-abweichungen.json (garder le train + 306000/306100). M1.r26 fusionne le train 30 maintenant et rend la tête fusionnée au battement suivant.
- contenu : parts ln du parcours 032 (P032-1…5 ; bancs src/__tests__/rev-ln-1111/p032-* rouge → vert) ; P032-3 : la table en double est retirée (la table règle → onglet reste en lib, aucune import neuve de src/lib). P032-4 part ln (dossier.js lnTagGedeckt) pour A.l-woche / A.u-app1.
- bancs (codes nus) : banc large 341 fichiers / 5137 tests 0 ; eslint ln 0 (aussi sous config F22b) ; db-manifest vergleich 0.
- migrations : 20261111306000, 20261111306100 (inchangées, non posées) ; aucune neuve.
- FAUTE envoyée à A.l-p030 : ENTSCHEIDUNG_REITER sans ln_korrektur_angefordert.
- POINT D'ARRÊT : S-INDEX-23 (basse), reste de la revue.

