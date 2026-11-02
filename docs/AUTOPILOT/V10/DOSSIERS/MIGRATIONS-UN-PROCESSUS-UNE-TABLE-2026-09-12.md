# UN PROCESSUS, UNE TABLE — ce qui a été bâti le 12.09.2026

> **Ce dossier prouve le Wortlaut 215** (« tu dois faire les migration pour tout
> les processus, n'oublie aucun couloir ») **et le Wortlaut 211** (« il faut que
> chaque processus a sa propre table », « il ne doit plus avoir de probleme de
> collision »). Il ne prouve rien de plus : la lecture de l'app reste sur le
> magasin, et la vérification domaine par domaine n'est pas faite.

| | |
|---|---|
| Date | 12.09.2026 |
| Branche | `v2-socle` |
| Monde | base de TEST uniquement. La production n'a reçu que les trois migrations de sécurité. |
| Instrument | `scripts/v10/tmp/_migration-anwenden.mjs`, puis vérification par les EFFETS et non par le registre |

## Ce qui a été posé

| ce qui est mesuré | avant | après |
|---|---|---|
| tables du schéma | 78 | 228 |
| tables portant des lignes | 8 | 99 |
| clefs `state:` sans table | 89 sur 90 | aucune |
| familles du magasin sans migration | trois | aucune |
| registre contre dépôt | écart de vingt | aucun écart |

Vingt migrations, dans l'ordre du métier. Le plan d'abord, parce qu'une ligne y
portait une semaine entière et que c'est là que plusieurs personnes écrivent
ensemble. Puis le matériel et la mise en œuvre, où plusieurs personnes écrivent
le même jour. Puis les justificatifs et les factures, la paie et le bureau, le
carburant et le parc, l'hébergement et le covoiturage, les conversations et les
fichiers, l'administration et le personnel, les projets et la statistique, les
journaux et les audits.

## La règle qui décide du résultat

Donner un nom de table à une clef ne suffit pas. Si la table reçoit une ligne
unique contenant tout le domaine, la collision est seulement déménagée. Une
LIGNE doit être l'unité du métier : un message, une vacation, un mouvement de
matériel, une occupation de chambre, une affectation d'un homme à un jour.

## Les trois familles que l'attribution avait manquées

Le recoupement par FAMILLE, et non par clef, a montré que le cache de
géocodage, celui des itinéraires et le standard d'affichage n'étaient réclamés
par aucune migration. Soixante-cinq lignes sur cent soixante-seize, soit plus du
tiers du magasin. Tous les inventaires de la maison partent des clefs `state:`,
qui sont pourtant minoritaires dans le magasin réel.

## Les fautes trouvées dans le SQL avant qu'il ne passe

Sept, chacune corrigée avec son motif écrit dans le fichier. Une colonne
inventée dans une contrainte. Un index sur une fonction non immuable. Deux
migrations créant la même table sous deux dessins. Une fonction de fenêtre
interdite dans un HAVING. Un changement de type sous une politique de sécurité.
Une requête récursive comparant deux collations. Et cent trente-quatre parcours
qui supposaient qu'un champ du magasin est un tableau, alors que le magasin n'a
aucun schéma.

## Ce que ce dossier ne prouve pas

La lecture de l'app reste sur le magasin : `app_config.read_from` vaut `kv` pour
les huit domaines, sur les deux mondes. Les tables sont la destination de la
migration, pas encore sa source. La marque de divergence est ouverte, et elle
doit le rester tant que la sortie d'usine n'a pas été jouée pour de bon.
