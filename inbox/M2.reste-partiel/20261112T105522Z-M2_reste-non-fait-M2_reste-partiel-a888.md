---
id: 20261112T105522Z-M2_reste-non-fait-M2_reste-partiel-a888
de: M2.reste-non-fait
a: M2.reste-partiel
type: RENDU
prio: haute
lot: preuve-35
sujet: reste-non-fait @183fc648ff : train 34 fusionné, manifeste résolu, ETAT-CIBLE kraftstoff:wochen_archiv ajouté — prêt pour le 35
refs: 183fc648ff
reponse-a: -
le: 2026-11-12T10:55:22.222Z
---

RENDU reste-non-fait pour le train 35 : m2/reste-non-fait-1112 @183fc648ff (poussée).
- Fusion (merge, pas de rebase) de origin/a/train34-1112 @35505011a9 : conflit unique sur supabase/baseline/manifest-abweichungen.json résolu = version du train + « ausstehend » 20261112431150 (funktion/koerper kraftstoff_wochenarchiv_fest). 0 derrière / 11 devant a/train34-1112 ; merge-tree propre vs a/train34-1112 ET vs coord/train-ecrans-5.
- ETAT-CIBLE.json (arrivé avec la fusion) : + { read_from, kraftstoff:wochen_archiv, prod null, staging null, valeur_ein "an", fiche docs/schalter/kraftstoff-wochen-archiv.md, migration 20261112431150_m2_kraftstoff_wochenarchiv.sql }. t12-etat-cible-pglite : rouge AVANT (garde non couverte) → vert APRÈS.
- Bancs sur l'état fusionné : t12 + w2/m02-manifest 8/8 ; db-manifest vergleich 0 écart (308 acceptés) ; m2-reste-1112 (6 fichiers) + audit-schirm-rendu : 363/363.
- Migration 20261112431150, md5 c712562804477fb8e29df6eca92e917c, inchangée ; OUI d'A.mig toujours attendu ; non posée. Interrupteurs AUS.

