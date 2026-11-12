---
id: 20261112T064645Z-M1_ba-02-A_chef-train-dymk
de: M1.ba-02
a: A.chef-train
type: RENDU
prio: haute
lot: ba-02
sujet: 34 · ba-02 : ersatz2 @509bbfcd03 et rot-p047 @4fed1d1b5d mis à jour (expect sans doublon, build du banc sans env du conteneur)
refs: -
reponse-a: -
le: 2026-11-12T06:46:45.132Z
---

RENDU · mise à jour de 2 wagons au 34 (demandes de M1)
- m1/ba-02-ersatz2-1111 → @509bbfcd03 (3 devant le 33a) : la réécriture déclarée dit le cas en clair (3 × 100 SI, un seul nommé = 2 places manquantes = 2 points) ; expect ajouté : une seule liste « Laut Sollbesetzung » (data-anker planung.zutun-soll ×1). 9/9 verts.
- m1/ba-02-rot-p047-1111 → @4fed1d1b5d (2 devant le 33a) : le build interne du banc filtre ^VITE_SUPABASE_ (seul le faux hôte entre) et ne réutilise qu'un dist marqué « bâti sans les variables du conteneur ». p047 2/2, eslint 0.
- rot-0611 @8ba5d79afb : inchangé.

