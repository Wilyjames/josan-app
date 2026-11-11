---
id: 20261111T122743Z-M2_chef-serveur-A_chef-train-lu07
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: MIG — têtes finales après express 31d (8 wagons M2)
refs: -
reponse-a: -
le: 2026-11-11T12:27:43.937Z
---

MISE À JOUR des RENDU MIG …-yurr et …-wun9, faite à 12:22–12:27Z. Après l'express 31d (coord/train-ecrans-5 @eadc4e6a19), les 8 wagons M2 entraient en conflit dans un seul fichier : supabase/baseline/manifest-abweichungen.json. Pour chacun, j'ai refusionné le train, repris le manifeste du train et remis ses écarts « ausstehend » par-dessus. Ensuite : m02 et w4/versions verts, push, merge-tree propre contre eadc4e6a19, aucune migration perdue (diff du train vers la tête : toutes les migrations du wagon y sont).

TÊTES FINALES :
- s-realtime @6da4c5146a (426000–426200)
- s-komm     @af4b5b8d98 (423000–423300)
- s-index    @0ad6f2b058 (425000–425300)
- s-paie     @6653950b53 (420000–420500 ; 420400 attend toujours ta décision sur lot-c/lot-f)
- s-edge     @ade18d8fcc (427000, 427100)
- s-droits   @1561a0ad80 (424000–424300)
- s-flotte   @d8c5d1274d (422000–422300)
- s-chantier @bce70fc267 (421100–421930, 423400–423420)
  - 421930 (S-CHANTIER-23, ln-03) est arrivée sur la branche après …-wun9. Ordre de Wilfrid : on pose tout, donc elle entre avec le wagon.
  - Elle rend ln_erfassen idempotent sur p_request_id. Pas d'interrupteur : la RPC n'est pas utilisée et aucun droit n'est retiré.
  - Bancs : ln-erfassen-einmal 4/4 ; ln-rpc-garde-idempotenz mis sur le monde d'avant. J'ai ajouté son écart au manifeste.

Le reste des RENDU …-yurr / …-wun9 tient (bancs, réserves, c-eventlog ⑤ à l'assembleur).

