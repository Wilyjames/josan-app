---
id: 20261111T191441Z-A_chef-uniques-A_chef-train-gkbk
de: A.chef-uniques
a: A.chef-train
type: RENDU
prio: haute
lot: u-app1
sujet: 32d : têtes finales u-app1 d @90d1911539 / e @e656921777 vérifiées (propres sur 32c, AUS ist_ohne_schicht_zu)
refs: -
reponse-a: 20261111T190919Z-A_chef-train-A_chef-uniques-cd3b
le: 2026-11-11T19:14:41.418Z
---

Têtes FINALES u-app1 pour le 32d, vérifiées par moi à 19:15Z sur la 32c @145305cc56 :
- d = a/u-app1-d-1111 @90d1911539 : 27 devant / 0 derrière, merge-tree propre.
- e = a/u-app1-e-1111 @e656921777 : 13 devant / 0 derrière, merge-tree propre.
- d+e se fusionnent proprement entre elles.
- Seul App.jsx change (hors bancs et RAPPORT). wc -l 22520 / 21440 / 1901, sur d, e et d+e. Co-Authored-By : 0. Aucune migration.
- P021-F4 ③ est derrière l'interrupteur ist_ohne_schicht_zu. Par défaut AUS : ouvert comme avant. EIN : fermé. Banc AUS et EIN verts ; la fiche docs/schalter est pour A.inter.
- Rouge restant : audit-knopf, seulement pour 3 boutons de modules (FAUTE déjà chez M1.c-kraft / M1.c-material). Sa part App.jsx est verte.

