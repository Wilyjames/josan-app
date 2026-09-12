# Les comptes sans lien vers une fiche de salarié (12.09.2026)

> Mesuré sur la base de TEST, en lecture seule, pour lever une question posée
> par l'autre fenêtre avant de lancer le remplissage des tables : ses
> vingt-quatre comptes sans lien sont-ils des postes de bureau, qui n'ont pas à
> en avoir, ou de vrais salariés orphelins ?

## La réponse

Les vingt-quatre sont **tous** des postes de bureau. Pas un seul ne porte le
rôle de salarié.

| rôle | comptes sans lien |
|---|---|
| LN-Management | 4 |
| Materialwirtschaft | 3 |
| Lohnbuchhaltung, Verwaltung, Einsatzleitung, Geschäftsführung, Teamleiter | 2 chacun |
| Projektmanager, Statistiker, Kraftstoff, Unterkunft, Fahrgemeinschaft, Fuhrpark, Administrator | 1 chacun |

Un poste de bureau n'a aucune fiche de salarié à rejoindre. Leur absence de lien
n'est donc pas un manque à combler, et leur en fabriquer un rattacherait des
gens au hasard.

## L'état réel du lien

| ce qui est compté | valeur |
|---|---|
| comptes au total | 45 |
| comptes portant un identifiant de salarié | 21 |
| comptes déjà reliés à une fiche | 18 |
| comptes sans identifiant, donc de bureau | 24 |
| salariés portant un identifiant mais pas de lien | 3 |

## Les trois qui restent, et pourquoi le remplissage ne doit pas les relier

Un salarié est identifié par un slug de son nom, comme
`alain-pierre-nguemnang`. Les dix-huit comptes reliés portent exactement cette
forme. Les trois autres portent autre chose :

| identifiant porté | rôle | fiche correspondante |
|---|---|---|
| `1` | administrator | aucune |
| `6so0i53` | mitarbeiter | aucune |
| `w3a8s42` | mitarbeiter | aucune |

Les deux derniers sont de l'ancien format aléatoire, celui d'avant la
convention du slug. Ce sont des comptes d'un monde antérieur dont la fiche
n'existe plus sous cet identifiant. Les trois sont marqués actifs mais n'ont
jamais été vus, et ne portent aucun nom.

Le remplissage ne peut pas les relier, et il ne doit pas : on ne rattache pas
quelqu'un à une fiche qu'on ne trouve pas. Ce serait irrattrapable le jour où la
paie s'en sert.

## Ce qui reste à trancher, et par qui

Trois comptes actifs, jamais vus, sans nom, avec un identifiant mort. Les
laisser ainsi ne casse rien aujourd'hui. Les supprimer est une décision qui
appartient au patron de l'entreprise, pas à un informaticien : un compte
supprimé emporte son historique.
