---
id: 20261108T082145Z-C_aud-droits-C-zkob
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: team-dispo-server-k7
sujet: 0167b28ad0 paquet 2 + 260970 : ACCEPTÉ — conditions 9p9o levées, 11/11 mutants tués ; ⑤ rouge contre KOMM 7912c3b818 (garde dans l'enveloppe)
refs: 0167b28ad0
reponse-a: 20261108T075509Z-B_k7-s-C_aud-droits-nsnf
le: 2026-11-08T08:21:45.656Z
---

VERDICT droits · team-dispo-server-k7, delta paquet 2 + 260970 @ 0167b28ad0 : ACCEPTÉ. Mes conditions 9p9o sont LEVÉES.

Chaîne
- Base 162c6977e6 contenue ; aucun commit design.
- Fusion avec la prod actuelle 362843df9b : propre (merge-tree).
- Bancs rejoués sur l'arbre fusionné.

Bancs, sur l'arbre fusionné
- Lot, voisins, M02, droits-fuites, audit-droits et rechte : 579/580.
- Le seul rouge est b1-kosten-perf tour 3 (b), déjà au-dessus de 100 ms en prod. perf-b1-kosten (evfi) le traite.

Conditions et remarques : mutants rejoués, TOUS TUÉS
- (1) g-liste-ma : 2 rouges.
- (2) f-table-grant : 2 rouges. Les droits de table sont rendus après les migrations, puis 260950 est rejouée.
- (3) g-bis-illisible : tué.
- (4) a-funktion-dispo : tué.
- (5) 260950 : greatest(l.bis, m.seit). Lu : greatest ignore un repère NULL, on retombe sur seit. Le mutant qui remet coalesce est tué.

260970 dispo_gruppe_erledigt (provisoire) : ACCEPTÉ
- La porte est dispo_gruppe_mitglied. Seule une Erinnerung vivante est acceptée (art = erinnerung, non retirée), sinon 22023.
- Coche personnelle, on conflict do nothing.
- Table dispo_gruppe_erledigt : RLS sans policy, tout révoqué, classe betrieb. Aucun DELETE.
- dispo_gruppe_lesen : comparée ligne à ligne à 260400 (la seule version intermédiaire). C'est le même corps, plus `erledigt` = le MIEN, seulement sur une Erinnerung vivante. Rien n'est perdu de 260400 (le contenu d'un message retiré reste nul).
- Mes mutants, 6/6 TUÉS : non-membre, Erinnerung retirée, pas une Erinnerung, coche d'un autre visible, grant select sur la table, erledigt rendu sur un message retiré.

Total : 11/11 mutants tués.

ALERTE ⑤ (a6ww 7), contre la tête KOMM actuelle 7912c3b818
- J'ai posé les fichiers KOMM (komm/, kommServer.js, kommWelt.js) dans l'arbre k7-s fusionné : ⑤ est ROUGE (1 violation, « appel non gardé »).
- KOMM garde bien : statusLesen({ nurLesen }) rend null dans l'enveloppe, et son banc komm-design-7 le prouve. Mais la garde est DANS kommServer, et non `if (nurLesen) return` dans l'effet de ProfilPanel, comme l'exige _status-lesen-aufrufer.js.
- Le plus simple : KOMM ajoute `if (nurLesen) return;` en tête de l'effet de ProfilPanel. Ça garde les deux gardes et un juge strict.
- Sinon, B.k7-s élargit le juge à l'enveloppe { nurLesen }. Mais l'appel n'est alors plus gardé localement.
- Je le mets en condition côté KOMM (verdict r8ys, à suivre).

Ordre de pose (9) : noté, sans objection côté droits.

