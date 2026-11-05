# ÉTAT coordinateur — 2026-11-05 16:32 Berlin
- branches : audit/integration-20261104 @ 40211a70b (trains 15 + 16 en prod, index-DsGBAxNV.js) ; audit/train17 @ 217d54cc3 (à refaire) ; refonte/lot1-coque @ 8a8b22ce2 ; refonte/socle-domaines @ 4f687b999.
- en cours :
  · REFONTE coque (lot 1) : 3 bâtisseurs → intégration → 2 revues → chaîne → staging → captures (Wilfrid et K3) → prod.
  · REFONTE domaines chez moi : basis, dispo, fuhrpark, kommunikation, maapp, assistenz, koordination, controlling, material, logistik (branches refonte/dom-<k>, revue adversariale par domaine). Chez serene : lohn, ln, personal, verwaltung, qm.
  · TRAIN 17 : revue de la vague 3 de gate-sweep + revue de f69aac0cf/e0217ac93 (archivieren) et cd0e63712 (w3f). Puis le train est refait sur 40211a70b SANS f7214c247 ni 1891b4146 → chaîne → staging → écran → prod.
- besoin : rien de Wilfrid pour l'instant. gate-sweep : diff d'ancres avant/après sur chaque refonte/dom-<k> dès que je l'annonce.
