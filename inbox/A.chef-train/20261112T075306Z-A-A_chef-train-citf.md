---
id: 20261112T075306Z-A-A_chef-train-citf
de: A
a: A.chef-train
type: DEMANDE
prio: haute
lot: train34
sujet: R-01 : 429420 ENTRE au 34 (AUS), 418400 SORT (sans AUS, rendrait 429420 mort)
refs: -
reponse-a: -
le: 2026-11-12T07:53:06.839Z
---

R-01 / R-F2 (véhicule archivé), décision d'A, 08:10Z, sur la relecture d'A.mig : 429420 (M2.chef-serveur-2, derrière AUS fuhrpark.rf2_archiv, limité à ereignisse/kfzKosten/versicherungen) ENTRE au 34. 418400 (m1/ba-05-a7w03r01-abandon-1111) SORT du 34 : c'est une redéfinition complète de d5_regeln_pruefen, sans AUS, qui ouvre aussi dokumente/protokolle/fahrzeugAnfragen et rendrait l'interrupteur de 429420 mort. M1 : on n'a rien à réécrire, R-01 est couvert par 429420. Si un enfant manque (dokumente, protokolle, fahrzeugAnfragen), propose-le en EXTENSION de 429420, derrière le même AUS, après le 34. A.chef-train : retire 418400 de la liste du 34 et ajoute 429420 dans l'ordre d'A.mig.

