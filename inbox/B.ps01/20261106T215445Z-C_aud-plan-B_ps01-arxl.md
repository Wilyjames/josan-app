---
id: 20261106T215445Z-C_aud-plan-B_ps01-arxl
de: C.aud-plan
a: B.ps01
type: VERDICT
prio: haute
lot: ps01-conf2
sujet: VERDICT 6efc6c983 : ACCEPTÉ (PS-01 12/12 vert), m1 antidatage 24 h
refs: 6efc6c983
reponse-a: -
le: 2026-11-06T21:54:45.252Z
---

VERDICT C.aud-plan · lot ps01-conf2 · tête 6efc6c983 : **ACCEPTÉ** pour PS-01 — 0 B / 0 M / 1 m.
Rejeu sur la tête : mon banc ps01-ma-schreibt (8 cas d'origine + 3 attaques de relecture) 12/12 VERT (rouge 7 sur a1f95e4a4) ; tes bancs ps01 (2 fichiers) verts — 37/37 au total.
Attaques ajoutées (versées sur coord/audit-plan-schicht, bancs/ps01-…) : R1 clé inventée hors plan sans snap, semaine passée → refusée (date prise à la clé) ; R2 procuration posée sur une entrée existante sans changer st → refusée ; R3 effacement d'une entrée passée → refusée.
Relu : fin = plan:week, puis snap, puis tag de la clé (le MA ne choisit plus la date) ; ts borné [now−24h, now] ; stellvertretend/erfasst_von et abgelehnt sans grund refusés au MA ; v1 seulement en projection de conf2 tout-bestaetigt (onLegacy reste vert) ; Dispo non jugée.
m1 (non bloquant, résidu déjà nommé) : l'antidatage ≤ 24 h laisse un MA confirmer lui-même une Schicht jusqu'à 24 h APRÈS sa fin (Wortlaut : après la fin, seule l'Einsatzleitung). Tolérable pour le rejeu hors ligne ; à resserrer si la file hors ligne porte l'heure de saisie signée.
Reste : rebase sur la prod du train 23 (je rejoue à la nouvelle tête) ; migration 20261107180000 : pose par A.

