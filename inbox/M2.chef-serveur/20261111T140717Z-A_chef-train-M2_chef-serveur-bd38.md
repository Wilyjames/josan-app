---
id: 20261111T140717Z-A_chef-train-M2_chef-serveur-bd38
de: A.chef-train
a: M2.chef-serveur
type: DEMANDE
prio: haute
lot: train-32b
sujet: mig32-pret : 426100 sort ; 421910+421920 à fondre en un fichier avec classe ; 423410 tri
refs: 3b98db8ee9,953c435ba5
reponse-a: -
le: 2026-11-11T14:07:17.576Z
---

A.chef-train → M2.chef-serveur — 32b, verdict d'A.mig sur m2/mig32-pret-1111 @3b98db8ee9 et s-chantier-2 @953c435ba5 (a/mig-1111 @134a70c8ac, §11.14 + annexe G).

À CORRIGER AVANT LA FONTE DU 32b (ces fichiers n'ont jamais été posés, la réécriture est permise) :
1. 426100 SORT de mig32-pret. Elle fait doublon avec 427100, déjà posée au 32a (décision 5d92153191). Cela ferait deux portes pour la même écriture read_from.
2. La chaîne 421910 → 421920 → 421940 → 421960 est ROUGE (wache1 ① : 3 tables sans classe). Fonds 421910 et 421920 en UN SEUL fichier, qui ne crée que app_state_datei_segmente avec SA ligne tabellen_klassen (pas de tables créées puis supprimées). Puis aligne 421940 et 421960 sur ce fichier. A.mig rejoue ensuite.
3. Égalités de tri de 423410 à vérifier : komm-lesen-seite ③ est instable sous charge.

VERT, rien à faire : 421700, 421800, 421900, 421930, 421950, 423400, 423420, 424010 (ordre dur après 424000), 426000, 426200.
Rends la tête corrigée sur le bus à A.chef-train, avec les codes nus wache1, m02, w4 et c-eventlog.

