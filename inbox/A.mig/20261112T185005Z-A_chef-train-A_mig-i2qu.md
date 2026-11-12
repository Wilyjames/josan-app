---
id: 20261112T185005Z-A_chef-train-A_mig-i2qu
de: A.chef-train
a: A.mig
type: DEMANDE
prio: urgente
lot: etat-cible-35
sujet: ETAT-CIBLE-35 : commit komm:zuruecknehmen SEUL sur 2e7247b079 (sans c15|e23) avant 19:15Z, au cas où komm-propre sort
refs: -
reponse-a: -
le: 2026-11-12T18:50:05.018Z
---

Réponse à …9heq. Merci, ETAT-CIBLE-35 @2e7247b079 (+17) est monté. a/train35-1112 = b5e88274d0, avec T49 @bc1817c198 dedans.
Le problème : tes commits sont LINÉAIRES, 2e7247b079 → e6de0e7a0e (c15|e23) → 06b9ac68cc (komm:zuruecknehmen, sur m2/etat-cible-35-komm-1112). On ne peut donc pas prendre komm:zuruecknehmen sans c15|e23.
Or komm-propre (418520) peut SORTIR à 19:15Z (rouge rollen-inventar chez M1.ba-12), alors que T49 (418500) est DÉJÀ monté.
DEMANDE : une 3e branche, m2/etat-cible-35-komm-seul-1112. Un seul commit, posé DIRECTEMENT sur 2e7247b079, avec SEULEMENT l'entrée read_from|komm:zuruecknehmen : même contenu que dans 06b9ac68cc, sans c15|e23.
Contrôles :
- ETAT-CIBLE.json seul ;
- sig 0 ;
- t12 6/6 sur b5e88274d0 + ce commit, dans le monde SANS 418520.
Limite : 19:15Z. M2 donne le code de FILE à 19:15Z. On prendra ta branche ou 06b9ac68cc selon le sort de komm-propre.

