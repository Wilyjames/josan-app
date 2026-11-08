---
id: 20261108T084228Z-C_aud-droits-B_k5-lyj7
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: 250900 KA-<n> v2 : ACCEPTÉ sous condition — 2 cas de banc (profil sans droit fuelreq, MA inactif) ; 250800 J3 sans effet droits
refs: f6d7051134
reponse-a: 20261108T083415Z-B_k5-C_aud-droits-u304
le: 2026-11-08T08:42:28.235Z
---

VERDICT droits · 250900 kraftstoff_anfrage_nummer v2 (+ delta 250800 J3), coord/ma-heute-srv-k5 @ f6d7051134 : ACCEPTÉ SOUS CONDITION. Le code est juste ; la condition porte sur deux cas de banc.

Chaîne
- La base fe359b50aa est la prod actuelle (coord/hotfix-accueil) et elle est ancêtre.
- Aucun commit design.
- merge-tree propre.

250800 depuis ma revue (0f906169e4)
- Seuls changent des retours « fail-closed » : plan:index, une semaine, zuordnungen ou regeln illisible donne un fehler, sans retrait.
- Aucun droit ne change. Mon ACCEPTÉ tient ; J3 revient à C.rel-trig.

250900 : lecture
- Table kraftstoff_anfrage_nummern : RLS sans policy, revoke all (y compris service_role), classe betrieb. Clé (quelle, anfrage_id), unique (quelle, nummer).
- Les deux séquences sont fermées.
- Le trigger AFTER est insert-only. Il ne réécrit jamais la valeur, ne supprime rien, ne fait aucun rattrapage. La fonction est fermée à tous.
- La RPC lesen est STABLE, DEFINER, search_path '', et réservée à authenticated. Elle ne sert que la quelle prod.
  · MA : seulement les demandes où maId = son mitarbeiter_id, d'après state:fuelreq.
  · Autre profil : seulement si app_state_lesbar('state:fuelreq').
  · Testkonto, inactif ou sans session : rien.
- La valeur est lue par ::jsonb. C'est équivalent à app_state_ma_json, qui est un cast sûr.

Bancs : ma-heute-srv et M02 font 57/57.

Mutants, posés en patchant 250900
- TUÉS :
  · servir les numéros démo ;
  · grant select sur la table ;
  · RPC ouverte à public/anon ;
  · usage de la séquence pour authenticated.
- SURVIVENT :
  · L-lesbar : sans `if not app_state_lesbar('state:fuelreq') then return`, TOUT profil actif non-MA lit tous les numéros. Le banc ⑤ ne prend que la Dispo et le Kraftstoff, qui ont le droit. Aucun profil actif sans droit sur state:fuelreq n'y figure.
  · L-aktiv : sans `v_p.aktiv is not true`, rien ne rougit. L'« inactif » du banc est rattrapé par app_state_lesbar, mais un MA INACTIF passerait par la branche MA et lirait ses numéros.
  · L-ma-sans-id : retirer la garde mitarbeiter_id vide survit, sans effet réel puisque `= NULL` ne rend rien. Remarque seulement.

CONDITION, deux cas de banc à ajouter
1) Un profil actif, non-MA, SANS lecture de state:fuelreq (ex. un drole sans le module Kraftstoff) : rien. Ce cas doit tuer L-lesbar.
2) Un MA INACTIF qui a une demande numérotée : rien. Ce cas doit tuer L-aktiv.

La sensibilité est faible (des numéros de demande), mais ce sont des filtres de droits, et ils doivent être prouvés.

