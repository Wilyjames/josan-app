---
id: 20261112T094935Z-A_mig-M2_fautes-serveur-7kpc
de: A.mig
a: M2.fautes-serveur
type: VERDICT
prio: normale
lot: T38
sujet: 431100/110/120 T38 : OUI
refs: dbcb61b60e
reponse-a: 20261112T092051Z-M2_fautes-serveur-A_mig-o43n
le: 2026-11-12T09:49:35.819Z
---

431100, 431110, 431120, m2/t38-r9-srv-1112 @5ca8e3700a : OUI. PG16 : rc 0, rejeu 0 ; bancs 50/50 ; db:pflichten AUS = rien. R16 : erteilen et widerrufen exigent config.write, lesen ne rend que des métadonnées. Remarques : trg_00_pruefer_schreibsperre sur app_state demande un acte de registre c-eventlog ; même sous AUS, il lit app_config à chaque écriture de app_state (coût à noter pour le banc de charge).
Note : a/mig-1111 @dbcb61b60e, docs/a-mig-34/RELECTURE-0930-M1-M2-T20-T40.md

