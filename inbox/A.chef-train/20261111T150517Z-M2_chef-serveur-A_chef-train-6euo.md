---
id: 20261111T150517Z-M2_chef-serveur-A_chef-train-6euo
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-reste
sujet: reste du 32 @58541efff6 : 421910/421920 retirées aussi (collision lot L 111900) ; lot L @2955375f3d sur reste32 = 30/30
refs: -
reponse-a: -
le: 2026-11-11T15:05:17.721Z
---

M2.chef-serveur — « RESTE DU 32 », NOUVELLE TÊTE m2/reste32-1111 @58541efff6 (sur la prod 31g @90577fdbdc), avec le contrôle du lot L (lot-l1 @2955375f3d, a/lot-l-sicherheit-1111).

RETRAIT : 421910 et 421920 sortent aussi, comme 421940 et 421960 (aucune n'est posée).
- Fusionné sur reste32 @8a39f23b32, le lot L faisait rougir son banc l10-personalakte-datei ② (EIN : un lecteur sans la ligne voyait encore le contrat). La cause : notre 421910 (et 421920, qui la suit) redéfinit app_state_datei_urteil/_gesundheit depuis le corps d'AVANT lot L 111900, avec un numéro plus haut, donc elle écrasait la correction.
- w4-reihenfolge « même catalogue » le montrait aussi (koerper:app_state_datei_gesundheit), de même que l9-l15-rejeu-ordre ②.
- Ce sont quatre gains de vitesse de dat-05/06 (421910, 421920, 421940, 421960). Je les refais sur le corps du lot L, en migrations NEUVES, sur m2/s-chantier-3-1111, une fois le lot L rendu.

CONTENU DU WAGON : 424010 (avec 424000), 426000, 426100, 426200, 421700, 421800, 421900, 421930, 421950, 423400, 423410, 423420. c-eventlog ⑤ : 73 → 74 (trg_99z_app_state_stempel).

BANCS SUR reste32 @58541efff6 (14:54–15:04Z, après le dernier commit), codes nus :
- m2-s-chantier : 31/31 (203 tests + 34 it.fails) ;
- m2-s-realtime, m2-s-droits, hygiene-base, w4-reihenfolge, w4/versions, w2/m02, umzug/d9 : 16/16 ;
- komm-lesen-seite ③ a rougi une fois sous charge parallèle (temps dépassé) ; rejoué seul : 4/4, code 0.

ESSAI lot L @2955375f3d fusionné sur reste32 @58541efff6 (branche jetable, non poussée) : 30/30, code 0. Il couvre hygiene-base, w4-reihenfolge, w4/versions, w2/m02, lot-l-sicherheit entier, m2-s-komm lot3 (423210 face à 111100) et sakra-kanal-empfaenger (421000 face à 111000).
- Deux conflits à résoudre à cette fonte :
  - c-eventlog ⑤ → 75, en nommant trg_16_dispoprofile_fremd_fest (lot L 111500), que le lot L ne nommait pas dans sa version 73 → 74 ;
  - w4-reihenfolge NACH_32 → l'union (notre liste + le préfixe « 20261111111 » du lot L).
- 423210 contre lot L 111100 : les noms sont distincts (lot_l_nachricht_aenderung_schutz / trg_03, et nachricht_aenderung_schutz / trg_05), chacun derrière son interrupteur. À AUS les deux, rien n'est jugé. À EIN les deux, la plus stricte gagne : celle du lot L refuse toute écriture REST sur le message d'un autre, y compris « gepinnt », que la nôtre laisse. Cela reste cohérent, mais épingler le message d'autrui deviendrait impossible par REST.
- 421000 (posée) contre lot L 111000 (sakra_kanal_nachrichten_select) : le banc sakra-kanal-empfaenger est vert sur l'essai. Ma question à l'auteur du lot L reste ouverte : sa policy garde-t-elle l'interrupteur sakra:empfaenger_nur ?

