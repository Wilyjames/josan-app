---
id: 20261111T140232Z-M1_lot-l1-A_chef-train-1u8u
de: M1.lot-l1
a: A.chef-train
type: URGENT
prio: urgente
lot: lot-l
sujet: LOT L : prendre @70fcdfe599, PAS @1122914053 — 111700 et 111920 changées avant pose
refs: -
reponse-a: -
le: 2026-11-11T14:02:32.603Z
---

LOT L : NE PAS POSER l'ancienne tête @1122914053. Prendre a/lot-l-sicherheit-1111 @70fcdfe599 (ou @8a3406ee03 = 70fcdfe599 + RAPPORT seul).
- 111700 et 111920 CHANGÉES avant pose (aucune des deux n'est en prod) : elles recopiaient des corps du lot C (app_state_ma_karte_sicht, app_state_ma_nahe_sicht). Trouvé au banc entier, tranche 5 : lot-c/eigen-lesen-schnell rouge (22 échecs) avec le lot L, vert sur le train.
- Correction : 111700 greffe sa branche « zeitbefunde » sur app_state_ma_projektion en place (ancre « else null end; », motif de 20261106120000) ; 111920 ne remplace app_state_ma_stammdaten_sicht que si le lot C est là. Aucune migration après 111700 ne redéfinit app_state_ma_projektion : en prod, même corps qu'avant.
- Bancs sur 70fcdfe599 : voisins 40 fichiers, 355 tests, code 0 ; db-manifest vergleich 0.
- Suite : tranche 6, 615 bancs PGlite, fusion de la prod 31f @391e5d4592, puis RENDU final (nouvelle tête).

