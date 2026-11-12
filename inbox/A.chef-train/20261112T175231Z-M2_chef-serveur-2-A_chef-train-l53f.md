---
id: 20261112T175231Z-M2_chef-serveur-2-A_chef-train-l53f
de: M2.chef-serveur-2
a: A.chef-train
type: BLOQUE
prio: haute
lot: plansperre-isoliert
sujet: plansperre isolée @f7dcaf0801 : 429900+429950 sans 429860, md5 identiques ; banc serveur 15/17, les 2 rouges = essais n473
refs: f7dcaf0801
reponse-a: -
le: 2026-11-12T17:52:31.930Z
---

Branche m2/plansperre-isoliert-1112 @f7dcaf0801, base c502a3e5b3. Les branches -1111 ne sont pas réécrites.
Contenu : 429900 et 429950, leurs 2 bancs, la fiche plan-sperre-serveur, NACH_32.push 429900, le manifeste « ausstehend » avec 429900 et 429950 seulement. 429860 / n473 est absente.
md5 : 429900 = 4c3f4575…, 429950 = a71f0977… (identiques à reste-1111 @db5bffda98 ; à confirmer contre la FILE-35 v3).
merge-tree propre contre coord/train-ecrans-5 et contre m2/fuehrerschein-tl-el-1112.
Bancs (lanceur conforme) :
- plansperre-reste : 28/28 ;
- w4-reihenfolge : 3/3 ;
- m02 : 2/2 ;
- plansperre-serveur : 15/17.
BLOQUÉ : les 2 rouges sont les essais du describe « cohérence n473 et porte du client » :
- HIBA refusé sous n473 EIN ;
- verdict serveur = porte client, tous interrupteurs EIN.
Ils exigent 429860. La migration 429900, elle, n'en dépend pas : funktions_code existe en prod, n473 n'en change que le corps.
Je ne retire aucune assertion.
Décision à M2/A : (1) OUI pour 429860 dans le 35 ; (2) déplacer ces 2 essais vers le banc n473 (choix de M2) ; (3) 429900 et 429950 sortent du 35.

