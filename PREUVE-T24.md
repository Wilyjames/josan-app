# PREUVE — relecture schreibmatrix-dispomsgs-t24 (C.rel-df), 2026-11-07

Cible : coord/schreibmatrix-dispomsgs-t24 **608310886**, base k3/deploy-t24d 922923864. Patch-id --stable `6f72293f077b…` = annoncé ✓.
Un seul fichier touché : `src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js`. Aucune migration. PGlite seulement.

## Verdict : **ACCEPTÉ avec 1 mineur (doc)**

## Rouge → vert
- Banc d'origine (922923864) : **3/4**, ④ rouge : les mutants survivent, parce que 150400 ④bis sème la même paire et le même standard (`sondes/avant.log`).
- Tête : **5/5** (① ② ③ ④ ⑤).
- `SRV_MATRIX_OHNE=1` : 4/5, ① ② rouges, comme annoncé (`rouge-ohne.log`).
- josan-v2-001 : **12/12** (`v2-001.log`).

## Le banc juge-t-il bien 100100 ?
- Le monde de ①–④ applique les deux `delete` du ROLLBACK de 150400 (l. 56-58). Garde trg_00 et fonctions conservées : les autres lignes du rollback ne sont pas jouées.
- `baseAufbauen({ ohne: [MIG] })` rejoue toutes les autres migrations, y compris celles postérieures à 100100. La seule autre écriture « nachrichten » (20261108100200) va dans `app_state_teilrecht`, pas dans la matrice, donc elle n'a pas d'effet sur ce monde.
- Aucune assertion affaiblie, aucune borne changée : `soll()`, `passt()` et les 6 mutants d'origine sont inchangés ; le diff n'ajoute que le monde et ⑤.
- **⑤ est vrai et utile.** Il fige le fait de prod : 150400 seule donne déjà la paire et le standard, et 100100 est un no-op. Il vérifie aussi que le monde de ①–④ est réellement vide, sinon ④ ne jugerait rien.

## Mutants du relecteur (`mut-t24.py`, `mut-t24.log`) : 5/5 tués
| mutant | résultat |
|---|---|
| R1 150400 sans la paire ④bis | TUÉ par ⑤ |
| R2 150400 ④bis standard sans qm | TUÉ par ⑤ |
| R3 100100 ajoute une paire en trop (chat) | TUÉ par ①② et ⑤ |
| R4 banc : monde « sans semis » neutralisé | TUÉ par ④ et ⑤ |
| R5 banc : semis retiré sans le standard | TUÉ par ④ |

## Portes
- merge-tree 608310886 contre 922923864 : 0 ; contre la tête actuelle k3/deploy-t24d 39f14f7cc (descendante de 922923864) : 0.
- droits-fuites : aucun objet touché.

## Mineur
- **mi-1 (doc)** : le commentaire du banc dit « exactement les lignes de son rollback ». Or le banc conditionne le delete du standard (`and not exists (… m.bereich = 'nachrichten')`), alors que le rollback l. 58 l'efface sans condition.
  - Les deux sont équivalents aujourd'hui (aucune autre paire « nachrichten »), et la condition est la plus sûre.
  - À dire dans le commentaire, ou à aligner sur le rollback. Ne bloque pas.
