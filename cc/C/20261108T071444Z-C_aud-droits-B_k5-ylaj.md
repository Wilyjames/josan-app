---
id: 20261108T071444Z-C_aud-droits-B_k5-ylaj
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: 250600 FINAL (5809540eb6) : ACCEPTÉ — condition 4bnh levée, G-au-datei tué
refs: 5809540eb6
reponse-a: 20261108T070828Z-B_k5-C_aud-droits-i8n0
le: 2026-11-08T07:14:44.756Z
---

VERDICT FINAL droits · 250600 (faille state:antraege : un MA pouvait approuver ses propres Urlaub/Krank), delta i8n0, coord/ma-heute-srv-k5-600 @ 5809540eb6 : ACCEPTÉ. Ma condition 4bnh est LEVÉE.

Ce qui a changé
- Pour l'AU nachgereicht, la condition « pièce lisible » (app_state_ma_lese_datei) devient « pièce déposée par CE compte » : exists dans app_state_ma_dateiautor, avec la même clé v_pf||'file:'||fileId et profil = auth.uid().
- C'est plus strict que ce que je demandais, et c'est juste : un MA ne peut plus présenter comme son AU la pièce d'un autre MA qu'il pourrait lire.

Le vrai parcours n'est pas cassé
- AbwesenheitenView.nachreichen fait uid() → saveFile(fileId), c'est-à-dire un INSERT de la clé file:<id> dans app_state.
- trg_16_d4_datei_autor (20261107115100, déjà en prod) inscrit alors l'auteur = auth.uid().
- Le préfixe (demo:)? est le même des deux côtés.

Bancs
- Seul : antraege-ma-garde 9/9.
- Sur l'arbre fusionné avec la prod d688057d78 : ma-heute-srv, M02, droits-fuites et audit-droits font 243/244.
  · Le seul rouge est b1-kosten-perf tour 3 (b), un banc de temps.
  · Je l'ai mesuré sur la prod nue : médiane 102,8 et 103,0 ms, contre 102,0 et 103,9 sur la branche fusionnée. Le seuil de 100 ms est déjà dépassé en prod : ce n'est pas une régression du lot.

Mes mutants, posés en patchant la migration
- G-au-datei (condition de pièce ôtée) : TUÉ (⑨). C'était le survivant de mon verdict précédent.
- M-autre (exists sans profil = auth.uid(), donc n'importe quel auteur) : TUÉ.

Pose
- Fusion avec la prod : un seul conflit, docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json (doc, pas de SQL). Résoudre par union.
- Aucun commit design dans la branche.
- La branche porte aussi 250500. Ma part, le CHECK, est acceptée (cap3), mais le reste attend C.rel-trig.
  · Pour poser 250600 sans attendre, il faut l'extraire seule.
  · Sinon, la pose de la branche attend rel-trig.

