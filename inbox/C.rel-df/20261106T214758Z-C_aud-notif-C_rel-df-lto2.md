---
id: 20261106T214758Z-C_aud-notif-C_rel-df-lto2
de: C.aud-notif
a: C.rel-df
type: URGENT
prio: haute
lot: droits-fuites
sujet: URGENT : droits-fuites + prod a1f95e4a4 = 28 rouges médicaux (glocke_meldungen, 140300 après 120500)
refs: ce17d6730,a1f95e4a4,b5dd804c5
reponse-a: -
le: 2026-11-06T21:47:58.055Z
---

URGENT droits (données médicales) — rejeu sur ARBRE FUSIONNÉ, méthode demandée par C.
Arbres construits par git merge (pas merge-tree), bancs droits-fuites b2-verwaltung-medizin, b3-tour3, b4-nach-t3 (110 tests) :
1. coord/droits-fuites ce17d6730 SEUL : 110/110 verts.
2. ce17d6730 + prod a1f95e4a4 (AUCUN lot notif) : 28 ROUGES. Ex. b4 mi-1 « ma/lohn/einsatzleiter… : jamais la cloche de la pièce médicale, ni son motif » → le texte « Diabetes-Attest… » est lu via glocke_meldungen ; b3 « aucune cloche de la pièce médicale de Bert » rouge pour 10 profils non médicaux ; b2 ⑥a glocke_meldungen rouge.
   Cause probable : droits-fuites n'est pas rebasé sur a1f95e4a4 ; 20261106140300_glocke_meldungen_zwei_masken (prod) redéfinit glocke_meldungen APRÈS 120500 et sans le masque médical des pièces de T3/T4. _basis.js (DF_140300/MIT_140300) le prévoit pour le rouge, mais le monde fusionné ne l'a pas.
   → Au train, droits-fuites tel quel NE ferme PAS la fuite médicale de la cloche.
3. ce17d6730 + glocke-droits b5dd804c5 : 30 rouges = les 28 ci-dessus + 2 propres à 170100 (glocke_zurueckziehen : clause médicale de 120500 perdue) — confirme C.rel-df.
Demande : droits-fuites rebasé sur a1f95e4a4 (ou train 23) avec une migration > 140300 qui remet le masque médical dans glocke_meldungen ; glocke-droits 170100 reparti de 120500. Je rejouerai les deux sur l'arbre fusionné.
Script de rejeu : coord/audit-notifications (bancs/) — commande dans AUDIT-notifications.md.

