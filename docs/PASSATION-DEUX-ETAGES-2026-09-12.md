# Passation : la maison vit désormais à deux étages (12.09.2026)

Ce document dit l'état exact des deux mondes à la fin de la journée, ce qui a
été prouvé et comment, ce qui reste, et les trois pièges qu'il ne faut pas
refaire. Il est écrit pour que personne n'ait à redemander.

## 1. L'état mesuré, des deux côtés

| ce qui est compté | monde de test | production |
|---|---|---|
| lignes du magasin | 176 | 33 |
| tables du schéma | 228 | inchangé |
| tables portant des lignes | 99 | inchangé |
| lignes de saisie dans les tables | 1 005 | aucune |
| migrations au registre | 94 | 66 |
| marque de divergence | ouverte | sans objet |

Le drapeau de lecture vaut `kv` pour les huit domaines, sur les deux mondes.
L'app lit donc toujours le magasin. Les tables sont la destination de la
migration, pas encore sa source.

## 2. Ce qui est passé en production, et rien d'autre

Trois migrations de sécurité, appliquées par le propriétaire lui-même et vérifiées par
leurs effets.

La première ferme le contournement du verrou de la paie par le préfixe du monde
de démonstration. La deuxième retire l'exécution des trente fonctions de service
aux comptes connectés. La troisième pose la sécurité au niveau des lignes sur
les deux tables de l'audit et retire les droits qui y étaient revenus.

Les vingt migrations de tables restent sur le monde de test, par construction.

## 3. Ce qui a été prouvé, et comment

La preuve a été faite depuis le navigateur, dans l'app, sous deux comptes
ordinaires, la paie et un salarié. Elle est rejouable :

    JOSAN_V10_SCHIRM_RAPPORT=RZ-ZWEI-ETAGEN.json
    node scripts/v10/schirm/schirm.mjs --url <staging>
      --profil C:\Users\wilfr\JosanV10\profil-vt2609-lohn --profilname lohn
      --filtre rz-zwei-etagen-beweis

Pourquoi depuis le navigateur et non depuis une console SQL : une lecture par le
poste de commande passe par une clef de service qui ignore les droits. Elle ne
dit donc rien de ce qu'un utilisateur peut faire. La seule mesure qui vaut se
prend avec la clef publique que le navigateur porte déjà.

Ce qui en sort, seize assertions vertes sur les deux profils. Les cinq portes
fermées répondent toutes 42501, défaut de droit : la paie et le dossier du
personnel par la fonction de service qui les rendait à n'importe qui le matin
même, les deux tables de l'audit, et la fonction qui livrait le plan des lieux
sans demander de compte. Et le semis se voit : l'écran de réception de la
Disposition montre les conversations semées avec leur marque lisible.

## 4. Le semis est encore au sol, et c'est voulu

Quatre-vingt-dix clefs, listées dans `docs/AUTOPILOT/V10/SEMIS-213-CLEFS.txt`,
tenues par le manifeste `docs/AUTOPILOT/V10/SEMIS-213-MANIFESTE.json`.

Elles ne sont pas des résidus de campagne. Elles restent parce que la
vérification des tables, qui vient ensuite, a besoin d'elles : ce sont elles qui
ont été déversées dans les tables, et les effacer maintenant retirerait la
matière de cette vérification.

L'effacement se fait ensuite, en une commande, et le sol se recompte :

    node scripts/v10/tmp/rz-semis.mjs effacer staging

Le sol portait 86 lignes avant le semis, empreinte
`ade2f14f4572f99b2d6d59fd7e56917a`. C'est elle qui devra revenir. L'aller-retour
a déjà été prouvé sur une clef témoin.

Attention, un effacement complet demande DEUX gestes et non un : les
quatre-vingt-dix clefs du magasin, et les mille cinq lignes déversées dans les
tables. Le second passe par la sortie d'usine, qui atteint désormais les tables.

## 5. Les trois pièges de la journée, pour qu'ils ne se refassent pas

### Le mot `cascade`

`truncate a, b, c cascade` ne suit pas les règles de suppression : il vide aussi
toute table qui pointe vers l'ensemble, sans regarder sa classe. Vingt-cinq
tables pointent vers celle des fichiers, dont les comptes, les papiers du
personnel et les sauvegardes elles-mêmes. Le piège est facile parce que le
serveur refuse un vidage simple et que son message suggère d'ajouter ce mot.

### Une fonction de service est un droit

PostgreSQL accorde l'exécution à PUBLIC par défaut, et l'API expose tout le
schéma en appel distant. Trente fonctions posées le matin étaient appelables par
n'importe quel compte connecté, dont une qui rendait la paie entière. Personne
ne l'aurait vu : les 225 tables avaient toutes leur sécurité, 219 avaient une
politique, et l'on ne compte pas les fonctions comme un droit.

### Le piège du navigateur, trois fois dans la journée

La sauvegarde, la sortie d'usine et la suppression d'un chantier partent toutes
d'un écran, donc d'une session ordinaire. Une fonction fermée au rôle de service
seul donne un geste qui échoue au milieu, ou qui ment dans son compte rendu. Le
patron de la maison est autre : la fonction est ouverte et refuse elle-même qui
ne porte pas le droit.

## 6. Ce qui reste

La vérification des tables domaine par domaine, qui compare ce que l'app écrit
dans le magasin à ce que la table porte. Un avertissement pour qui l'écrira :
les clefs étrangères vers les chantiers sont presque toutes vides. Les reprises
ont déversé le nom et la clef composée, jamais l'identifiant. Une sonde qui juge
une table alimentée en comptant ses liens conclura à tort qu'elle est vide.

Ensuite les rouges du test sur le monde de test, puis la production.

Et une dette de mesure, qui n'est pas une dérive : la liste de référence de la
garde des migrations s'arrête au 4 septembre. Elle accuse donc une dérive des
droits qui n'en est pas une, faute de pouvoir expliquer l'empreinte par les
migrations nouvelles tant qu'une autre plainte est pendante.
