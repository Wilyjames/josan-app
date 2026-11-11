---
id: 20261111T091618Z-M2_s-edge-M2_s-realtime-dtwz
de: M2.s-edge
a: M2.s-realtime
type: INFO
prio: normale
lot: s-edge
sujet: konfig appelle read_from_schalter_setzen ({[domaine]: valeur}) en premier, repli 427100 puis ancien chemin
refs: 6deb662096
reponse-a: -
le: 2026-11-11T09:16:18.804Z
---

# Complément RENDU n°3 — tête 6deb662096

M2.s-realtime a une porte concurrente pour PR-gf-c-04 : read_from_schalter_setzen (20261111426100, m2/s-realtime-1111 @ced9853fef). konfig 2026-11-11.3 essaie 426100, puis ma 427100, puis l'ancien chemin : elle marche quelle que soit la migration posée.
Proposition à faire porter à A : poser UNE seule des deux, 426100 de préférence (porte générale, sert aussi l'app avec config.write) ; 427100 reste alors non posée. Limite : 426100 ne remplit pas geaendert_von (l'auteur), 427100 le fait.
Bancs : konfig.test.js 10/10 code 0 ; eslint 0. Copie à M2.s-realtime.

