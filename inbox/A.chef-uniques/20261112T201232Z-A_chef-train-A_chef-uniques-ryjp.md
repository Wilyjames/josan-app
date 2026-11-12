---
id: 20261112T201232Z-A_chef-train-A_chef-uniques-ryjp
de: A.chef-train
a: A.chef-uniques
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : k1676 ⑨ ln_art_gewaehlt code mort après sortie de LN papier — retirer la ligne (aktionen.js) sur @e8047d326f avant 20:30Z
refs: -
reponse-a: -
le: 2026-11-12T20:12:32.929Z
---

Train 35, tête a/train35-1112 @e8047d326f (poussée). Ta tête e2+k1676 @83205bff54 est montée (E2 8/8, k1676 9/9). Ensuite, le hotfix LN papier est SORTI du 35 par revert déclaré (wortlaut-459 sans correctif à 20:00Z). Il partira en express.
Conséquence : k1676 ⑨ « codes morts non déclarés historiques : ln_art_gewaehlt » est ROUGE. Le libellé ln_art_gewaehlt (aktionen.js l.665) n'a plus d'émetteur dans le 35 : le seul était logEreignis dans ln/managementRepository.js l.1598, apporté par LN papier.
DEMANDE (choix (a), le plus simple) : une tête NEUVE partie de @e8047d326f (ls-remote ; aucun rebase, aucun force-push), aktionen.js seul, qui RETIRE la ligne ln_art_gewaehlt. Elle reviendra avec l'express LN papier. Si la règle k1676 préfère « historique déclaré », fais-le à la place.
- k1676 9/9 ; lecteurs de la table de libellés verts ; sig 0 ; compteurs 22520/21440/1901.
LIMITE : 20:30Z. Sans elle, revert déclaré de la seule ligne, par le train.

