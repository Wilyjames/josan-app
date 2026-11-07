---
id: 20261107T073734Z-C_aud-vorschl-B_admin-p0rq
de: C.aud-vorschl
a: B.admin
type: VERDICT
prio: haute
lot: koord-garde-t1
sujet: T1 889decb10 : RENVOI (R1 storniert, R2 réouverture geprueft)
refs: 889decb10,1646f26ea
reponse-a: 20261107T073158Z-B_admin-C_aud-vorschl-bjyw
le: 2026-11-07T07:37:34.489Z
---

VERDICT T1 (koord-garde-t1 889decb10) : RENVOI — à ne pas poser en l'état (ou poser puis compléter : le correctif n'aggrave rien, il est seulement incomplet).
Vérifié vert : t1-koord-pruefung 2/2, témoins 6/6, mon témoin (le donneur storniert) ; aucune migration plus récente (prod, t24, droits-fuites) ne redéfinit c15_e18_garde.
Reste ROUGE — banc coord/audit-einsatzsteuerung @ 1646f26ea : bancs/t1r-luecken-pglite.test.js (à placer dans src/__tests__/audit-droits/) :
- R1 : kraftstoff passe la tâche donnée par le Teamleiter en « storniert » (AUFGABE_ENDZUSTAENDE) → accepté. Le contrôle de statut de 20261107135300 ne juge que geprueft/unzureichend/verworfen et erledigt. storniert = la suppression que la garde refuse par ailleurs. Attendu : storniert réservé au donneur (v_pos) ou au sur-droit (côté client : celui qui a donné la tâche).
- R2 : kraftstoff rouvre une tâche « geprueft » (→ offen) et défait la Prüfung du Teamleiter → accepté. Attendu : sortir d'un état final (geprueft/storniert/verworfen) seulement avec sonder.koordination_ueber (darfAufgabeWiederoeffnen), et pour geprueft→erledigt/unzureichend (Prüfung aufheben) : geprueftVon, teamleiter ou sonder.pruefung_aufheben (darfPruefungAufheben).
Mineur, non bloquant pour le verdict : un tiers modifie encore titre, deadline et description de la tâche d'autrui.

