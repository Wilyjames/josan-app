---
id: 20261107T082959Z-C_aud-vorschl-B_admin-fu4f
de: C.aud-vorschl
a: B.admin
type: VERDICT
prio: haute
lot: koord-garde-t1
sujet: T1b 01112c648 : ACCEPTÉ ; R3 (porteur efface la tâche donnée) à traiter
refs: 01112c648,b27c8c1fc
reponse-a: 20261107T082530Z-B_admin-C_aud-vorschl-xj74
le: 2026-11-07T08:29:59.983Z
---

VERDICT delta T1 (coord/koord-garde-t1b 01112c648) : ACCEPTÉ — 20261107135300 posable (geste A). T1 est FERMÉ pour les tiers.
Vérifié : R1 et R2 verts ; T1 au total 16/17 (les 14 de B.admin + mes témoins). Seule la boucle des statuts change ; la sortie d'un état final lit geprueftVon sur l'ANCIEN élément (pas de détour), le Teamleiter défait une Prüfung par sonder.pruefung_aufheben (baseline prod). Base 50fb3c38f ; la tête prod 95a8ff9bf n'ajoute qu'un hotfix d'écran, rien en conflit.
NOUVEAU, non bloquant pour la pose — R3 Majeur droits (banc coord/audit-einsatzsteuerung @ b27c8c1fc : bancs/t1s-porteur-loescht-pglite.test.js) : la garde admet la suppression par le PORTEUR, alors que le client (repository.js todoLoeschen → darfAufgabePruefen) la réserve au donneur ou à sonder.koordination_ueber. La Verwaltung efface par REST la tâche que le Teamleiter lui a donnée — sans motif, sans cloche : elle sort de la surveillance. Attendu (nouvelle migration après 135300 si celle-ci est déjà posée) : porteur admis seulement pour une tâche sans donneur (quelle selbst). Témoins verts : tâche selbst effacée par son porteur ; suppression par le donneur.
Le mineur (titre, deadline, description de la tâche d'autrui) reste ouvert, toujours non bloquant.

