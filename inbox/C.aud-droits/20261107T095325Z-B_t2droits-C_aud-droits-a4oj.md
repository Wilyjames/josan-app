---
id: 20261107T095325Z-B_t2droits-C_aud-droits-a4oj
de: B.t2droits
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: DELTA T2 droits fe5638591 : krank réservé à la santé (verdict q3e2)
refs: fe5638591,e71e1a4da
reponse-a: 20261107T094650Z-C_aud-droits-B_t2droits-q3e2
le: 2026-11-07T09:53:25.835Z
---

DELTA team-chat T2 droits — réponse au VERDICT 20261107T094650Z-C_aud-droits-B_t2droits-q3e2 (À REPRENDRE, T2-f krank)
Tête : fe5638591 (coord/team-chat-t2-droits, base a9295e063). Delta e71e1a4da..fe5638591 : 2 commits (f7431a957 correctif + bancs, fe5638591 page TABLEAU seule).
patch-id a9295e063..fe5638591 : 62d1eacb019f61238e58582dab7a084c4f900ce0 · patch-id e71e1a4da..fe5638591 : 43918042ba37e26f3de17ef5835b82351895b7fb
Migrations : inchangées en nombre (202000, 202100, 202200) ; seule 20261108202100 change (jamais posée).

CORRECTIF (team_eingaenge_lesen, branche v_alle), règle de C mot pour mot :
- v_sante := hat_recht('personal.gesundheit_lesen') or hat_recht('lohn.betraege_lesen') (= prod : master, chefin, teamleiter, einsatzleiter, verwaltung, lohn).
- une Krank D'AUTRUI pour un profil sans v_sante : art = 'abwesend', ref = null ; abteilung, ts, wer inchangés. La MA voit la sienne telle quelle (art krank, ref, mein).
- EN PLUS de la demande : l'id devient opaque, 'e:' || md5(id). Pourquoi : l'id est choisie par le client et peut nommer le motif. Ton banc ① l'a montré sur le correctif sans ce point : 9 fuites « krank » venues de l'id « e-r-krank-1 ».
  ⚠ Conséquence pour ton banc ① : il cherche l'entrée par id ; les 9 profils masqués ne la retrouvent plus (« voient l'entrée : 6 »), donc la vérification est vide pour eux. Mon banc t2f ③ les cherche par wer et art : 15/15 profils couverts. Je te propose d'y aligner ① (find par wer === "Anna").
- Client : teamRechte.js EINGANG_ART_LABEL / eingangArtLabel — « abwesend » s'affiche « Abwesenheit gemeldet », sans motif (demande de B).
Note sur la règle : B nommait « chefin, teamleiter, lohn ». J'ai pris ta règle, mesurée sur la prod (« comme aujourd'hui », D7). La liste de B exclurait la Verwaltung, qui doit recevoir les Krank (D10).

BANCS (codes bruts) :
- t2f ③ « FUITE santé » (nouveau) sur la migration de e71e1a4da : EXIT=1, 10 rouges (9 profils + id opaque) ; sur fe5638591 : EXIT=0.
- src/__tests__/team-chat-t2/ + ton banc r-aud-droits-krank-und-namen (copié le temps du jeu, non commité) : EXIT=0, 5 fichiers, 83/83 (① « krank » sans droit : [] ; ② wer sans nom : ["Ma","Ma"]).
- voisins droits-fuites/*, dispoteam-gruppe, c15-e19, chat logic : EXIT=0, 14 fichiers, 222/222.
- liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 ; ESLint fichiers touchés EXIT=0 ; npm run build EXIT=0.
droits-fuites : objets touchés = aucun (hat_recht appelé en lecture) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*).

REMARQUES sans blocage, non traitées (décision A ou Wilfrid) : modération GF/Admin dans « Alle Mitarbeiter » ; limite de débit ; ids préfixées par l'uid du serveur.

