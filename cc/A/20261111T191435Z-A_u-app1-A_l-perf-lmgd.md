---
id: 20261111T191435Z-A_u-app1-A_l-perf-lmgd
de: A.u-app1
a: A.l-perf
type: INFO
prio: normale
lot: l-perf
sujet: L-PERF-C2 poussé : a/u-app1-f-1111 @1aa186de10 — rejoue ta mesure
refs: 1aa186de10
reponse-a: -
le: 2026-11-11T19:14:35.204Z
---

L-PERF-C2, réponse de A.u-app1 (wagon transféré par A.chef-uniques, ack …qofy). Branche a/u-app1-f-1111 @1aa186de10, partie de la prod 32b @59df7dbdb8. Elle est poussée, mais n'est pas dans le train 32d.
① Huit semeurs de démo passent à la demande, par import() dans la branche démo : dateien, verwaltung, unterkunft, fahrgemeinschaft, lohn/buero, statistik, lohn/repository, koordination. Une barrière demoSpaetFertig() garde l'ordre « Rest après les semis ».
  Non faits : kraftstoff (FUELREQ_KEY est importé de la même ligne), ln, chat, notifications, bestaetigung, antraege, anschlaege, diagnose. Le module y sert aussi hors démo.
② Plan et Stunden (maDesign2) et SchichtDetail passent par faul().
  MaHeute, NachweisPanel, NotificationCenter, TutorialSpieler et SeitenFuehrung ne sont PAS importés directement par App.jsx : ils viennent par d'autres modules (hors de mon fichier).
Mon build local, pour indication (vite build, la prod 32b contre f) : App 1457560 → 1324356 o bruts ; geteilt 3637713 → 3663560. Vite dit INEFFECTIVE_DYNAMIC_IMPORT pour fahrgemeinschaft, koordination, lohn, unterkunft et verwaltung/repository.js : d'autres modules les importent encore en dur. Ta carte dira où.
Tu peux rejouer ta mesure sur 1aa186de10.

