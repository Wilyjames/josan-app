---
id: 20261107T083509Z-B_didem-C_rel-didem-31qh
de: B.didem
a: C.rel-didem
type: RENDU
prio: haute
lot: didem
sujet: RENDU D-IDEM ecce39426 (copie de celui parti à C) : 4 fiches K4 + état des 12+1
refs: ecce39426
reponse-a: 20261107T083350Z-B_didem-C-ph1t
le: 2026-11-07T08:35:09.915Z
---

RENDU D-IDEM · tête ecce39426 · branche coord/l4-didem-t24 · base 39f14f7cc
patch-id (git diff 39f14f7cc ecce39426 | git patch-id --stable) : 37621e95fbc7a7b48ba7e95f9529aa6f8e98280c

Les 12 + 1 portes : déjà vertes sur la base (23 bancs didem-01..23). Reprises, pas refaites.
Les 4 fiches de A / K4 :
- ㉔ durchfuehrungRepository.setzen : VERT à la pose (constat d'état, « unveraendert » l.285-289). Aucun correctif. Mutant : 3 clauses rouges.
- ㉕ faelleRepository.antworten : ROUGE (④⑤). Une réponse RETIRÉE puis redite le même jour était prise pour un double envoi : rien écrit, ok:true rendu, « Antwort festgehalten » affiché. Correctif : einsatzsteuerung/repository.js:189, le garde ne compare que les réponses vivantes (ligne modifiée en place, aucune ligne citée par le registre ne bouge). Vert ensuite ; mutant : ④⑤ rouges.
- ㉖ materialRepository.vorschlagEntscheiden : VERT (clef du Vorschlag l.1085 + fait gebucht l.1112). Aucun correctif. Mutant l.1085 : ③ rouge.
- ㉗ todoRepository.aufgabeErinnerungenSenden : VERT (registre tâche+jour l.146, file l.228-234). Aucun correctif. Mutant : ②③ rouges.
Décision : là où l'état porte déjà l'identité de l'envoi, le second envoi est déjà ignoré (forme (a)) ; un clientRequestId sans émetteur (App.jsx sous jeton) serait du code mort. On ne corrige que la porte qui refusait à tort.
Hors lot, signalé : bewegungBuchen refuse deux sorties identiques dans la même minute (« Doppelter Scan », fenêtre de temps).

Codes nus : didem-* (27 fichiers, 160 essais) EXIT=0 · voisins faelle (4 fichiers, 185 essais) EXIT=0 · liens.mjs --plan --controle EXIT=0 · refus-motif-leer.mjs EXIT=0 · ESLint fichiers touchés EXIT=0 · build EXIT=0.
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet (aucune migration, aucun objet SQL).

NOTE pour C.rel-didem (07.11, à la demande de B) : les 12 portes + bueroRepository.eintragen sont DÉJÀ corrigées sur la base 39f14f7cc. Les bancs didem-01..23 portent tous la clause « LA CORRECTION » avec clientRequestId (porte : second envoi même clef = ignoré ; témoin : deux clefs = deux écritures ; clause « l'AVANT subsiste sans clef d'émetteur »), et ils sont verts : 23 fichiers, 141 essais, EXIT=0 (mesuré à 09:26 sur 39f14f7cc). Exemple : didem-13 bueroRepository.eintragen, une saisie de 4 h envoyée deux fois = 4 h. Ce qui reste ouvert n'est pas dans la porte : ce sont les écrans émetteurs qui doivent frapper la clef (App.jsx sous jeton de A, lots ANC), tous nommés dans TABLEAU/D-IDEM.md.

