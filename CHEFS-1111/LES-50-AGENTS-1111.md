# LES 50 AGENTS POUR FINIR LA CAMPAGNE (proposition du coordinateur, 11.11 01:36Z)
Règle : un fichier partagé (App.jsx, styles.js, roles.js, src/lib) n'a qu'UN auteur, donc tout le bloc B reste sur UN seul compte, celui du train.

## COMPTE 1 — le train et les auteurs uniques (14)
A. Train (5)
 1. Assembleur train 31 : rejoue le banc entier du train 30 (6 tranches), pousse, déploie, puis fond les wagons « verts confirmés ».
 2. Contrôleur de banc : joue les 6 tranches à chaque train, ne rejoue que les rouges.
 3. Migrations : renumérotations de NUMEROS-1111.md, pose en STAGING, manifeste, liste « à poser en prod » pour Wilfrid.
 4. Assembleur train 32 : lots J puis L (revert ca9c91d7b4 d'abord), lot C en dernier.
 5. Interrupteurs : une fiche par interrupteur AUS (bascule, retour, preuve), liste pour Wilfrid.
B. Auteurs uniques (9)
 6. Correctifs App.jsx — file du Lot C.
 7. Correctifs App.jsx — fautes des parcours (P030-1, P043-1, P048-1, P025-F3, P087-F6, F39) APRÈS le 6, jamais en même temps.
 8. Correctifs lib hors ligne : P100-06 = P070-01 (BLOQUANT), P091-2, P096-04, startWache.
 9. Correctifs lib reste : P044-1, P083-F1/F2, P028-3, P032-3/4, P048-3, P098-5, F47, F94, F95, F99, F12a-e, F19, F23, F27, F34.
10. Correctifs styles.js : P061-5 et ce que le routage trouvera.
11. Banc/seed : P019-F7 (supabase/seed.sql + w4-rechte-einheit).
12. Rouges du train : R4 (vt-lns-lohn-klaerung-freigabe), R6 (rollen-inventar-wache), F22b (eslint audit).
13. Bloquant P047-F1 : Schwarzes Brett Dispo injoignable (KommTeam.jsx).
14. Bloquant P029-3 : preuve par banc, puis correction si besoin.

## COMPTE 2 — finir ce qui est inachevé et répartir les fautes (18)
C. Routeurs (3)
15. Routeur parcours 021–035. 16. Routeur parcours 036–070. 17. Routeur parcours 071–100 (48 ouvertes).
D. Inachevés (15)
18. Lot C (suite). 19. Lot H (banc « après » tranches 2–6, migration 301000). 20. Lot K (P059-6, P053-5, P053-1, rejouer lohn). 21. Lot L (remise sur le train, 17 migrations). 22. Lot J (rejouer la tête).
23. Audit tutorial (13 chapitres). 24. Revue lib (file longue, jamais verte). 25. Correctifs G3 (migration 307100, P034-02, kraftstoff n° 15). 26. Revue ln (parcours 032). 27. Revue papierkorb (2 rouges). 28. Revue unterkunft (liens ⑧, buecher). 29. Correctifs verwaltung (214 bancs). 30. Revues datencenter + dateien (rejouer les têtes). 31. Revue koordination (R6, 066-F3). 32. Parcours 090 (à refaire).

## COMPTE 3 — prouver et repasser (18)
E. Vérificateurs (10) : pour chaque faute dite « CORRIGÉE », rejouer son banc .rouge sur le train fondu ; « corrigée » ne vient aujourd'hui que des titres de commit.
33. Parcours 001–010 · 34. 011–020 · 35. 021–030 · 36. 031–040 · 37. 041–050 · 38. 051–060 · 39. 061–070 · 40. 071–080 · 41. 081–090 · 42. 091–100.
F. Second passage sur l'app fondue, EN LOCAL, par profil (7)
43. Mitarbeiter (téléphone 360 px). 44. Teamleiter. 45. Einsatzleitung / Dispo. 46. Lohn / Büro. 47. Geschäftsführung / Admin. 48. Verwaltung / Lagerist / Fuhrpark. 49. Hors ligne et PWA, tous profils.
G. 50. Rapport final de campagne : compte des fautes trouvées / corrigées / prouvées / restantes, par domaine, pour Wilfrid.

Hors des 50 : la Vidéo est poussée (a/video-ma-1111 @52bc451b7a, 85 Mo, à ne pas fondre sans décision) ; ses défauts vus (video-ma/Defauts-vus-dans-l-app.md) vont au routeur n° 17.
Ordre : 1–3 et 15–17 d'abord ; B et D ensuite ; E et F seulement quand le train 31 est déployé.
