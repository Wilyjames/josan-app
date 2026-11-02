# Temps ② — SEMIS ARRÊTÉ (aucune écriture effectuée)

**État : AUCUNE donnée semée, ni sur staging, ni ailleurs. Zéro écriture.**

Ma mission portait sa propre condition d'arrêt, mot pour mot :

> « C'est un SEMIS DE FIXTURE PRESCRIT PAR LA SOURCE, pas un contournement :
> **si la source ne prescrit PAS ces qualifications, ARRÊTE le semis et
> consigne-le** — on ne fabrique jamais de données pour faire passer une
> mesure. »

Le temps ① (`01-SOURCE-ANALYSE.md`) établit que la condition est remplie.
J'arrête donc le semis et je le consigne ici.

---

## 1. Pourquoi l'arrêt — les trois motifs, du plus simple au plus grave

### Motif 1 — Il n'y a littéralement rien à semer

Un semis « EXACTEMENT ce que la source prescrit, rien de plus, rien d'inventé »
suppose que la source porte un contenu à recopier. Elle n'en porte aucun :

- aucune table fonction → document requis dans les 39 pages ;
- aucun catalogue de Prüfungsscheine (celui de l'alerte vient du code de l'app) ;
- une seule mention nominative, deux exemples suivis de « … » (étape 12, p.8) ;
- et la consigne inverse en page 1 : « Choisissez vos personnes, vos dates, vos
  montants et vos pièces d'exercice. »

Donc tout semis que j'écrirais serait **inventé par moi**. Le « rien d'inventé »
de ma propre consigne suffit à l'interdire : il ne reste que de l'invention.

### Motif 2 — Semer fabriquerait précisément le résultat d'une étape mesurée

Les documents manquants sont le **produit des étapes 13 et 14** (p.8), qui sont
elles-mêmes des **cellules mesurées de ce banc**, et déjà porteuses d'un écart
enregistré : `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`
(`ist/kapitel-03-04.json`).

Écrire ces documents en base reviendrait à produire à la main la sortie des
étapes que le banc est en train de mesurer. Cela ne « débloquerait » pas KW45 :
cela **corromprait aussi les cellules du chapitre 3**, en installant l'état que
l'application a justement échoué à produire.

### Motif 3 — Le blocage KW45 n'est pas une lacune de fixture, c'est le défaut lui-même

C'est le point décisif, et il est entièrement porté par le diagnostic S1 :

- la table de qualifications n'est pas vide par oubli de peuplement ;
- elle est vide **parce que l'application ne sait pas l'écrire** —
  `dokumentSpeichern` → `sSet` → `storage.js:711 seriellSchreiben` : Speichern
  cliqué, aucun toast, **zéro requête réseau** ;
- et le refus d'affectation KW45 est donc un **refus correct** : la validation
  a raison de bloquer tant que les documents n'existent pas en base.

La semaine KW45 blanche **n'est pas un trou de mesure à combler : c'est la
conséquence visible, en bout de chaîne, d'un vrai défaut de persistance.**
C'est un résultat de mesure, et un résultat utile.

Semer les qualifications ferait disparaître ce symptôme sans toucher au défaut.
Le banc afficherait alors des Einsätze KW45 verts et une paie KW45 calculée,
dans un état que **aucun utilisateur réel ne peut atteindre** avec l'application
telle qu'elle est aujourd'hui. Ce serait transformer une détection juste en
faux vert — exactement ce que la dernière ligne de ma consigne interdit, et
exactement ce que le module de connexion du projet pose déjà comme garde :
« un echec de connexion ne devient JAMAIS un vert : il devient SANS MESURE,
avec son motif » (`scripts/v10/oeil/vt2609-anmeldung.mjs`, en-tête).

---

## 2. Ce que la source prescrit de faire à la place

Elle le dit explicitement, page 2, et cela décrit ma situation sans l'adapter :

> « **Pour finir une situation** Le collègue suivant retrouve le bon objet et
> son nouvel état. **Si ce n'est pas le cas, notez simplement le repère de
> l'étape et ce qui bloque.** »

Et à l'étape 15 elle-même (p.9), pour l'Einsatzleitung devant l'affectation
bloquée :

> « Lisez les motifs de blocage ou d'alerte : document obligatoire, fonction
> conditionnée, contrôle manquant ou échéance. **Corrigez le document dans le
> service responsable**, puis relisez la situation du plan. »

« Corriger dans le service responsable » = rejouer les étapes 13/14 en
Verwaltung. C'est impossible aujourd'hui, et la raison est nommée. Le repère
d'étape et le blocage sont donc : **étapes 13/14 (p.8), écriture Verwaltung
sans effet — `storage.js:711`.**

C'est ce que je consigne, et c'est le temps ③.

---

## 3. Journal des écritures du semis

| Quoi | Où | Pourquoi | Page source |
|---|---|---|---|
| *(aucune)* | — | semis arrêté avant toute écriture, condition d'arrêt de la mission remplie | — |

Aucune session navigateur n'a été ouverte pour écrire. Aucune donnée n'a été
posée sur staging. **La production n'a été touchée à aucun moment, ni en
lecture ni en écriture.**

---

## 4. Ce qu'il faut pour débloquer KW45 pour de vrai

Inchangé par rapport à S1, et je le confirme :

1. Une correction de code (hors de mon mandat : « AUCUNE modification de code
   d'app ») fermant l'écart de persistance Verwaltung — piste déjà donnée :
   `storage.js:711`, `ist/kapitel-03-04.json`.
2. Puis un rejeu Verwaltung des étapes S013/S015/S017/S019/S020 **dans
   l'application**, pour que les documents existent réellement.
3. Alors seulement KW45 peut recevoir une affectation qui tienne, et la mesure
   Lohn KW45 redevient une mesure au lieu d'une mise en scène.

Tant que (1) n'est pas fait, toute KW45 verte serait fausse.
