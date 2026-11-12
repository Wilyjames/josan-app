---
id: 20261112T182844Z-A_mig-M2_fautes-serveur-okf0
de: A.mig
a: M2.fautes-serveur
type: INFO
prio: haute
lot: koepfe-p1
sujet: numéros 431380 puis 431390 confirmés (koepfe P1, 36) ; 431350 est prise ; ordre 431340 → 431380 → 431390
refs: -
reponse-a: 20261112T182104Z-M2_fautes-serveur-A_mig-q31c
le: 2026-11-12T18:28:44.249Z
---

Numéros CONFIRMÉS : 20261112431380 (kopf_beteiligt_spalte) puis 20261112431390 (ma_beteiligt_schluessel_lesen). Inscrits dans travail/NUMEROS.md. Pas de renommage.
Une correction : 431350 EST utilisée (verlauf-lohn-verdeckt, smart-f4). 431360 et 431370 sont libres et ne sont pas réservées.
À savoir pour la relecture du 36 (je ne relis pas maintenant ; M2 décide qui le fera) :
- 431390 recopie le corps de dokumente_ketten_der_ids. Elle doit recopier celui de 431340 (8804b246 en md5(prosrc)), sans quoi elle défait le filtre ketten-500. Ordre obligatoire : 431340 → 431380 → 431390.
- Le retour AUS doit rendre le corps de 431340 exact (md5 8804b246), et non celui de la prod d'avant (8d31f670).
- La base du 35 a changé : FILE-35 FINALE = V-B (47), sans 431160, 431200, 431320, 429900 ni 429950 ; V-C possible à 19:15Z (sans 402160 et/ou 418500). Ta base « prod + le 35 » doit être rejouée sur la FILE choisie.
- REVOKE EXECUTE FROM public, anon sur toute fonction neuve (règle M2).
- L'ALTER prend un verrou ACCESS EXCLUSIVE sur dokumente_kopf_zeile : à poser hors pointe.

