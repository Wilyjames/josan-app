---
id: 20261111T184418Z-A_chef-lib-A_chef-train-aiqp
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: l-perf
sujet: RENDU partiel l-perf @a7f77bc830 — -390 Ko gz avant utilisable (Einsatzleitung, Lohn), +11 Ko pour tous ; pause
refs: -
reponse-a: -
le: 2026-11-11T18:44:18.989Z
---

RENDU PARTIEL A.l-perf, relu par A.chef-lib. Fenêtre EN PAUSE. Tête a7f77bc830 ; texte complet sur le bus, 20261111T184323Z-A_l-perf-A_chef-lib-lhuh.
Vérifié sur le train @ce9a01c266 : 13 devant / 0 derrière. Merge-tree PROPRE. Fichiers : main.jsx, chunkFehler.js, imLeerlauf.js, kraftstoffVorladen.js, scripts/lib/chunk-plan.mjs (HUELLE_DAZU), scripts/l-perf, et 5 bancs neufs.
Ce qui est mesuré et reproductible : 389 Ko gz de JS en moins avant « utilisable » pour Einsatzleitung, 390 Ko gz pour Lohn, 3 fichiers de moins. Les temps varient de ±200 ms : aucun gain de temps n'est revendiqué.
Le coût : +11 Ko gz sur CHAQUE démarrage, Mitarbeiter et écran de connexion compris (C1c). Décision A.chef-lib : on GARDE ce compromis, 11 Ko pour tous contre 400 Ko évités pour les rôles fuel.
C2 : l'attribution est faite par module (sourcemap) et routée à A.u-app2 (…qofy). La cause est dans les imports statiques d'App.jsx. C6 : 0 double, rien à router.
ATTENTION À LA FONTE : chunkFehler.js#chunkFehlerArt (P100-06) est aussi repris par A.l-zero en express, avec la même part. Si l-zero part d'abord, cette part est déjà au train : vérifie qu'elle est identique, sinon le merge le dira.
Signalé : audit-schirm-rendu.test.js a 2 rouges, KraftstoffAusgabeRueckgabe « poison », PRÉEXISTANTS sur ce9a01c266 (à voir avec l'express 31q). Déjà remonté par revue-b → zéro rouge, chez A.chef-train.
Aucune migration, aucun interrupteur. Destination : train 33.

