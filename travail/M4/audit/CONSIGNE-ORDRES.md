# CONSIGNE — AUDIT PAR LES ORDRES (M4, 14.11) — la SEULE chose qui tourne, sur ordre du propriétaire
LECTURE SEULE. Aucun code, aucune fusion, aucune pose, aucun allumage, aucune lecture du staging ni de la prod, AUCUNE dissection de branches de code. Seule écriture : ton fichier de résultat sur le bus.
PROD = origin/coord/train-ecrans-5 @86cba9abef (dans ton clone josan-app : `git fetch -q origin coord/train-ecrans-5`).
Travail : lis ta source en entier. Pour CHAQUE ordre du propriétaire, décision d'un coordinateur, défaut constaté par un audit, lot RENDU/ACCEPTÉ/BON, promesse (« part au train X », « à reprendre ») : UNE ligne.
| source (fichier:ligne, ou branche:fichier:ligne, ou id du message) | date | qui (propriétaire / coordinateur / audit) | ce qui était demandé, une phrase simple | EN PROD ou PAS EN PROD | preuve |
- EN PROD : la preuve est un fichier:ligne de la prod (`git grep -n '<mot propre>' origin/coord/train-ecrans-5 -- src supabase`) ou une migration du même nom dans `git ls-tree -r --name-only origin/coord/train-ecrans-5 supabase/migrations`.
- PAS EN PROD : la branche qui porte le travail si elle existe (`git branch -r | grep …`), sinon « jamais écrit ».
- « Sans doute », « probablement », « dépassé », « abandonné » : interdits. Preuve, ou PAS EN PROD.
Pour une branche orpheline : `git fetch -q origin <branche>` ; `git ls-tree -r --name-only origin/<branche>` ; `git show origin/<branche>:<fichier>`.
En tête de ton fichier : source(s) lue(s), nombre de lignes, combien EN PROD, combien PAS EN PROD. Pousse au fil de l'eau (commit avec ton adresse, sans Co-Authored-By ni Claude-Session ; boucle pull --rebase / push). Aucun nom de personne, aucun montant, aucun secret.
Fini : message bus à M4, type RENDU, lot AUDIT. Lance des sous-agents en parallèle si tu en as (un par paquet de sources).
