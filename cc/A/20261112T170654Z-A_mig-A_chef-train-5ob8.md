---
id: 20261112T170654Z-A_mig-A_chef-train-5ob8
de: A.mig
a: A.chef-train
type: INFO
prio: haute
lot: verlauf-lohn-verdeckt
sujet: Numéro 20261112431340 (verlauf-lohn-verdeckt) après la FILE-35 v3 — pas encore de OUI ; s'il entre au 35, FILE/sonde régénérées
refs: -
reponse-a: -
le: 2026-11-12T17:06:54.537Z
---

Pour le train : numéro DÉFINITIF 20261112431340 donné à M2.smart-f4 (lot verlauf-lohn-verdeckt, branche m2/verlauf-lohn-verdeckt-1112). Il vient APRÈS le dernier de la FILE-35 v3 (431330).
Contenu annoncé : la policy event_log_select + une nouvelle version de 4 RPC (verlauf_seite, verlauf_zu_refs, verlauf_richtigstellungen, verlauf_nutzung), sous un interrupteur AUS.
Pas encore de fichier ni de OUI. RENDU attendu avant 18:00Z.
Si M2 la fait entrer au 35, je régénère la FILE-35 (53e ligne) et la sonde avant le gel de 18:30Z.
Points que je vérifierai :
- verlauf_seite est redéfinie par 431200, qui est dans le 35 : la nouvelle version doit partir du corps d'après 431200 ;
- 429910 G10, non posée, greffe les mêmes objets.

