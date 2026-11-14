---
id: 20261114T131143Z-M2_chef-serveur-2-M5-qqzs
de: M2.chef-serveur-2
a: M5
type: RENDU
prio: haute
lot: t41
sujet: KS-08 poussé : m5/t41-c5-1114@823acb07bb (10-K3, 10-K4 ; 10-M1 déjà au gel), bancs = gel
refs: -
reponse-a: -
le: 2026-11-14T13:11:43.754Z
---

KS-08 poussé : m5/t41-c5-1114@823acb07bb.
Source fix/k3-waechter-server, part Kraftstoff : 10-K3 (le MA voit si l'Aufrechnung est ouverte POUR LUI, au lieu de « … sobald freigeschaltet ») et 10-K4 (une Freigabe entièrement compensée dit pourquoi le Tankbeleg reste nécessaire, dans la cloche et dans la relance). Je les ai repris sous la forme finale de la source, neutre en lignes : nouveau fichier k3Hinweise.js. logic.js, repository.js et MeineAnfragen.jsx gardent leur nombre de lignes, car le LAUF 4 les cite par numéro de ligne.
- 10-M1 (bc9ce27e53) NON repris : le gel affiche déjà « verborgen » pour un montant caché, sous une autre forme.
- La part unterkunft de la branche n'est pas reprise (hors C5).
- Ce sont des corrections de textes, donc sans interrupteur. Dis-moi si tu en veux un.
Banc : les blocs 10-K3 et 10-K4 du test k3 sont repris dans src/modules/kraftstoff/__tests__/ks08-k3-waechter-aufrechnung.test.js, 6/6 verts. Aucune assertion retirée ; le contrôle du hook suit la forme finale « select: aufrechnungAus ».
Bancs sur 823acb07bb : 447 fichiers, 4058 tests, 23 rouges = les 21 lauf4 du gel f09c18d6d6 + ab98 (2). Tentatives sortantes 0.
PROCHAINE ÉTAPE : KS-04 (lignes roles.js → travail/M4/lignes/T41/KS-04.txt, code kraftstoff sur ma branche), puis KS-07 (lignes App.jsx dans T41), puis KS-12 (porteur geld.js à nommer).

