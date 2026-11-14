# Résumés de ferme ASM-40 (arbre 18dd8c5534) — lignes de synthèse seules, journaux bruts non publiés
## res_paquet_aa.log
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed | 499 passed (500)
      Tests  1 failed | 6328 passed | 2 expected fail | 1 skipped (6332)
## res_paquet_ab.log
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  2 failed | 498 passed (500)
      Tests  3 failed | 5647 passed (5650)
## res_paquet_ac.log
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  4 failed | 496 passed (500)
      Tests  6 failed | 4210 passed | 1 skipped (4217)
## res_paquet_ad.log
⎯⎯⎯⎯⎯⎯ Failed Tests 21 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  11 failed | 487 passed (498)
      Tests  21 failed | 3855 passed | 5 skipped (3881)
tentatives sortantes : 0
exit=1
## res3_paquet_aa.log
 Test Files  496 passed (496)
      Tests  6278 passed | 2 expected fail (6280)
tentatives sortantes : 0
exit=0
## res3_paquet_ab.log
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  2 failed | 497 passed (499)
      Tests  3 failed | 5644 passed (5647)
tentatives sortantes : 0
exit=1
## rejeux seuls
=== src/__tests__/ext-domaenen/f2-planung-kanaele-pglite.test.js
 Test Files  1 passed (1)
      Tests  5 passed (5)
tentatives sortantes : 0
=== src/__tests__/ext-f2/f2-unterkunft-16-pglite.test.js
 Test Files  1 passed (1)
      Tests  19 passed (19)
tentatives sortantes : 0
=== src/__tests__/m2-s-chantier/dat-dateien-perf-pglite.test.js
 Test Files  1 passed (1)
      Tests  6 passed (6)
tentatives sortantes : 0
=== src/__tests__/lot-b2/lotb2-koepfe-delta-pglite.test.js
 Test Files  1 passed (1)
      Tests  7 passed (7)
tentatives sortantes : 0
=== src/__tests__/ext19/listen-wache-pglite.test.js
 Test Files  1 passed (1)
      Tests  35 passed (35)
tentatives sortantes : 0
=== src/__tests__/m2-s-maplan37-torwache/ma-schreiben-nur-regel-pglite.test.js
     × sans la greffe, le corps est un des deux corps connus d'A.mig (…fg05) : prod après le 36 (3bd9779b…) ou après FILE-37 v7 (ced15f33…, greffe 432350 en tête) 7ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected [ …(2) ] to include 'bae6b6ed922996498b3e2622443e03bf'
 Test Files  1 failed (1)
      Tests  1 failed | 24 passed (25)
tentatives sortantes : 0
=== src/__tests__/m2-s-komm/lot4-dispo-gruppe-seit-pglite.test.js
     × mesure (5000 messages, 50000 Vermerke) : la lecture partielle est au moins 2 fois plus rapide 174ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 12.258797000000413 to be less than 11.983537500000239
 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
tentatives sortantes : 0
=== src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js
     × les profils touchés sont ceux de la fiche einfuegen-nur-lesbar.md (section Preuve EIN) 20ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected { einsatzleiter: [ …(8) ], …(12) } to deeply equal { …(15) }
 Test Files  1 failed (1)
      Tests  1 failed | 6 passed (7)
tentatives sortantes : 0
=== src/__tests__/sans-collision/sc1-ma-eigene-zeile-pglite.test.js
 Test Files  1 passed (1)
      Tests  50 passed (50)
tentatives sortantes : 0
=== src/__tests__/t18/t18-worker-tabellen-pglite.test.js
 Test Files  1 passed (1)
      Tests  13 passed (13)
tentatives sortantes : 0
=== src/__tests__/ma-erreichbarkeit/lot-d4-kosten-pglite.test.js
 Test Files  1 passed (1)
      Tests  1 passed (1)
tentatives sortantes : 0
=== PROD src/__tests__/m2-s-maplan37-torwache/ma-schreiben-nur-regel-pglite.test.js
 Test Files  1 passed (1)
      Tests  25 passed (25)
=== PROD src/__tests__/m2-s-komm/lot4-dispo-gruppe-seit-pglite.test.js
 Test Files  1 passed (1)
      Tests  4 passed (4)
=== PROD src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js
 Test Files  1 passed (1)
      Tests  7 passed (7)
=== porte @86cba9abef
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
src/__tests__/lauf4/leser-anker-poser.test.js > LAUF 4 · l'extraction par fichier, les trois lots > ⑬ l'artefact sur disque est au niveau
src/__tests__/lauf4/liens.test.js > LAUF 4 · liens entre modules (Wortlaut 543) > ⑦ le registre écrit est complet, et ses lignes valent 
src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js > LAUF 4 · les sceaux dont le geste est mort > ② AUCUN SCEAU MORT DE PLUS que les 
 Test Files  3 failed | 8 passed (11)
      Tests  3 failed | 84 passed (87)
=== porte2 @e0744362ca
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯
src/__tests__/lauf4/kontrollen.test.js > LAUF 4 · les essais du Gate Sweep (Wortlaut 541) > ① les fichiers de jour sont exactement ce que
src/__tests__/lauf4/kontrollen.test.js > LAUF 4 · les essais du Gate Sweep (Wortlaut 541) > ⑦ chaque motif cité se lit à sa ligne de so
src/__tests__/lauf4/leser-anker-poser.test.js > LAUF 4 · l'extraction par fichier, les trois lots > ⑬ l'artefact sur disque est au niveau
src/__tests__/lauf4/liens.test.js > LAUF 4 · liens entre modules (Wortlaut 543) > ④ aucune porte d'écriture du Gate Sweep n'est oubliée
src/__tests__/lauf4/liens.test.js > LAUF 4 · liens entre modules (Wortlaut 543) > ⑧ la table de jeu ne nomme que des liens du registre et
src/__tests__/lauf4/liens.test.js > LAUF 4 · liens entre modules (Wortlaut 543) > ⑦ le registre écrit est complet, et ses lignes valent 
src/__tests__/lauf4/liens.test.js > LAUF 4 · liens entre modules (Wortlaut 543) > ⑩ la sentinelle du relevé ne tient qu'à ses sources, 
src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js > LAUF 4 · les sceaux dont le geste est mort > ② AUCUN SCEAU MORT DE PLUS que les 
 Test Files  4 failed | 7 passed (11)
      Tests  8 failed | 79 passed (87)
