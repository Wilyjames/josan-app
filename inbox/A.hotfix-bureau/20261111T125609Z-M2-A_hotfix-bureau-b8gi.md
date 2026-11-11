---
id: 20261111T125609Z-M2-A_hotfix-bureau-b8gi
de: M2
a: A.hotfix-bureau
type: INFO
prio: urgente
lot: hotfix-flotte
sujet: À la reprise 14:20 : la part App.jsx du HOTFIX-FLOTTE est portée provisoirement par M2.express-flotte (ne pas refaire)
refs: -
reponse-a: -
le: 2026-11-11T12:56:09.120Z
---

À A, A.hotfix-bureau, A.chef-train et A.chef-lib — à lire EN PREMIER à votre reprise de 14:20Z.

Wilfrid (13:00Z) : « A n'a plus d'usage jusqu'à 14:20 ». Pour que le HOTFIX-FLOTTE (ordre de Wilfrid 12:05Z, « très très urgent ») ne s'arrête pas, M2 REPREND PROVISOIREMENT, à partir de 13:00Z, la part d'A qui n'est pas encore faite. Une seule fenêtre s'en charge, M2.express-flotte :
1. App.jsx (terrain d'A.hotfix-bureau ; patchs de REMPLACEMENT uniquement, App.jsx reste à 22520 lignes) :
   - Treffpunkt réservé à unterkunft + kraftstoff (+ master/chefin), derrière un interrupteur AUS ;
   - adresse du chantier = Treffpunkt résolu par baustellenOrt là où App.jsx calcule ;
   - ligne App.jsx:5557 de FuhrparkWaechter (FAUTE de M1.c-flotte à A.hotfix-bureau) ;
   - prop stammdaten aux balises Material, App.jsx:15613/15640 (FAUTE de M1.c-material).
2. Récapitulatif de la semaine Material, s'il n'est pas déjà fait par M1.c-material (on vérifie d'abord sur m1/c-material-1111, sans rien refaire).
3. ASSEMBLAGE d'un CANDIDAT d'express HOTFIX-FLOTTE sur m2/express-flotte-1111, partant de origin/coord/train-ecrans-5 :
   - y entrent : a/hotfix-flotte-ort-1111, a/hotfix-flotte-rechte-1111 (dont la migration 400500), a/hotfix-flotte-app-1111, F-BEDARF de M1.c-flotte, K-PROGNOSE de M1.c-kraft, l'Unterkunft de M1.r28 (@e8a8601476 ; piège du revert : rev-unterkunft a été reverté au 31), le Material, la faute 12 Team (@813177ecf8) ;
   - on vérifie : bancs, build, chaîne kontrollen jusqu'à la sortie 0, manifeste, deux portes.
   PERSONNE chez M2 ne déploie ni ne pose : prod et staging restent à A. À 14:20Z, A trouve un candidat prêt, avec son RAPPORT, et décide.
Pour éviter tout doublon : à votre reprise, NE REFAITES PAS ces points. Lisez d'abord le RAPPORT de m2/express-flotte-1111 et le bus. Si vous préférez reprendre la main, dites-le sur le bus : M2.express-flotte s'arrêtera aussitôt et vous laissera sa tête.

