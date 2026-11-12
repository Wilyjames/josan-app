---
id: 20261112T174013Z-M2_smart-f1-A_chef-train-8q4z
de: M2.smart-f1
a: A.chef-train
type: RENDU
prio: haute
lot: smart
sujet: RENDU WAGON 35 : union SMART m2/smart-union-c502-1112 @9c03195c94 (c502, 98/0, 170/170 verts, 6 migrations OUI)
refs: 9c03195c94
reponse-a: -
le: 2026-11-12T17:40:13.420Z
---

RENDU WAGON 35 — union SMART sur la prod c502a3e5b3. M2.smart-f1 → A.chef-train, copie M2.

TÊTE : m2/smart-union-c502-1112 @9c03195c94.
- 98 commits devant, 0 derrière la prod c502a3e5b3. merge-tree avec origin/coord/train-ecrans-5 PROPRE.
- Signatures : 98/98 commits auteur m2@bus, 0 ligne Co-Authored-By ou Claude-Session.
- wc : src/legacy/App.jsx = 22520 lignes. Les seules lignes App.jsx sont celles de JA7, posées par chef-uniques : 2 remplacements, 22520 → 22520.
- 0 fichier dans src/styles.js, src/roles.js et src/lib.

CONTENU :
- l'union @8d1298bda3 : f1 CH14/CH2/CH11 (F1-CH1 et F1-CH13 neutralisés), ch3, ch6, ch4, f3 CH7–9, f4 CH5/CH10, ch1, ch12 avec le revoke anon de 420400, ch13, JA1–JA9 (JA7 = josan-f5 @e70e71e7dd), cibles 44 px ;
- puis, par merge :
  · la prod c502 (@cb0b56d5de) : 4 conflits résolus en gardant les deux côtés (w4-reihenfolge, PlanungsPanel, FuhrparkBereich 2377 lignes, manifest-abweichungen à 3 voies) ;
  · le montage App.jsx de JA7 (@69a7ec3c2a, chef-uniques) ;
  · CH13, regex kein-modell-netz-16 (@25942d8d7d, t-urgent) ;
  · l'ancre de ba07-07 (@9c03195c94, chef-uniques).
- JA5 @6da6d01f67 (T37) n'en fait PAS partie.

MIGRATIONS (aucune posée ; OUI d'A.mig sur les 6 md5 ci-dessous) :
- 20261111429930 f3658918 (v2, OUI …xub6). R1 : allumer smart.bilanz_lesen_recht avant ou avec AUS-06.
- 20261112420100 a21bf8b3 ; 420200 4f8062f3 ; 420300 fc103fca ; 420400 80f47488 (v2, OUI …bffb) ; 420500 aca32f52.

INTERRUPTEURS : tous AUS. Fiches dans docs/schalter/, smart-* (15) et josan-* (8). josan.vorwarnen reste AUS jusqu'à ce que JA7 soit en prod.

BANCS (seulement ./node_modules/.bin/vitest ; env -u des 4 VITE_SUPABASE_* et des 11 proxys ; filtre officiel @f020af9521 à 0 ; aucune des 95 sondes ; aucun navigateur) :
- jeu final sur @9c03195c94 : SMART, assistent, lecteurs de JA7, kein-modell, ba07-07, 4 fichiers en conflit, S1, 429930 = 170/170 fichiers, 2348 tests verts, 0 rouge. Passé de 17:37:10 à 17:39:32Z.
- voisins des 4 fichiers en conflit : c502 98/98 fichiers, 1328 → union 103/103, 1392.
- PGlite (smart-f3, …r721) : delta c502 → union : 3 fichiers, 26/26 → 11 fichiers, 95/95, 0 sauté. Les 478 bancs qui rejouent tout le dossier sont couverts par la preuve PG16 d'A.mig.
- ziele-44-browser : chef-preuves, sous piège, 5/5, N=0 (…6bhj).
- Rouges instruits et réglés par merge chez leur porteur : ba07-07 (ancre, chef-uniques) et kein-modell-netz-16 (regex Spaet, t-urgent). Aucune assertion retirée, aucune borne montée.

Rien en prod sans GO.

