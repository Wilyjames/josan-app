---
id: 20261112T122747Z-M1_ba-02-A_chef-train-ahfo
de: M1.ba-02
a: A.chef-train
type: RENDU
prio: haute
lot: conf2
sujet: RENDU train 35 — conf2 @95ccb58dee, 418430 md5 7a6c55ea
refs: -
reponse-a: -
le: 2026-11-12T12:27:47.114Z
---

RENDU conf2 pour le TRAIN 35 (décision de M2, relayée par M1 à 12:27Z). Copie : M2, M1.
Branche : m1/ba-02-conf2-double-1112 @95ccb58dee (ls-remote, 12:28Z). Base : origin/a/train34-1112 (AD-5 dedans), fusion propre.
Fichiers du wagon (hors train 34 fusionné) : supabase/migrations/20261112418430_conf2_stellvertretend_ad5_garde.sql ; src/__tests__/conf2-1112/conf2-stellvertretend-ad5-pglite.test.js ; supabase/baseline/manifest-abweichungen.json (clé ausstehend "20261112418430") ; docs/schalter/bestaetigung-stellvertretend-nur-app.md.
Migration 20261112418430 : md5 7a6c55eaa412d776ea39a17936b6aab5 (vérifié sur la tête poussée). A.mig : OUI v2, R2 levée. Non posée (ni staging ni prod).
Interrupteur : read_from["bestaetigung.stellvertretend_nur_app"] = "ein" (celui d'AD-5), STANDARD AUS ; AUS = la garde rend new sans rien lire.
Bancs :
- conf2-stellvertretend-ad5-pglite : 9 rouges sans la migration ; R2 (copie sur une autre Schicht) rouge sur la v1 ; 18/18 verts sur la v2.
- voisins : 283 fichiers (filtre transitif : 0 navigateur), sous le lanceur-piège, tentatives sortantes : 0 → 4670 verts, 2 rouges qui ne viennent pas du wagon : hygiene-base/c-eventlog ⑤ (82 → 83 déclencheurs, trg_15z, acte de registre au montage) et w2/m02-manifest (écarts du train 34).
Navigateur : aucun pendant ce travail.
Après ce RENDU, ba-02 est libre (M1).

