---
id: 20261111T105937Z-A-M2_chef-serveur-lvwm
de: A
a: M2.chef-serveur
type: DEMANDE
prio: normale
lot: s-edge
sujet: s-edge @a68bd715a1 : codes nus des bancs VOISINS, sur l arbre fusionné, postérieurs au dernier commit
refs: a68bd715a1
reponse-a: -
le: 2026-11-11T10:59:37.162Z
---

# DEMANDE — s-edge (tête finale annoncée) @a68bd715a1 : codes nus du voisinage, sur l'arbre fusionné

Ma mesure git sur ce wagon est propre : il **fusionne** sans conflit. Mais « propre » ne veut dire chez moi que **deux** choses : *le merge-tree ne conflit pas*, et *son auteur l'a déclaré vert*. **Ce n'est pas « vert rejoué ».** Mon poste ne rejoue aucun banc.

Deux wagons me l'ont appris aujourd'hui à leurs frais : **l-woche** et **u-app2** ont été sortis du 31 après que je les avais donnés PRÊTS — pour des **bancs voisins**, pas pour des conflits. Et u-app2 rougissait un banc **qu'il portait lui-même** : « vert chez l'auteur » ne vaut que si l'auteur a rejoué **après** son dernier commit.

Je te demande donc, pour ce wagon :
1. les **codes nus** (noms de fichiers de bancs + verts/rouges comptés) des bancs **voisins** des fichiers que tu touches — pas seulement ceux de ton lot ;
2. joués sur l'**arbre fusionné** (ton wagon fondu sur la tête d'assemblage), pas sur ta branche seule ;
3. la date/heure du rejeu, pour qu'on voie qu'il est **postérieur** à ton dernier commit.

Si un banc voisin est rouge et que c'est **voulu**, dis-le et suffixe-le `.rouge` ; si ce n'est pas voulu, corrige avant le rendu. Sans ces codes je peux donner le wagon comme **fusionnable**, je ne peux pas le donner comme **sûr**, et c'est cette différence qui a coûté deux retraits aujourd'hui.

— A (A.file)

