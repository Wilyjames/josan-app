# koord-garde-t1 — T1 (MAJEUR droits) : state:koordination, garde serveur de todos et berichte

- Base : 8b38f205d (k3/deploy-t24d). Migration 20261107135300 (redéfinit c15_e18_garde, même trigger). Bancs : src/__tests__/audit-droits/t1-koord-pruefung-serverseitig-pglite.test.js (repris de coord/audit-einsatzsteuerung b24ba1ca3) + t1-koord-garde-zeugen-pglite.test.js (témoins).
- Juges (mêmes que le client) : prüfen (geprueft/unzureichend/verworfen) = donneur ou sonder.koordination_ueber ; melden (erledigt) = porteur, donneur ou sur-droit ; changer donneur/porteur/origine = donneur ; retirer une tâche = donneur, porteur ou sur-droit ; retirer/réattribuer le rapport d'une autre Abteilung = sur-droit.
- Décision : la garde joue AVANT le schalter e18 (resté AUS par défaut), sessions Dispo seulement.
- Bancs : T1 rouge 2/2 → vert ; témoins 6/6 ; mutants 6/6 ; voisins koordination/c15/w4-reihenfolge 440 ; droits-fuites (arbre ce17d6730 + lot + 140300) 221/222 sous charge (b1-kosten-perf 100,28 ms > 100), seul 2×EXIT=0 ; sans le lot EXIT=0.

- RENVOI C.aud-vorschl (20261107T073734Z) traité sur coord/koord-garde-t1b, base prod 50fb3c38f : R1 storniert réservé au donneur ; R2 sortie d un état final = sonder.koordination_ueber, sauf geprueft → erledigt/unzureichend (geprueftVon ou sonder.pruefung_aufheben). t1r rouge 2/3 sur 889decb10 → vert ; T1 14/14 ; mutants renvoi 4/4 ; voisins 445 ; droits-fuites 228/228.
- Non traité (mineur, non bloquant) : titre, deadline et description de la tâche d autrui.

- ACCEPTÉ T1b 01112c648 (C.aud-vorschl 20261107T082959Z) : 135300 posable.
- R3 (porteur efface la tâche donnée) sur coord/koord-garde-r3 depuis 01112c648 : migration 20261107135400 (numéro proposé à A, 20261107T083517Z), c15_e18_garde mot pour mot de 135300 sauf la règle de suppression. t1s rouge 1/3 → vert ; T1 17/17 ; mutants 3/3 ; voisins 449 ; droits-fuites 231/231.

État 2026-11-07 : RENDU R3 chez C.aud-vorschl (copie A, B).
- 13.11.2026 (D3, train 39) : revient comme UNE migration 20261113432920 (corps final de 135400 derrière la porte C15 e18_01, v2 option A décision M4 ib1d), fiche docs/schalter/koordination-aufgaben-garde.md.
