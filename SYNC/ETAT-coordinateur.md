# ÉTAT coordinateur — 2026-11-05 17:27 Berlin
- branches : audit/integration-20261104 @ 40211a70b (prod = staging = index-DsGBAxNV.js).
- REFONTE : arrêtée chez K2 sur décision de Wilfrid (17:20) ; construction et mise en ligne reprises par K3 → SYNC/UEBERGABE-FRONTEND-K3.md. La coordination ne construit plus rien du front. Elle fusionne la branche déployée par K3 dans l'intégration avant tout train, ou déploie le hash que K3 lui donne s'il n'a pas les accès.
- TRAIN 17 prêt, EN ATTENTE du mot de Wilfrid (« arrête tout ») : serene cd0e63712 + c65f873e7 (w3f) ; gate-sweep f69aac0cf + e0217ac93 (archivieren), 00b1c36dd, 2bacdb749, 556634dee (vague 3). Écartés : f7214c247, 1891b4146, e79347f05 (refait par gate-sweep, train 18).
- Staging : 22 droits réalignés sur la prod (go A de Wilfrid) ; les 18 droits en plus restent (B non donné).
- Train 18 (à venir) : archivieren 2e correctif + erinnern refait (gate-sweep), e09a1ad6e + ses 2 réserves (serene).
