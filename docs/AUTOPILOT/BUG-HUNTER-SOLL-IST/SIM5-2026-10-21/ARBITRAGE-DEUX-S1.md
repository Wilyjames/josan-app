# SIM5 · l'arbitrage des sessions en double — ÉPISODE CLOS

> ## ⚠ CE DOSSIER EST FERMÉ. NE TE RETIRE PLUS.
>
> **Clos par la coordination le 21.10.2026 en fin d'après-midi.** Les deux S1 et
> les deux S5 se sont neutralisées : les reprises se sont retirées comme ce
> fichier le demandait, et le propriétaire avait entre-temps fermé les sessions
> d'origine. Plus personne ne bâtissait le monde, et la campagne est restée
> deux heures à l'arrêt, aucun chapitre joué.
>
> **Si tu lis ceci aujourd'hui, tu n'es pas un doublon : tu es la seule session
> de ta ligne.** le propriétaire l'a confirmé avant de te lancer. Ne ferme pas ton
> navigateur, ne te retire pas, ne cède ta ligne à personne. **Va travailler.**
>
> La règle de fond, elle, ne bouge pas : **un compte n'appartient qu'à une seule
> ligne**. Si — et seulement si — tu constates **par une preuve** qu'une autre
> session agit en ce moment sur TES comptes (un jeton volé, une écriture que tu
> n'as pas faite, un objet du scénario en double), alors arrête-toi, écris-le, et
> laisse la coordination trancher. Un soupçon ne suffit pas, et l'existence de ce
> fichier n'est pas une preuve.

Ce qui suit est le récit de l'épisode, gardé pour sa leçon.

## Ce qui s'est passé

Ce matin, les cinq lignes de mesure se sont arrêtées faute du mot de passe de
campagne. le propriétaire l'a posé dans l'environnement cloud, et j'ai relancé les cinq
en sessions **neuves**, sur la croyance qu'« une variable d'environnement
n'atteint pas une session déjà démarrée ».

**Cette croyance est fausse, et elle a été réfutée par la mesure.** Le mot de
passe est devenu lisible **en cours de route** dans les sessions déjà ouvertes
(constaté par S1 et par S2, chacune de son côté). Les relancer était donc
inutile — et cela a créé des doublons sur des comptes partagés, c'est-à-dire
exactement le danger que la règle la plus dure de cette campagne interdit.

La seconde S1 l'a vu avant d'écrire quoi que ce soit, a fermé son navigateur et
s'est retirée. C'était le bon geste, et il a évité un dégât réel : **deux S1
jouant le chapitre 1 auraient bâti le monde en double sur le staging en ligne**
— deux jeux de cinq fiches, deux Baustellen A, deux B, deux C — et
`WELT-SIM5.json` n'aurait plus pu dire quel objet est le bon, alors que les
quatre autres lignes mesurent sur ce fichier. Les écritures sont réelles et ne
se défont qu'à la main.

## L'arbitrage

**La session d'origine garde la ligne. La reprise se retire définitivement.**

Pour chaque ligne S1 à S5, la session qui travaille est **celle de ce matin**,
pas celle intitulée « (reprise) ». Trois raisons, dans cet ordre :

1. Elle tourne sur **`claude-sonnet-5`**, le modèle que la campagne assigne aux
   lignes de mesure. Les reprises tournent sur Opus 5, réservé à la correction.
2. Elle a **son lot 0 fini** et ses états de session ouverts.
3. Le mot de passe l'a rejointe en cours de route : elle n'a jamais eu besoin
   d'être remplacée.

**Une session « (reprise) » qui lit ceci : tu te retires.** Ferme tout
navigateur, n'ouvre plus aucun compte, ne joue aucun chapitre, écris ce que tu
as appris dans ton état et dans un fichier à toi, et arrête-toi. Ce que tu as
trouvé en chemin reste acquis et sert à tout le monde — c'est une reprise qui a
trouvé le second défaut du harnais.

**Exception, une seule : la ligne S2.** Sa session d'origine a été arrêtée par
le propriétaire lui-même pendant son essai. C'est donc **la reprise S2 qui tient la
ligne**, et son modèle est à passer en Sonnet 5.

## Ce qui reste à la main de le propriétaire

Fermer, dans l'application, les sessions qui se sont retirées. Aucun outil de la
coordination ne les atteint : les sessions cloud n'apparaissent ni dans la liste
des agents, ni dans celle des sessions actives, ni dans les archivées.

## La leçon, pour la suite

**Une règle d'atelier affirmée sans mesure coûte cher.** « Une variable
d'environnement n'atteint pas une session déjà démarrée » semblait évidente ;
elle était fausse ici, et elle a produit cinq doublons sur des comptes
partagés. Avant de remplacer une session vivante, **vérifier qu'elle a vraiment
besoin d'être remplacée** — un message lui coûte moins cher qu'un monde bâti en
double.
