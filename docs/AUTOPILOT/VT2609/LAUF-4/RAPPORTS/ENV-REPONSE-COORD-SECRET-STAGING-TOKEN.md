# RÉPONSE À LA COORDINATRICE — `SUPABASE_ACCESS_TOKEN` (staging)

Lot ENV, 15.10.2026 14h27 CEST. Reprise sur nouvelle demande de la
coordination (l'arrêt précédent prévoyait explicitement cette exception).

## CE QUE JE NE PEUX PAS FAIRE, ET POURQUOI CE N'EST PAS UN REFUS DE GARDE

**Je ne pose pas `SUPABASE_ACCESS_TOKEN`, et ce n'est pas qu'un classifieur
me l'ait refusé — je n'ai AUCUN outil qui écrit un secret d'environnement.**
Mesuré en relisant la documentation de l'outil d'environnement (pas de
mémoire) : poser un secret cloud se fait dans les réglages de
l'environnement (le menu d'environnement cloud dans la barre de titre de
la session, puis « Edit »), sous Network secrets / comme variable
d'environnement — **c'est un geste de Wilfrid (ou de qui a accès à ces
réglages), jamais un appel d'outil que je possède.** Je ne l'ai donc ni
posé, ni tenté, ni cherché à en dériver, deviner ou lire la valeur nulle
part — je n'ai même pas de case où l'écrire.

**Ce que je recommande que Wilfrid pose, pour qu'il n'y ait pas
d'ambiguïté au moment du geste** : un secret nommé exactement
`SUPABASE_ACCESS_TOKEN`, valeur = le jeton de GESTION Supabase (celui de
`api.supabase.com/v1/projects/{ref}/database/query`), **jamais** la valeur
déjà posée sous `VITE_SUPABASE_KEY_STAGING` (qui est la clef REST de
l'app, un objet différent) — et seulement dans l'environnement ci-dessous,
jamais dans son homonyme.

## LE FAIT D'ATELIER DEMANDÉ : CONFIRMÉ, NOIR SUR BLANC

Relu dans la documentation de l'outil d'environnement (pas de mémoire) :
**« They add it in the environment's settings […]. A new session picks it
up. »** Ça confirme exactement ce que tu avais en mémoire : un secret
d'environnement est lu à l'ouverture du conteneur, **une session déjà
ouverte au moment où il est posé ne le voit jamais**, il faut une fenêtre
neuve. Le risque que tu nommais est donc réel et déjà écrit ici en toutes
lettres : « le jeton n'est pas posé » et « ma fenêtre est antérieure à sa
pose » sont deux diagnostics différents, et seule une fenêtre neuve
ouverte APRÈS la pose peut trancher entre les deux.

## L'ENVIRONNEMENT : LEQUEL, MESURÉ, PAS SUPPOSÉ

Cette fenêtre (ENV, celle qui écrit cette réponse) tourne dans
**`env_016GN4d5dXKrQiXHn5a19NjY`** — confirmé par l'outil qui décrit ma
propre session, pas deviné. C'est exactement celui que tu dates du
15.10 à 00h08 — **pas** l'homonyme `env_01Tqc6H8tnR95GhQec5gNRbs` du
24.09. Pose dans celui-ci.

## CE QUE JE N'AI PAS FAIT, POUR LA MÊME RAISON QUE CE QUE TU DEMANDAIS DE NE PAS FAIRE

Je n'ai lancé `schnappschuss.mjs` sous aucune forme, ni `--welt staging`,
ni a fortiori `--werte` — ni avant cette demande, ni pour « vérifier que
le jeton marche » (de toute façon je n'ai pas de jeton à vérifier, je ne
l'ai jamais eu). Rien n'a changé sur le dépôt pour cette demande : c'est
une réponse, pas un geste de code.

## CE QUI RESTE À FAIRE, ET PAR QUI

1. Wilfrid pose `SUPABASE_ACCESS_TOKEN` (jeton de gestion, staging
   seulement) dans `env_016GN4d5dXKrQiXHn5a19NjY`, via les réglages de
   l'environnement.
2. Une fenêtre NEUVE, ouverte après cette pose, confirme la présence (nom
   seulement, comme toujours) — je peux le faire si on me le redemande
   dans une fenêtre rouverte après la pose ; cette fenêtre-ci, ouverte
   avant, ne pourra jamais le confirmer même si la pose réussit.
3. Seulement alors, `schnappschuss.mjs --welt staging` (jamais `--werte`)
   revient à qui a la porte de la phase E — pas à ce lot.

---
Rien n'est deviné ni affirmé sans sa source ; ce qui est confirmé l'est
par relecture de la documentation ou par l'outil qui décrit cette session
elle-même.
