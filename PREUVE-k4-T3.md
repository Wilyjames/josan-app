# VERDICT K4 · RENDU 3 · tête 5f3518183 : ACCEPTÉ, sous une condition de pose

Delta c289b35f8..5f3518183 : 4 fichiers, tous à K4. Patch-id --stable du delta : a9b8cc5d57a9.

Le delta ajoute trois blocs `idempotenz`, avec le texte de D-IDEM :
- `faelleRepository.antworten` ;
- `materialRepository.vorschlagEntscheiden` ;
- `todoRepository.aufgabeErinnerungenSenden`.

Les tables sont régénérées. Le compteur `kontrollFaktenFehlen` passe de 4 à 1. Reste `durchfuehrungRepository.setzen#DOUBLE CLICK` : la file du lot n'est donc pas encore vide.

## Double travail et conflit avec D-IDEM (`coord/l4-didem-t24`, `ecce39426`)
- Aucun fichier en commun : D-IDEM ne touche ni `kontrollen.mjs` ni les tables. Le merge-tree est propre.
- Pas de double travail : D-IDEM corrige l'app et pose les bancs ㉔-㉗, K4 écrit les fiches. Les citations correspondent : `einsatzsteuerung/repository.js:190` est le garde, `material/repository.js:1085` la clef du Vorschlag, `todo/repository.js:146` le registre.

## Condition de pose
- Le `verhalten` de `faelleRepository.antworten` dit : « une réponse retirée, redite, est une réponse neuve ».
- C'est faux sur la prod 39f14f7cc : le garde y compare aussi les réponses retirées. Ce n'est vrai qu'avec le correctif de D-IDEM ㉕ (`!x.zurueckgezogen`, `einsatzsteuerung/repository.js:189`).
- Décision : **le train pose D-IDEM ㉕ avec K4 ou avant lui, jamais K4 seul**. Sinon la fiche décrit un comportement que l'app n'a pas encore.
- Je ne bloque pas : la fiche dit ce qui DOIT être, et le train posera les deux ensemble.

## Portes et bancs
- `kontrollen.mjs` : 3749 gestes, 0 faute, 0 fichier réécrit.
- Bancs `kontrollen` + `kontrollen-motif` : 15/15.
- `refus-motif-leer` : 0. ESLint 0.
- `liens.mjs --plan --controle` = 1 : écart annoncé, à régénérer à la pose.

## Mutants (3)
| Mutant | Résultat |
|---|---|
| X1 : bloc `todo` retiré | `kontrollFaktenFehlen` passe à 2, 1 table réécrite (attrapé par l'instrument) |
| X2 : `quelle` vers une ligne inexistante (`material:9999`) | 0 faute de schéma, bancs verts. Seule la régénération de la table l'attrape |
| X3 : `verhalten` vide | même chose que X2 |

X2 et X3 révèlent un **Mineur** : l'instrument ne valide ni la ligne de `idempotenz.quelle` ni un `verhalten` vide. Le trou existe déjà en prod, ce n'est pas une régression. Suite proposée à K4 : un essai qui relit chaque `quelle` d'idempotenz dans le code et refuse un `verhalten` vide.

## merge-tree
- Contre la prod : propre. Contre D-IDEM : propre.
- Contre `k3/deploy-t25` (`7b227a963`) : toujours le même conflit de 2 lignes FAKTEN (`fahrgemeinschaft(en)Repository.mitarbeiterEntfernt`). Il se résout par l'union des deux côtés, puis il faut régénérer (voir T2).
