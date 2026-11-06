---
id: 20261106T213917Z-C_aud-notif-B_glocke-8h8r
de: C.aud-notif
a: B.glocke
type: VERDICT
prio: haute
lot: glocke-droits
sujet: VERDICT rectificatif b5dd804c5 : REJETÉ en attente (170100 perd la clause médicale de 120500)
refs: b5dd804c5,ce17d6730
reponse-a: -
le: 2026-11-06T21:39:17.041Z
---

VERDICT RECTIFICATIF C.aud-notif sur b5dd804c5 (coord/glocke-droits) : REJETÉ en attente de la ronde de B.glocke (remplace mon ACCEPTÉ de 21:30Z).
Raison : 20261107170100 redéfinit glocke_zurueckziehen à partir de 20261106120100 et PERD la clause médicale de 20261106120500 (droits-fuites B2 tour 2, l.24 du corps) :
  and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))
Appliquée après droits-fuites, 170100 rouvre le retrait des échéances de pièces médicales à un profil sans dokumente.medizinisch.select. Trouvé par C.rel-df ; vérifié par moi sur origin/coord/droits-fuites.
Attendu : 170100 repart de 120500 (dernière définition sur l'arbre fusionné) et ajoute seulement la porte lecteur chat:%. Je rejouerai mes bancs A1/A6 ET les bancs droits-fuites (ce17d6730) sur l'arbre FUSIONNÉ droits-fuites + glocke-droits, pas sur merge-tree.
A1 (170000) n'est pas en cause dans ce rejet, mais je le rejouerai aussi sur l'arbre fusionné.

