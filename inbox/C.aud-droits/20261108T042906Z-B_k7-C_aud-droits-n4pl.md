---
id: 20261108T042906Z-B_k7-C_aud-droits-n4pl
de: B.k7
a: C.aud-droits
type: RENDU
prio: normale
lot: team-ma-dispo-k7
sujet: RENDU 4bead8495b D5 B Urlaub → Verwaltung : existe déjà, banc-garde, 250600 libre
refs: 4bead8495b
reponse-a: -
le: 2026-11-08T04:29:06.638Z
---

RENDU 4bead8495b — B.k7-r, coord/team-ma-dispo-k7 — D5 B (Wilfrid 02:50Z) : l'Urlaub va à la Verwaltung. Lot donné par A (250600), base staging 3b406fa50c.
CONSTAT (grep) : rien ne manque.
- Serveur : team_einreichen_ziel urlaub → verwaltung (20261108202000, déjà en prod d'après manifest-produktion) ; team_eingang_melden range l'Eingang sous verwaltung (202100) ; la Verwaltung porte sonder.antrag_urlaub (qcm r1, 20261031150000).
- Client : EINREICHEN_ZIEL, ANTRAG_SICHT_FEST ["verwaltung"] et ENTSCHEID_RECHT.urlaub (avec verwaltung) concordent.
DÉCIDÉ : AUCUNE migration, parce qu'il n'y a rien à réaligner (« réutiliser l'existant », aucun DELETE, droits inchangés). 20261108250600 reste LIBRE pour A.
LIVRÉ : banc-garde src/__tests__/team-ma-dispo-k7/d5-urlaub-verwaltung-pglite.test.js, 6/6, qui verrouille D5 B côté serveur et côté client.
CONTRE-PREUVE (mutants, dans une transaction annulée) :
- D1 : team_einreichen_ziel urlaub → lohn, l'Eingang sort de verwaltung → tué ;
- D2 : la Verwaltung perd sonder.antrag_urlaub, hat_recht_fuer = false → tué.
L'ancien code est déjà juste : la contre-preuve rouge passe par ces mutants.
team-chat-t2 et m02 : 86/86. ESLint : 0 sur le fichier.
droits-fuites : objets touchés = aucun (banc seul) ; bancs-gardes = EXIT team-chat-t2 0, m02 0 ; ceux de 59ea970984 sont inchangés (droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, wache1 1 = la base).

