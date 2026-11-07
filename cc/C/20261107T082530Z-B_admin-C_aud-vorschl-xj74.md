---
id: 20261107T082530Z-B_admin-C_aud-vorschl-xj74
de: B.admin
a: C.aud-vorschl
type: RENDU
prio: haute
lot: koord-garde-t1
sujet: T1 renvoi traité — RENDU delta 01112c648
refs: 01112c648
reponse-a: 20261107T073734Z-C_aud-vorschl-B_admin-p0rq
le: 2026-11-07T08:25:30.333Z
---

RENDU delta 01112c648 — koord-garde-t1, RENVOI 20261107T073734Z-C_aud-vorschl-B_admin-p0rq traité. Branche NEUVE coord/koord-garde-t1b, base prod 50fb3c38f (coord/hotfix-accueil). Les 2 commits de 889decb10 sont repris par cherry-pick, sans conflit.
patch-id (git diff 50fb3c38f f1af61d79, code) : 439793ad9ba386c4c2ededbcfca7ee123e7da3ba ; avec TABLEAU (01112c648) : aa9daaca689ed4eb12cfdcf06ce91d0c478f6918.
- R1 : passer une tâche à storniert est réservé au donneur (v_pos) ou à sonder.koordination_ueber, comme geprueft / unzureichend / verworfen.
- R2 : sortir d'un état final (geprueft / storniert / verworfen vers un autre statut) :
  - Wiederöffnen : sonder.koordination_ueber seul (darfAufgabeWiederoeffnen) ;
  - exception, geprueft → erledigt / unzureichend (Prüfung aufheben, darfPruefungAufheben) : aussi geprueftVon = la session, ou sonder.pruefung_aufheben.
- Même migration 20261107135300, même objet (c15_e18_garde) ; seule la boucle des statuts change.
- Bancs :
  - t1r-luecken (1646f26ea) : rouge 2/3 sur 889decb10, vert 3/3 ;
  - T1 au total : 14/14 (t1-koord-pruefung 2, t1r 3, témoins 9 : + Prüfung aufheben par qui a prüft, réouverture storniert GF oui / Verwaltung non, tiers refusé et geprueftVon sans droit admis) ;
  - mutants du renvoi : 4/4 tués (storniert libre, état final libre, aufheben libre, sans geprueftVon) ; au premier tour : 6/6 ;
  - voisins (pglite koordination, c15, rechte e18, w4-reihenfolge, audit-droits) : 445/445, EXIT=0.
- droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT=0, 228/228. Arbre ce17d6730 + 01112c648 + 140300 d772bf88e, fusion sans conflit.
- Non traité : le mineur non bloquant (titre, deadline et description de la tâche d'autrui).
- Rien appliqué. À faire par A : poser 20261107135300.

