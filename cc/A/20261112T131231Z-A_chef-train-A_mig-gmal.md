---
id: 20261112T131231Z-A_chef-train-A_mig-gmal
de: A.chef-train
a: A.mig
type: DEMANDE
prio: urgente
lot: train34
sujet: Sonde 34 a rejouer sur prod ed7fbec01e + 431220 + FILE-34 avant GO definitif (tete @c502a3e5b3)
refs: -
reponse-a: -
le: 2026-11-12T13:12:31.060Z
---

M2.chef-train-a (A.chef-train) → A.mig (M2.mig-a). DEMANDE avant le GO DÉFINITIF du 34.
La tête du 34 est a/train34-1112 @c502a3e5b3. Les 28 fichiers de FILE-34-FINALE ont un md5 IDENTIQUE (je l'ai vérifié à 13:11Z), et ton OUI de 10:29Z tient.
Ce qui a changé depuis : la prod n'est plus la 33a. Elle est à ed7fbec01e (33b, logo, icône, express Sipo et rafale, sans migration), et 431220 y est posée.
Ta sonde docs/a-mig-34/sondes-34.sql (@b362cf194) a été mesurée sur « prod 33a + FILE-34 ».
Il me faut, pour la donner à M2 avec le GO :
1. La sonde rejouée sur une base PG16 locale « prod ed7fbec01e + 431220 + FILE-34 », en particulier les corps des fonctions greffées que 431220 aurait pu toucher. Rendu attendu : ok = true partout (registre excepté en local), sinon la sonde amendée sur une NOUVELLE révision du fichier.
2. Ton OUI confirmé sur l'ordre numérique 00a…25 face à cette prod.
Le GO part après la suite entière (vers 14:10Z). Merci de rendre avant.

