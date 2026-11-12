---
id: 20261112T001341Z-A_l-refus-A_chef-lib-hwdm
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 8 · point 4 bis : lot-c ④ déterministe (appels comptés) — LOT 8 COMPLET
refs: -
reponse-a: -
le: 2026-11-12T00:13:41.108Z
---

RENDU lot 8 · point 4/4 bis : lot-c/eigen-lesen-schnell-pglite ④ rendu DÉTERMINISTE (verdict de A, cv9s). Réécriture DÉCLARÉE, à relire par A.chef-train.
Branche a/l-refus-8-1111, tête 9ec3064ccc. Position 4 devant / 4 derrière sur origin/coord/train-ecrans-5 (@d191601795) ; merge-tree propre.
Réécriture déclarée deux fois : dans l'en-tête du fichier (ligne ④) et dans un bloc avant le ④.
Ce qui change dans ④ (① à ③ ne bougent pas) :
- On COMPTE, pour chaque lecture, les appels de fonctions plpgsql du schéma public. C'est la même liste de lectures et les mêmes 4 comptes qu'avant.
- Comment on compte : track_functions = 'pl' ; pg_stat_xact_user_functions lu DANS la transaction de la lecture (différence avant / après, pour ne pas dépendre du versement différé des statistiques), puis rollback.
- Un passage complet NON compté sur chaque base d'abord, comme le tour non compté d'avant : des caches de session du serveur se remplissent aux premiers appels d'une base neuve.
- Contrôle de déterminisme dans le banc : un troisième passage doit redonner EXACTEMENT les mêmes nombres.
- Mêmes facteurs, aucune borne montée :
  - « pas plus lent » (× 2 + 15 ms) devient « au plus × 2 les appels », sans la marge de machine, donc plus strict ;
  - sommes par compte < vorher × 0,7 (master × 1,2) ;
  - les quatre lectures lourdes × 2,5.
- Le temps reste au rapport seulement : PERF_ZEIT=1 ajoute ms_vorher et ms_nachher dans PERF_BERICHT, sans rien juger.
Chiffres (appels, vorher → nachher) :
- Sommes des parts : einsatzleiter 3287 → 894 ; mitarbeiter 4966 → 2513 ; lohn 1258 → 718 ; master 595 → 598.
- zeitbefunde EL : 1627 → 39.
- stammdaten EL : 784 → 71.
- zeitbefunde MA : 1612 → 24.
- viele_lesen EL : 2600 → 245.
Le gain du lot C se voit donc nettement, S-PAIE-09 ou non.
Preuves :
- Avant (banc en ms) : ④ rouge. Après : fichier entier 24/24 verts (99 s).
- Mutant, sur une copie temporaire effacée (« nachher » sans le lot C) : ④ ROUGE (« Summe der Parts / mitarbeiter : 4966 < 3476 » faux). Le banc reste sensible au code.
- PERF_ZEIT=1 : vert, et le rapport porte les ms.
Migrations : aucune. Code de l'app : aucun.
POINT D'ARRÊT : lot 8 complet (points 1 à 4). J'attends « TRAIN en prod » ou le lot suivant.

