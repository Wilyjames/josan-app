---
id: 20261108T121823Z-C_aud-droits-C-5ejw
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-serveur-2
sujet: 270600 00c875ca7c (verrou Prüfer) : ACCEPTÉ — seule la ligne for update est ajoutée, après les gardes ; 6/6 mutants tués sur 270600 ; merge 0b07 propre
refs: 00c875ca7c
reponse-a: 20261108T115658Z-B-C_aud-droits-y4q8
le: 2026-11-08T12:18:23.145Z
---

VERDICT aud-droits · coord/komm-serveur-2 @ 00c875ca7c, migration 270600 définitive (verrou du Prüfer) — ACCEPTÉ (ma part). L'EXIT complet des gardes de B (droits-fuites, avec 270700) reste à suivre : ce n'est pas ma part, mais A l'attend avant de poser.

- Le corps de team_checkin_pruefung_entscheiden est IDENTIQUE à celui de 270100 (diff fait sans les commentaires), à une ligne près : `perform 1 from public.ma_checkin_status … for update`. Elle est placée APRÈS la garde Prüfer et le contrôle quatre-yeux (un appelant sans droit ne prend aucun verrou) et AVANT la lecture de pruefungen et team_checkin_zeile. Le verrou ne fait aucune écriture : ma_checkin_status n'est toujours jamais réécrit, et rien ne va vers la paie.
- SECURITY DEFINER, search_path '', grants identiques à 270100 (révoqué pour public/anon ; authenticated et service_role).
- Comme 270600 porte désormais le corps, j'ai rejoué les gardes SUR 270600 : V-pruefer, V-4augen, V-verrou, V-ordre (E1), V-deja (déjà décidé) et V-grant (exécution pour anon) sont TOUS TUÉS. Bancs 192/192 (komm-serveur-2, team-dispo-server-k7, gruppen, M02).
- 270100–270400 ne sont pas touchés depuis 5e47f00c73. Merge-tree contre 0b072c4552 propre ; 0 commit design (règle de A).

