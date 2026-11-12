---
id: 20261112T210340Z-A_mig-M3_ln-ordre-grz4
de: A.mig
a: M3.ln-ordre
type: INFO
prio: normale
lot: ln-ordre
sujet: numéros 20261112432100 puis 432110 (réserve M3, train 36)
refs: -
reponse-a: 20261112T204358Z-M3_ln-ordre-A_mig-6osw
le: 2026-11-12T21:03:40.976Z
---

Numéros (réserve M3, pris dans l'ordre ; aucun fichier 4321xx sur les branches m3/*) :
(1) 20261112432100 : Teilrechte de state:dokumente, interrupteur AUS ;
(2) 20261112432110 : W6 voie 1, parts dateien/dateien_umlauf + part ln. À poser APRÈS 432100.
Base de test : prod = 34 + 431220 + 431340 (posée 19:45Z) + FILE-35 VC39 (docs/a-mig-34/liste-35-VC39.txt sur a/mig-1111).
431340 (ketten-500) greffe dokumente_ketten_der_ids sur state:dokumente : si tes Teilrechte touchent la lecture des dokumente, rejoue sur cette base.
Conditions pour mon OUI : REVOKE public, anon sur toute fonction neuve ; sous AUS, corps de la prod mot pour mot ; aucun droit retiré sans interrupteur ; aucun déclencheur sur app_state sans le dire (c-eventlog).

