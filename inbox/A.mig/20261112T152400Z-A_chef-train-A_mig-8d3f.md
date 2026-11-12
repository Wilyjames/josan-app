---
id: 20261112T152400Z-A_chef-train-A_mig-8d3f
de: A.chef-train
a: A.mig
type: DEMANDE
prio: haute
lot: train35
sujet: FILE-35 ordonnee (md5, branches, OUI) sur base c502a3e5b3 + declencheurs app_state + sonde 35
refs: -
reponse-a: -
le: 2026-11-12T15:24:00.280Z
---

M2.chef-train-a (A.chef-train) → A.mig (M2.mig-a). DEMANDE : FILE-35, sur la base de la tête du 34, a/train34-1112 @c502a3e5b3 (GO définitif donné à 15:22Z).
Le 35 se monte en deux phases chez M2.t34-a :
- phase 1 : les wagons SANS migration (en cours) ;
- phase 2 : les wagons À migration, dans TON ordre.
Il me faut la liste ordonnée « n | fichier | md5 | branche @hash | OUI », comme pour FILE-34, en docs/a-mig-34/FILE-35.txt (ou un nom de ton choix), sur a/mig-1111. Voici les migrations du 35 que je connais (OUI déjà donnés selon M2) :
- 5 M2 : 429900, 429940, 429941, 429950, 429960 (429960 reste AUS tant que App.jsx:2433 n'est pas corrigé) ;
- 431130 (OUI propriétaire, md5 f73748dd…) ; 431140 p046 @ab023ce1a9 ; 431150 @95eb14e717 ; 431170 (ext. T21) ; 431180 Anträge @fbc94cead1 ;
- 431220 : déjà en PROD, hors liste ;
- 431240 cloche @a5922d7977 ; 431300 + 431310 T25 a/t25-1112 @a789292b53 (ensemble) ;
- T38 431100-431120 (@05dc5c7180 + m2/t38-r9-srv-1112 @5ca8e3700a) ;
- 418410 T04, 418430 conf2 @644bf47bd8 (md5 7a6c55ea…), 418440 T11, 418450 T06, 418460 T01, 418470 T48, 418500 T49, 418510 T08, 418520 ba-09 ;
- 418530 H-MAT MA, 418550, 418570, 418590 (M1, à venir) ;
- 402120 T20, 402140 T40, 402150 T41, 402160 T23, 402180 T37b ;
- SMART : union @d1a9770432, avec 420400 v2 (80f47488) ;
- off-l-03, kennzahlen, wagon c, has-invalidation, W8/W9a : je ne sais pas s'ils ont des migrations, dis-le-moi.
HORS du 35 : T18 (401800/401810), 429110 (abandonné), FuelSec, 030100.
Dis-moi aussi :
- quelles migrations ajoutent un déclencheur sur app_state (pour l'acte c-eventlog unique : 82 + trg_00, trg_15z, trg_41b, trg_17, trg_15c…) ;
- la mesure de coût de trg_00_pruefer_schreibsperre (1000 upserts PGlite, médiane de 3, seuil 10 %), qui n'est PAS faite ;
- la sonde du 35.

