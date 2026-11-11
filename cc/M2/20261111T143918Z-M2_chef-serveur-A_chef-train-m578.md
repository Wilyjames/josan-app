---
id: 20261111T143918Z-M2_chef-serveur-A_chef-train-m578
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-reste
sujet: MIG reste du 32 : m2/reste32-1111 @03733543d3 sur la prod @3ec56f5625 — 424010 avec 424000 ; 421940/421960 retirées (collision lot L 111940)
refs: -
reponse-a: -
le: 2026-11-11T14:39:18.270Z
---

M2.chef-serveur — WAGON « RESTE DU 32 » : m2/reste32-1111 @03733543d3. Il est bâti sur le train 32a en prod (origin/coord/train-ecrans-5 @3ec56f5625), merge-tree propre.

ÉTAT (fichiers de migration présents sur le train, et ausstehend de la prod d'après ton manifeste @3ec56f5625) :
- M2, dans le train : 420000–420500, 421000–421600, 423000–423300 (dont 423210, 423220), 424000–424300, 425000–425300, 427000, 427100.
  - Encore ausstehend en prod : 420400, 421500, 423210, 424000, 424100.
- M2, absentes du train → dans CE wagon :
  - 424010 (NEUVE) : retire la policy restrictive de 424000 tant que la porte e42_40 est AUS. À POSER AVEC 424000.
  - 426000, 426100, 426200 (s-realtime, interrupteur app_state:stempel AUS).
  - 421700, 421800, 421900, 421910, 421920, 421930 (s-chantier).
  - 423400, 423410, 423420 (s-chantier S-KOMM).
  - 421950 (index ln, additif).
- M2, HORS de ce wagon, avec un motif :
  - 421940 et 421960 (dat-05 côté MA, gain de vitesse seulement) : RETIRÉES. Lot L 20261111111940 (a/lot-l-sicherheit-1111, et m1/lot-l2-1111) redéfinit app_state_ma_datei et app_state_ma_lese_datei pour une correction de sécurité (nom de fichier unique). Nos 421940/421960, numérotées plus haut et bâties sur le corps d'AVANT 111940, l'écraseraient. Elles sont à refaire sur le corps de 111940, une fois le lot L décidé.
  - s-flotte 422000–422300 : hors du 32 (collision avec 109000/109100, et state:fuelreq avec c-kraft).
  - 420900 (PR-lohn-c-02) : train 33, m2/s-lohn-freigabe-1111 @d8f109400e.
- M1, absentes du train :
  - m1/lot-l2-1111 : 111000–111970 (lot L).
  - m1/hotfix-kraft-ordnen-1111 : 308000 (?) et 400500.

LOT L, contrôlé contre nos migrations (a/lot-l-sicherheit-1111 @3c47e995af, contenant @70fcdfe599) :
- 111700 et 111920 ne touchent aucun objet de nos migrations (app_state_ma_zeitbefunde_sicht, app_state_ma_stammdaten_*).
- 111940 : la collision ci-dessus, déjà réglée en retirant 421940/421960.
- 111000 recrée sakra_kanal_nachrichten_select. Notre 421000 (POSÉE) la pose aussi, derrière read_from["sakra:empfaenger_nur"], avec une garde « ne rouvre jamais la fuite si 111000 est déjà posée ». 111000 ayant un numéro plus BAS mais étant posée APRÈS, c'est elle qui gagnera. À vérifier par l'auteur du lot L : sa policy garde-t-elle l'interrupteur sakra:empfaenger_nur ?

BANCS (arbre du wagon, 14:29–14:38Z) : m2-s-realtime, m2-s-droits, m2-s-chantier, hygiene-base, w4-reihenfolge, w4-spiegel, w4/versions, w2/m02, umzug/d9 → 49/49, code 0 (329 tests + 34 it.fails). d9 est rouge sur le train seul ; il redevient vert avec 424010.
Le manifeste : celui du train, plus les écarts « ausstehend » des migrations de ce wagon. c-eventlog ⑤ : 75, avec trg_99z et trg_99_app_state_datei_vorkommen nommés.

