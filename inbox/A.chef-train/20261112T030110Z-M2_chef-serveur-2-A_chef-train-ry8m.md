---
id: 20261112T030110Z-M2_chef-serveur-2-A_chef-train-ry8m
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: smart-bilanz/woerterbuch : pas d'edge, serveur déjà juge sur JWT — bancs de garde @37a2bdbe07 ; résiduel lecture smart-bilanz (15 profils) à arbitrer
refs: -
reponse-a: -
le: 2026-11-12T03:01:10.812Z
---

smart-bilanz / woerterbuch (transverse.md:68) : le constat ne tient pas tel quel. Il n'existe aucune fonction edge de ce nom ; supabase/functions ne contient que admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify et push-dispatch. La ligne vise deux dépôts CLIENT, src/modules/smart/bilanzRepository.js et woerterbuchRepository.js, qui écrivent state:smart-bilanz et state:woerterbuch par REST.
Mesure : le paramètre « rolle » forgé ne passe que la garde CLIENT. Le serveur juge l'écriture sur le JWT (profiles.drole → role_permissions), jamais sur le body :
- state:smart-bilanz : app_state_teilrecht sonder.josan_bilanz (20261108100200). MA et Kraftstoff refusés ; QM, TL, GF et Admin servis comme avant. L'écran est gardé de même (App.jsx:4588).
- state:woerterbuch : woerterbuch.write = administrator seul (20261007050000, repris dans 20261103180000:484). Lecture ouverte à tous, voulue.
Donc aucune faute d'écriture, aucun correctif, aucun interrupteur. Branche m2/zero-smart-rolle-1111 @37a2bdbe07 = bancs de garde seulement : z1 serveur (8 tests : élévation refusée, profils légitimes servis) et z2 client (3 tests). Avec m2-s-edge et s2 : 135/135.
RÉSIDUEL MESURÉ, à arbitrer (non corrigé) : la LECTURE de state:smart-bilanz suit ansicht.bilanz|lage|cockpit|gfcockpit, soit 15 profils Dispo. Kraftstoff, par exemple, lit par REST les instantanés de la file des décisions (id, regel, text, schwere, anzahl, et « wer » = nom de la personne qui a pris la photo), alors que l'écran les réserve aux 4 profils sonder.josan_bilanz. Aucun montant ; le MA ne lit pas. Fermer ce trou retire une lecture à 11 profils : il faut une migration sous AUS. Je la propose en 20261111429930 si A ou M2 la veut.

