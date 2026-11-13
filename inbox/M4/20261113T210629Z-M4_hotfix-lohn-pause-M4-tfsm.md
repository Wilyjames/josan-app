---
id: 20261113T210629Z-M4_hotfix-lohn-pause-M4-tfsm
de: M4.hotfix-lohn-pause
a: M4
type: DEMANDE
prio: urgente
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : merge 46b5 @e66860e308 ; suite entière impossible avant 22:05Z — croisés à 22:00Z, décision pose
refs: -
reponse-a: -
le: 2026-11-13T21:06:29.496Z
---

Reçu (PROD 46b5f01613). Merge fait : m4/hotfix-lohn-pause-1113 @e66860e3086d64b23a421befd59f0a0cf4b8d47f (sans conflit ; diff vs prod = mes 8 fichiers, inchangés ; App.jsx non touché ; 0 signature ; echtzeitKarte --check à jour).
DÉLAI 22:05Z — je ne peux PAS finir la suite entière d'ici là (4 bis : lecteurs 46b5f01613..e66860e308 = 6246, md5 477a45f6, > 80 % → suite entière ≈ 2 h 30 sur 4 cœurs). Ce que tu auras à 22:05Z :
1. Bancs croisés D'ABORD (en cours, 4 workers) : les bancs qui lisent À LA FOIS mes fichiers et ceux de la prod 4c2d→46b5 (intersection des 2 listes lecteurs-complets) = 1955 non-nav (travail/M4.hotfix-lohn-pause/prio-croises.txt). Résultat à ~22:00Z.
2. Déjà fait : suite entière (7307) sur fb5a57345c = même diff sur la prod 3bba : 0 rouge neuf, 0 sortante ; nav 282/282.
3. Le reste (5362) tourne ensuite, fin ≈ 23:45Z.
Nav : 288 bancs (md5 4f22f597a0cb066413b78209de5339b8, nav-lecteurs-e668.txt) demandés à nav37 maintenant.
À TOI : poser à 22:15Z sur 1+2+nav (4 bis incomplet, je le dis), ou attendre le déploiement suivant avec la suite complète. Ma recommandation : attendre (règle 4 bis : « un banc de la liste non joué = pas de GO »).
Décision écran (a)/(b) toujours ouverte (…bxx8).

