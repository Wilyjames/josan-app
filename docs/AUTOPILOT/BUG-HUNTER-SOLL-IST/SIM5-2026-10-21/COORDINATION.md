# SIM5 · le journal de la coordination

Ce fichier appartient à la **fenêtre de coordination** (le poste de Wilfrid).
Aucune ligne de mesure ni de correction n'y écrit : chacune tient son
`RUN/etat/<ligne>.json`, et S1 seule tient `RUN/STATE.json`. Un fichier, un
écrivain — c'est la règle qui nous évite les conflits.

## Qui coordonne, et la leçon des deux fenêtres

**Une seule fenêtre coordonne SIM5 : la session `[338caa]`**, sur le poste de
Wilfrid. Il y en a eu deux pendant une heure, portant le même titre, et la
fenêtre qui déploie ne savait pas à laquelle écrire. La seconde s'est retirée en
rendant des comptes — elle n'écrit plus sous ce dossier, ne pousse plus sur
`sim5/kampagne`, ne lance ni n'arrête aucune ligne — puis Wilfrid l'a fermée.

⚠ **Les deux fenêtres se souvenaient sincèrement d'avoir fait les mêmes gestes.**
La seconde était très probablement un fork de la première : un fork hérite du
transcript entier, donc il se rappelle avoir posé le worktree et écrit les
consignes. Aucune des deux ne mentait.

**La règle qui en sort : le dépôt tranche, pas la mémoire d'une session.** Si
une fenêtre affirme « j'ai déjà fait X », on le vérifie par `git log` avant de
le croire — le sien comme le nôtre.

Et la seconde a nommé le vrai danger mieux que moi : **le risque n'est pas que
l'une garde la ligne, c'est que les deux la lâchent.** C'est exactement ce qui
est arrivé aux lignes S1 et S5 cet après-midi, chacune se retirant poliment
devant l'autre jusqu'à ce que plus personne ne bâtisse le monde.

## La cible, et le code que l'écran sert vraiment

| | |
|---|---|
| Branche de campagne | `sim5/kampagne` |
| Base | `origin/bugs947/integration` |
| Build servi par les DEUX mondes | `index-C4T0R-zg.js` = `263e32aa0` (clause 553), basculé le 21.10 à 11 h 24 |

⚠ La campagne partait de `185da26c5` et aurait lu `funktionen.js` et `woche.js`
d'avant la clause 553 pendant que l'écran servait autre chose. **Un instrument en
retard mesure un autre programme.** Recalé par fusion le 21.10 vers 12 h 15 :
`src` est désormais identique au code déployé.

**À refaire après chaque bascule de la fenêtre voisine.** Et chaque fichier de
mesure porte son `build_servi`, lu sur la page : un chapitre qui enjambe une
bascule se rejoue.

## L'accord avec la fenêtre voisine

« Planification matériel et infos schicht » (`local_5fc41fb8`) tient les
déploiements du jour. Deux bascules déjà faites le 21.10 : 05 h 51
(`185da26c5`, clause 552) et 11 h 24 (`263e32aa0`, clause 553 — le renommage du
sigle faisait relire « geändert » les confirmations Helfer).

Accord passé vers 12 h 20 :

- Elle bascule **une seule fois**, d'ici environ 1 h 15, pour le lot du statut
  du matériel dans la Schicht du Mitarbeiter.
- Elle m'écrit **avant** : la minute prévue, le commit, le nom du nouvel
  `index-*.js`, les fichiers touchés. Et **après** : l'heure à la seconde.
- Fichiers qu'elle prend : `src/lib/planNachricht.js`, `src/lib/planBild.js`,
  `src/components/MaSchichtInfo.jsx`, une ou deux lignes d'`App.jsx` en
  remplacement, `UnbestaetigtBoard.jsx`, un banc neuf. **Aucune ligne SIM5 n'y
  touche** : nos correcteurs sont à l'arrêt volontaire.
- Je n'ai rien à embarquer et aucune bascule prévue. Avant tout déploiement de
  ma part, je la préviens et j'attends sa réponse : deux `deploy:beide` croisés
  écrasent l'un des deux.

⚠ **Je ne peux pas mettre mes propres sessions de mesure en pause.** Les
sessions cloud n'apparaissent ni dans la liste des agents ni dans celle des
sessions ; `SendMessage`, `stop` et `archive` ne les atteignent pas. La bascule
se verra donc dans les données (`build_servi`) au lieu d'être évitée.

## Les décisions de la coordination

**21.10 ~12 h 30 — l'essai de fumée se joue par ligne, sur ses propres comptes.**
`PERIMETRES-SIM5.md` demandait à S1 les quinze profils alors que son tableau ne
lui en attribue que cinq. S1 a vu la contradiction après avoir touché dix
comptes et s'est arrêtée : le bon geste, et la faute était dans mon fichier.
Corrigé à la source. Deux comptes ont pu subir une collision de jeton vers
11 h 45 - 11 h 54 UTC (`kraftstoff`, `unterkunft`).

**21.10 ~12 h — les correcteurs attendent.** Ordre de Wilfrid : « les opus ne
commencent le travail que quand il va falloir corriger ». Les briefs de O1 à O4,
écrits avant cet ordre, demandaient une relecture statique : retirés nommément
dans `CONSIGNES-SIM5.md`, et O2 l'a lu et s'y est conformée.

## Ce qui attend la main de Wilfrid

- **Fermer les cinq anciennes sessions de mesure**, bloquées ce matin faute du
  mot de passe et remplacées par les cinq `(reprise)`. Je ne peux pas les
  atteindre d'ici.

## Ce que Wilfrid a déjà tranché

**Le modèle LNW — 21.10 vers 12 h 40, lecture (b).** « Un seul client, un seul
type de LNW, et le scan papier de B comme choix manuel à l'envoi. » Écrit au
point 0 bis de `CONSIGNES-SIM5.md`, que les douze lignes lisent en premier. Le
type qui ne diverge pas par chantier n'est donc pas un écart ; en revanche, un
envoi qui n'offrirait aucun moyen de refuser le gabarit et de déposer un scan en
est un, et c'est précisément ce que la décision met à l'épreuve.

## Constats ouverts, hérités des lignes

- `p-rolle-einsatzleiter` refuse la connexion de façon reproductible, cause non
  distinguée par le bandeau. Compte de S1, sans effet sur les chapitres 1 et 2,
  à reprendre au chapitre 3.
- Deux `SOLL_TO_DECIDE` au gel des paramètres (`RUN/SOLL-ABGLEICH.md`) : le
  modèle LNW ci-dessus, et l'effet qui en découle sur la Rentabilität.
