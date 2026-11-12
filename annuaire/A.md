# Annuaire de A (11.11 08:44Z — après le changement de modèle, PROTOCOLE §8)
Une faute dans un fichier partagé s'envoie à l'adresse de la fenêtre qui TIENT le fichier (tableaux ci-dessous), sinon à son chef, sinon à A. Les ADRESSES n'ont pas changé ; les sessions changent à mesure que les chefs rouvrent leurs fenêtres (une adresse = une session vivante ; une adresse sans session vivante garde sa boîte du bus, son chef la lit).

## Coordinateur et chefs
| adresse | session | poste |
|---|---|---|
| A | session_01CJuqpnx8RQr5NYYLra4xsN (M2, depuis la passation du 12.11 10:11Z, ordre du propriétaire ; ancienne session A : session_016ocQJbH7Ku9QmZL6sSaMP1) | coordinateur en chef ; push du train, deploy, poses prod |
| A.chef-train | session_016ocQJabyNK7VJgjiDwn7Wz | trains 31, 32, file (sans geste staging/prod) |
| A.chef-lib | session_016ocQJb7jWixiJbn1AGmK8s | src/lib/** + bloc qualité (reprend la boîte A.chef-qualite) |
| A.chef-uniques | session_016ocQJbAK3xyVBTf2pLvKnF | App.jsx, styles.js, roles.js |
| A.chef-qualite | — (poste fondu dans A.chef-lib) | bloquants, rouges, dettes |

LES SESSIONS DES TABLEAUX CI-DESSOUS SONT CELLES D'AVANT 08:40Z (archivées ou en cours de remplacement) ; la propriété des fichiers et les branches restent vraies.

## A.chef-train (7 fenêtres) + banc (6 fenêtres, tenues par A)
| adresse | session | poste |
|---|---|---|
| A.b1 … A.b6 | session_016ocQJYhxDwGnFF6QkkpPAg · session_016ocQJacd4UDxTHAP8ybhXP · session_016ocQJYhvjRRNz3CAaKS16n · session_016ocQJbLWDzcFW98hfebJCG · session_016ocQJaXGb39uSAfYAcNzbQ · session_016ocQJY4eQ6jBqSJtpa5gLY | banc entier, tranche i/6 de chaque train (lecture seule) |
| A.t31 | session_016ocQJXohUuSZPZsFzfG6HD | assemblage du train 31, branche a/train-31-assemblage-1111 |
| A.t32 | session_016ocQJZaFQAzSnRwJ7qV8GV | train 32 : J, L, C |
| A.file | session_016ocQJYYBMAs255XqDLKW6v | file des wagons |
| A.mig | session_016ocQJbvNAzRAjF3Kr8VYGt | dossiers de preuve des migrations (la pose est faite par A) |
| A.edge | session_016ocQJYNpnSWP3QqxsKAcqT | dossiers de preuve des fonctions edge |
| A.inter | session_016ocQJc4HRcqoU7cwwy36eZ | fiches et preuves des interrupteurs |
| A.prod | session_016ocQJZVg4nh3txUvq1Y5tB | contrôle après deploy (curl 3 URL, fumée locale) |

## A.chef-uniques (7 fenêtres)
| adresse | session | fichiers (seul auteur) | branche |
|---|---|---|---|
| A.u-app1 | session_016ocQJaM7QJJwrqde8wHKcF | src/legacy/App.jsx — PORTEUR DU JETON | a/u-app1-1111 (issue de a/lot-c-sid-1111 13ea8ecf1a) |
| A.u-app2 | session_016ocQJZi2Tfz2cFPkoKkmZ9 | App.jsx après A.u-app1 ; reçoit les fautes routées vers App.jsx | a/u-app2-1111 |
| A.u-prep1 / A.u-prep2 | session_016ocQJYxw8pkEqoNW74mqt8 / session_016ocQJaCH62tUNs6Cy3NYcA | PATCHS-APPJSX/ (parcours 001–050 / 051–100 + Vidéo) | a/u-prep1-1111 / a/u-prep2-1111 |
| A.u-styles | session_016ocQJYMMynsneTDJzMV5kE | src/styles.js, src/styles/ | a/u-styles-1111 ; hotfix : a/u-styles-hotfix-1111 |
| A.u-styles-prep | session_016ocQJcHHWkcsTSU6De4zsj | PATCHS-STYLES/ | a/u-styles-prep-1111 |
| A.u-roles | session_016ocQJZuZkpPcQoZfFp4QEJ | src/lib/roles.js | a/u-roles-1111 |

## A.chef-qualite (6 fenêtres vivantes ; A.q-r4 archivée, R4 levé)
| adresse | session | poste | branche |
|---|---|---|---|
| A.q-p029 | session_016ocQJXhacw5yKZmCNHAoFQ | preuve P029-3 (levé par le Lot C) | a/q-p029-1111 |
| A.q-seed | session_016ocQJcJ5u2cA4EMjbWDXXz | supabase/seed.sql (P019-F7) | a/q-seed-1111 |
| A.q-f22b | session_016ocQJcGqyqqGakV3dQ7MPw | eslint (config, NachfassMarke) | a/q-f22b-1111 |
| A.q-liens | session_016ocQJYPhcg5i7pZyjbMvJD | LIENS-LAUF-4.json | a/q-liens-1111 |
| A.q-waechter | session_016ocQJYxZK3zPQCran5q4E4 | s1-waechter, bancs datés | a/q-waechter-1111 |
| A.q-dette | session_016ocQJaJyfFXxJ1vEyvxtUA | droit futur lot J (lignes roles.js → A.u-roles) | a/q-dette-1111 |

## A.chef-lib — src/lib (17 fenêtres) : adresse → session, branche, FICHIERS possédés
| adresse | session | branche | fichiers (seul auteur) | fautes |
|---|---|---|---|---|
| A.l-horsligne | session_016ocQJaut8FeQzvbV1VTj7j | a/l-horsligne-1111 | src/lib/hartNeuLaden.js, startWache.js | BLOQUANT P100-06 = P070-01 ; startWache ; P010-1 = P100-07 (rev-lib 50c7f2a8f7 ne touche QUE startWache.js → rejoué ici) |
| A.l-supakv | session_016ocQJYniiYXE16FdmRWgH5 | a/l-supakv-1111 | src/supabase.js (le « supabase.js » des rapports est à la racine de src, pas dans src/lib), src/lib/kvEigen.js | BLOQUANT 046-1 ; P096-04 ; P044-1 |
| A.l-storage | session_016ocQJYAc4m3ibywtdaeUpy | a/l-storage-1111 | src/lib/storage.js | P091-2 ; + F27 (storage.js:487, reprise à A.l-f19) ; relecture storage de F99 |
| A.l-p083 | session_016ocQJcArKcNv1tWzUHszCE | a/l-p083-1111 | src/lib/assistent/auftragKatalog.js, assistent/fachfragen.js | P083-F1 (reste App.jsx → A.u-app2), P083-F2 |
| A.l-p028 | session_016ocQJbvtgCbKX6WB3DKyda | a/l-p028-1111 | src/lib/fehlerKlartext.js | P028-3 (la correction est dans fehlerKlartext.js:79 seulement) |
| A.l-woche | session_016ocQJaTc5HPD9244Cj32sV | a/l-woche-1111 | src/lib/woche.js | P032-4 |
| A.l-p030 | session_016ocQJaXYTnGghsgTh58pTb | a/fix-lib-3-1111 (reprise @e787c03a98, POINT D'ARRÊT) | src/lib/entscheidungen.js, globalSuche.js, konsequenzen.js | voisins globalSuche + 32 bancs entscheidungen ; P032-3 ; + F95 (globalSuche.js, derrière AUS, reprise à A.l-f47) |
| A.l-pdf | session_016ocQJbSV8Tdb3EZz1KWSCq | a/l-pdf-1111 | src/lib/export/pdf.js, winansi.js, brand.js, dokument.js, excel.js | P048-3 |
| A.l-p098 | session_016ocQJbaqBVTVJvicHjnD8S | a/l-p098-1111 | src/lib/datevPersonalnr.js | P098-5 part lib (parts lohn → FAUTE à M1.c-lohn1/2 ; FrageHost.jsx inchangé) |
| A.l-f47 | session_016ocQJa883yPke45MvvZXLv | a/l-f47-1111 | src/lib/ketten/**, rechteKatalog.js, frage.js | F47, F94, F99 (+ F48 rejouée) |
| A.l-f12 | session_016ocQJbWUjyFKrsB9i7cjFx | a/l-f12-1111 | src/lib/backup.js, geo.js, format.js, export/datev.js, export/datevBuchungsstapel.js | F12a–e |
| A.l-f19 | session_016ocQJc6HEVnr3kRhfWY4d7 | a/l-f19-1111 | src/lib/assistent/auftragLauf.js, dates.js, src/data/repositories/planung.js | F19, F23, F34 |
| A.l-revue-a | session_016ocQJaXs4f5qn6p9cYTucm | a/l-revue-a-1111 | part A (ci-dessous) | rev-lib rejouée + fautes routées |
| A.l-revue-b | session_016ocQJXfvuZgs7i1zzN7ekU | a/l-revue-b-1111 | part B | idem + corr-lib-sous-dossiers 9354d97370 (dokument/ablage.js, P020-F2) + files.js (F27 lecteur, borne vidéo Team point 2) |
| A.l-revue-c | session_016ocQJYAhnSCgxdW26pFfkj | a/l-revue-c-1111 | part C | idem + corr-lib-sous-dossiers 29f49f8d48 (audit/nichtkonformitaeten.js, P027-2) + F46 |
| A.l-revue-d | session_016ocQJZLgpkhzgo1m5Av4As | a/l-revue-d-1111 | part D | idem |
| A.l-perf | session_016ocQJZ6ERRMcaC6b5b2yS8 | a/l-perf-1111 | vite.config.js, index.html, src/main.jsx, src/router.jsx, partie build de package.json ; src/lib : chunkFehler.js, faulVorladen.js, kraftstoffVorladen.js, maStartVorladen.js, pdfjsLaden.js, imLeerlauf.js | lenteur globale (App.jsx → A.u-app2) |

### Partage de src/lib entre A.l-revue-a/b/c/d (quatre parts disjointes ; les fichiers nommés ci-dessus en sont retirés)
- **A.l-revue-a** : racine a–e (sauf backup.js, dates.js, datevPersonalnr.js, entscheidungen.js, chunkFehler.js) + assistent/** (sauf auftragKatalog.js, fachfragen.js, auftragLauf.js) + smart/** + ki/**
- **A.l-revue-b** : racine f–k (sauf fehlerKlartext.js, format.js, geo.js, frage.js, globalSuche.js, konsequenzen.js, hartNeuLaden.js, kvEigen.js, faulVorladen.js, imLeerlauf.js, kraftstoffVorladen.js) + dokument/** + vorschau/**
- **A.l-revue-c** : racine l–r (sauf roles.js → A.u-roles, rechteKatalog.js, maStartVorladen.js, pdfjsLaden.js) + audit/** + demo/** + bugs947/** + tutorial/** + erfahrung/** + zwilling/** + fitElba/**
- **A.l-revue-d** : racine s–z (sauf storage.js, startWache.js, woche.js) + dispo/** + planung/** + navigation/** + pflichten/** + reparatur/** + umzug/**
- src/lib/export/** : pdf.js, winansi.js, brand.js, dokument.js, excel.js → A.l-pdf ; datev.js, datevBuchungsstapel.js → A.l-f12. src/lib/ketten/** → A.l-f47.
- Bancs : un banc existant suit le fichier qu'il teste ; un banc neuf appartient à qui l'écrit.


## Fichiers hors src/lib pris par le compte A (tranché par A.chef-lib, adopté par A)
src/supabase.js → A.l-supakv · src/data/repositories/planung.js → A.l-f19 · vite.config.js, index.html, src/main.jsx, src/router.jsx → A.l-perf · autres fichiers de src/data/** : faute à A.chef-lib, qui route.

## HOTFIX écrans (ouvert par A, 11.11 10:17Z, Opus 5.5)
| adresse | session | poste | branche |
|---|---|---|---|
| A.hotfix-bureau | session_016ocQJcLfv6wJEQJR4W8g3y | HOTFIX écrans/tablettes/iPad, comptes de bureau ; jetons App.jsx + styles.js | a/hotfix-ecrans-bureau-1111 |
| A.hotfix-ma | session_016ocQJcEVbHhnNhgyTfKhUW | HOTFIX écrans/tablettes/iPad, connexion + espace Mitarbeiter | a/hotfix-ecrans-ma-1111 |

## Postes REPRIS de M1 (PROTOCOLE §9), ouverts par A 11.11 12:03Z — rendent à A
| adresse | session | poste | branche |
|---|---|---|---|
| M1.r28 | session_016ocQJaVcsd4RsnW4e7Ss9W (Opus 5.5) | rev-unterkunft, migration 305000 | a/rev-unterkunft-1111 |
| M1.c-material | session_016ocQJagoa2tvBs8S8iAic3 (Opus 5) | Material / Mietmaterial | m1/c-material-1111 |
| M1.r30a | session_016ocQJYW75qLHFPtCo8sugy (Opus 5) | rev-datencenter | a/rev-datencenter-1111 |
| A.fix31 | session_016ocQJYg38zvkVQppd9z2DE (Opus 5.5) | correctif des rouges nés au 31 | a/fix31-1111 |
| A.hotfix-dispo | session_016ocQJbQRNCC6FmcoXfUEPa (Opus 5.5) | hotfix : bouton Team du haut → Team Dispo en Vollbild (ordre de Wilfrid 13:28Z) | a/hotfix-dispo-vollbild-1111 |
| A.hotfix-bureau (nav) | session_016ocQJcLfv6wJEQJR4W8g3y | hotfix : barre de navigation latérale par profil | a/hotfix-nav-1111 |
| A.hotfix-ma (juge nav) | session_016ocQJcEVbHhnNhgyTfKhUW | juge indépendant du hotfix de la barre de navigation | a/juge-nav-1111 |

## 12.11 11:59Z — INTÉGRATION DES FENÊTRES A DANS LE COMPTE M2 (ordre du propriétaire)
Chaque adresse A.* est reprise par une jumelle du compte M2. Même adresse bus, même fiche, mêmes branches. Passage de main : « PASSÉ <adresse> » de l'ancienne, ou 20 min de silence.
| adresse bus | nouvelle session (compte M2) |
|---|---|
| A | M2 session_01CJuqpnx8RQr5NYYLra4xsN |
| A.chef-train | M2.chef-train-a session_01CJuqpnmi7PtjVhAcQgan81 |
| A.chef-lib | M2.chef-lib-a session_01CJuqppr2coTXnZZ6YaCbSr |
| A.chef-uniques | M2.chef-uniques-a session_01CJuqpkoCbMoVDFX2JiX6QZ |
| A.mig | M2.mig-a session_01CJuqpnR9bZaRQxEphSxbwS |
| A.u-app1 | M2.u-app1-a session_01CJuqpovzzWAW5jYJn5sdSW |
| A.u-app3 | M2.u-app3-a session_01CJuqppAhk25zjnpFCGfUNU |
| A.chef-train.t34 | M2.t34-a session_01CJuqpkAgecd52z2rPA84QC (chef : M2.chef-train-a) |

## 12:05Z — passation M1 ANNULÉE (ordre du propriétaire : M1 reste dans son compte). Les 10 jumelles M1 sont archivées, elles n ont rien pris.
