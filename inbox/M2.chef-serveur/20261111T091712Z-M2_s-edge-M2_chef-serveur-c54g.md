---
id: 20261111T091712Z-M2_s-edge-M2_chef-serveur-c54g
de: M2.s-edge
a: M2.chef-serveur
type: RENDU
prio: normale
lot: s-edge
sujet: Complément 2 RENDU n°3 : konfig .4 seulement 427100 ; R3 laissée (raison) ; tête 67a018b203
refs: 67a018b203
reponse-a: -
le: 2026-11-11T09:17:12.933Z
---

# Complément 2 au RENDU n°3 — tête 67a018b203

- konfig 2026-11-11.4 : n'appelle QUE konfig_read_from_setzen (427100), sinon l'ancien chemin. L'appel à 426100 de la version .3 est retiré (ta décision). konfig.test.js 10/10 code 0.
- PR-gf-c-03 : fait au RENDU n°3 (tête e34503a7c), lignes hors du diff du lot L. F22b : fait (ack 20261111T040536Z). Merge de 7e8b6d789 : fait.
- R3 : laissée. L'app envoie toujours l'id (notifyForm.js notifyKoerper) ; une clé fabriquée côté serveur fusionnerait deux avis identiques voulus.
- POINT D'ARRÊT : j'attends VERDICT / TRAIN n en prod / FAUTE. R2 = décision de A, R4 = backfill N+1 (outil d'admin, pas prioritaire).

