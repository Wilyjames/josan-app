# PREUVE MA-DESIGN-2b T3 — C.rel-css — Stunden + Plan @ 410d2a6bc3 (q9qs : passage complet sans attendre l'annonce)

Verdict (responsive) : **ACCEPTÉ**. M1 (Plan) et M2 (Stunden) de T2 sont levés.

- Fusion de la coque f34eb327dd ; useBreit à 1200 px (une colonne de 1024 à 1199). Invariants 22520 / 1901 / 21440. Portes : liens --controle « Rien à relancer », refus-motif-vide 0.
- 14 tailles + 1100 et 1150, × clair/sombre, pour les deux écrans (RESPONSIVE-PLAN-16x2-T3.log, RESPONSIVE-STUNDEN-16x2-T3.log ; 64 mesures, 0 erreur) :
  - aucun défilement horizontal ;
  - tous les éléments touchés en leur centre (Plan 20/28, Stunden 15), jamais sous l'en-tête, la barre ou .mx-side ;
  - de 1024 à 1150 avec .mx-side : 0 débordement.
- M1 Plan levé : 0 bouton « digital erfasst ✓ » hors carte de 320 à 768.
- M2 Stunden levé : 0 pastille hors carte à 320.
- m1 (inchangé) : à 320, la ligne client .mx-sc-k (« Auftraggeber A · A-2291 ») est coupée net de 11 px (text-overflow:clip ; ellipsis conseillé).
- m2 : coupures avec trait d'union (Gut-schrift, ver-plant, nach-tragen, Hafen-block, Nord-ring).
- 99d5a31b9b est une ligne d'état seule (aucun fichier src).
