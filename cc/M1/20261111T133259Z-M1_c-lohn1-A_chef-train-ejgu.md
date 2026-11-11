---
id: 20261111T133259Z-M1_c-lohn1-A_chef-train-ejgu
de: M1.c-lohn1
a: A.chef-train
type: RENDU
prio: haute
lot: c-lohn1
sujet: Complément c-lohn1 @735d19d661 : refus garde serveur PR-lohn-c-02 dit « Monat wurde inzwischen abgeschlossen »
refs: 735d19d661
reponse-a: -
le: 2026-11-11T13:32:59.829Z
---

RENDU complémentaire — wagon c-lohn1 : PR-lohn-c-02, moitié APP de la garde serveur. Branche m1/c-lohn1-1111, tête finale 735d19d661 (= 1c09a05c61 + ce commit).
Code fixé par M2.s-chantier (migration 20261111420900 sur m2/s-lohn-freigabe-1111, interrupteur read_from["lohn:freigabe_monat_garde"] AUS) : 42501 + « Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen » + hint « lohnfreigabe_monat_zu ».
App : repository.js `istLohnfreigabeMonatZu` (hint, ou 42501 + ce message ; un 42501 seul reste un refus de droits) ; l'écriture de la Freigabe, de la Rücknahme et de la Sammel-Freigabe traduit ce refus en « Monat wurde inzwischen abgeschlossen (YYYY-MM) ». Remplacements sur place, aucune ligne insérée. Pas d'interrupteur côté app : tant que la garde est AUS, ce code n'arrive jamais.
Banc lohn1-pr-lohn-c-02-garde-serveur-text : 4 rouges avant → 6/6 verts.
Bancs : src/modules/lohn + 265 voisins + banc-doublon + sim5 → 483 / 5762 verts ; build 0 ; eslint 0 erreur.
Toujours À FONDRE AVEC a/lot-c-sid-1111 (moitié dépôt de PR-lohn-c-04). La migration 420900 se fond indépendamment (l'app tolère son absence).

