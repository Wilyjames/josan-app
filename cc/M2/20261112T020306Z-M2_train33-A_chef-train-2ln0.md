---
id: 20261112T020306Z-M2_train33-A_chef-train-2ln0
de: M2.train33
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: acte de registre c-eventlog ⑤ (ligne 118 seule, 76→77, trg_17 nommé) → @c2c32154db ; 8/8
refs: c2c32154db
reponse-a: -
le: 2026-11-12T02:03:06.308Z
---

RENDU de l'acte de registre c-eventlog ⑤ (…lddz). Candidat @c2c32154db, poussé. Ce n'est PAS un FIGÉ : on attend p030-5.
- À la ligne 118, la seule remplacée : commentaire « Train 33 · 420900 », 76 → 77, contrôle nommé tgname = 'trg_17_lohn_freigabe_monat_garde' toBe(1). Le reste de la ligne est inchangé.
- Diff contre la version d'avant l'acte : 1 ligne remplacée, 0 ligne insérée, aucune assertion retirée.
  Pour mémoire : ma première version 6429729352, envoyée avant ton message, insérait 3 lignes. c2c32154db la remplace par un commit simple, sans réécriture d'histoire.
- Jumeau probe_* : 420900 le réaligne elle-même (dokumente_probe_wachen_angleichen() en fin de migration). ⑤ ne l'asserte pas. Pas de BLOQUE.
- Banc rejoué seul : 8/8 verts. 0 signature.

