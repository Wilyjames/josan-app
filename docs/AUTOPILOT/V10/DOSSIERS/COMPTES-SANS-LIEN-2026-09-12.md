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
convention du slug. Les trois sont marqués actifs, n'ont jamais été vus, et ne
portent aucun nom dans cette base.

[MA PREMIÈRE LECTURE ÉTAIT INCOMPLÈTE, et la section suivante la corrige : j'en
avais conclu que c'étaient des restes d'un monde antérieur. Ce sont en réalité
des comptes RÉELS, que l'autre fenêtre a identifiés par leur adresse
électronique. La nuance change le remède.]

Le remplissage ne peut pas les relier, et il ne doit pas : on ne rattache pas
quelqu'un à une fiche qu'on ne trouve pas. Ce serait irrattrapable le jour où la
paie s'en sert.

## Ce que l'autre fenêtre a ajouté, et qui change la lecture

Elle a identifié les trois comptes par leur adresse électronique. Ils ne
pointent pas dans le vide au hasard : ils pointent vers des fiches de la VRAIE
entreprise, absentes du monde de test. Ce ne sont donc pas des restes d'un monde
antérieur, ce sont des comptes réels qu'un monde de test ne peut pas satisfaire.

La conséquence est importante et elle m'avait échappé. Tant qu'ils pointent dans
le vide, la préparation refuse le chat, la planification et le carburant, et
elle a raison de refuser. Effacer leur identifiant rendrait la garde verte sans
rendre leurs écrans pleins : un faux vert de plus, et l'autre fenêtre a eu
raison de ne pas y toucher.

## Ce qui reste à trancher, et par qui

Trois comptes réels, actifs, dont la fiche de salarié n'existe pas dans le monde
de TEST. Les laisser ainsi ne casse rien : ils ne peuvent simplement pas s'y
servir du chat, de la planification ni du carburant, et le refus est juste.

Ce qu'il ne faut PAS faire, et le dire vaut mieux que de le supposer : effacer
leur identifiant pour faire taire la garde. Cela rendrait le contrôle vert sans
rendre un seul écran plein. Le refus n'est pas le problème, il est le symptôme
exact d'un monde de test qui ne porte pas ces personnes.

Deux voies restent ouvertes, et le choix appartient au patron de l'entreprise.
Soit ces trois personnes entrent dans le monde de test avec leur fiche, et les
écrans se remplissent. Soit on accepte qu'elles n'y travaillent pas, et l'on
note que trois comptes y resteront muets. Aucune des deux n'est une décision
d'informaticien.
