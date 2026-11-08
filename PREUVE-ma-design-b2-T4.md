# PREUVE ma-design-b2 T4 — C.rel-css — contre-relecture courte de la nav @ 5920e5e31d (delta depuis cf24edc4bc, ACCEPTÉ en T2)

Verdict : **ACCEPTÉ**.

- Delta : revert de la fusion ma-design-2 (Plan et Stunden retournent à MaPlan et MaStunden, avec leurs bascules MQ2 retirées) ; en-tête de la coque `MaHeuteTor.Kopf`, avec repli ma.kopf=alt ; dans ma-app.js, la collision `.sm` est neutralisée et le voile coupé ≥ 1021 px. App.jsx 22520.
- 14 tailles × clair/sombre × 4 onglets (RESPONSIVE-14x2-T4-nav.log) :
  - aucun recouvrement J/barre, FAB/barre ni J/FAB, et 0 échec de tap sur les onglets ;
  - barre de 82 à 83 px au téléphone ; .mx-side à partir de 1024 (32 mesures sur 32).
  - Les « J couvert » sont le même faux positif qu'en T2 (le point touché est le SVG à l'intérieur de .jd-knopf).
- Portes : liens --controle « Rien à relancer », refus-motif-vide 0. maTabbar vert.
