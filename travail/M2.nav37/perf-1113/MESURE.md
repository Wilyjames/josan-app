# Mesure client de la lenteur — M2.nav37, 13.11 (19:10Z)

Banc local sous piège v2 (tentatives sortantes : 0 à chaque passe), monde PGlite, aucun accès prod. Builds de prod locaux (vite build) : 35 @a5949920d9, 36 @ee18deeb2c, prod @51b741141d.
Pilote : pilote-blick-rendu.mjs (mode BLICK_PERF). Dispo = einsatzleiter 1440 → Disposition/Wochenplan. MA = mitarbeiter 390 → Heute, Plan. Médiane des tours. JSON bruts dans ce dossier.

## A. Sans freins (local, 3 tours)
| mesure (médiane de 3) | perf35 | perfee18 | perf51b |
|---|---|---|---|
| einsatzleiter login→prêt ms | 775 | 862 | 799 |
| einsatzleiter login→réseau calme ms | 1882 | 1910 | 1708 |
| einsatzleiter REST jusqu'à prêt | 16 | 16 | 16 |
| einsatzleiter REST jusqu'à calme (5 s) | 38 | 38 | 38 |
| einsatzleiter tas JS Mo | 58 | 58 | 61 |
| einsatzleiter JS fichiers démarrage | 14 | 14 | 14 |
| einsatzleiter JS Ko démarrage | 7918 | 7927 | 8100 |
| einsatzleiter CSS Ko | 205 | 205 | 205 |
| einsatzleiter tâches>200 démarrage | 0 | 0 | 0 |
| einsatzleiter tâche max ms démarrage | 163 | 113 | 143 |
| einsatzleiter somme tâches ms démarrage | 992 | 718 | 744 |
| einsatzleiter → @Disposition:Wochenplan REST | 5 | 5 | 5 |
| einsatzleiter → @Disposition:Wochenplan réseau calme ms | 524 | 465 | 455 |
| einsatzleiter → @Disposition:Wochenplan JS fichiers cumulés | 35 | 35 | 37 |
| einsatzleiter → @Disposition:Wochenplan JS Ko cumulé | 17473 | 17493 | 17810 |
| einsatzleiter → @Disposition:Wochenplan tâches>200 | 0 | 0 | 0 |
| einsatzleiter → @Disposition:Wochenplan tâche max ms | 195 | 160 | 177 |
| einsatzleiter → @Disposition:Wochenplan somme tâches ms | 577 | 487 | 250 |
| einsatzleiter → @Disposition:Wochenplan navigation | menue-eintrag-plan:ohne-tab | menue-eintrag-plan:ohne-tab | menue-eintrag-plan:ohne-tab |
| mitarbeiter login→prêt ms | 205 | 161 | 657 |
| mitarbeiter login→réseau calme ms | 1001 | 865 | 872 |
| mitarbeiter REST jusqu'à prêt | 5 | 5 | 16 |
| mitarbeiter REST jusqu'à calme (5 s) | 27 | 27 | 27 |
| mitarbeiter tas JS Mo | 36 | 26 | 32 |
| mitarbeiter JS fichiers démarrage | 15 | 15 | 15 |
| mitarbeiter JS Ko démarrage | 8233 | 8242 | 8416 |
| mitarbeiter CSS Ko | 205 | 205 | 205 |
| mitarbeiter tâches>200 démarrage | 0 | 0 | 0 |
| mitarbeiter tâche max ms démarrage | 81 | 62 | 95 |
| mitarbeiter somme tâches ms démarrage | 250 | 173 | 330 |
| mitarbeiter → heute REST | 5 | 5 | 5 |
| mitarbeiter → heute réseau calme ms | 97 | 84 | 136 |
| mitarbeiter → heute JS fichiers cumulés | 36 | 36 | 28 |
| mitarbeiter → heute JS Ko cumulé | 18111 | 18131 | 18119 |
| mitarbeiter → heute tâches>200 | 0 | 0 | 0 |
| mitarbeiter → heute tâche max ms | 0 | 0 | 0 |
| mitarbeiter → heute somme tâches ms | 0 | 0 | 0 |
| mitarbeiter → heute navigation | ma-tab-heute | ma-tab-heute | ma-tab-heute |
| mitarbeiter → plan REST | 2 | 2 | 2 |
| mitarbeiter → plan réseau calme ms | 33 | 20 | 32 |
| mitarbeiter → plan JS fichiers cumulés | 36 | 36 | 28 |
| mitarbeiter → plan JS Ko cumulé | 18111 | 18131 | 18119 |
| mitarbeiter → plan tâches>200 | 0 | 0 | 0 |
| mitarbeiter → plan tâche max ms | 0 | 0 | 0 |
| mitarbeiter → plan somme tâches ms | 0 | 0 | 0 |
| mitarbeiter → plan navigation | ma-tab-plan | ma-tab-plan | ma-tab-plan |

## B. Conditions terrain : 100 ms par requête REST + processeur ×4 (5 tours)
| mesure (médiane de 3) | L35 | Lee18 | L51b |
|---|---|---|---|
| einsatzleiter login→prêt ms | 2382 | 2241 | 2470 |
| einsatzleiter login→réseau calme ms | 4803 | 4614 | 4783 |
| einsatzleiter REST jusqu'à prêt | 16 | 16 | 16 |
| einsatzleiter REST jusqu'à calme (5 s) | 38 | 38 | 38 |
| einsatzleiter tas JS Mo | 54 | 54 | 61 |
| einsatzleiter JS fichiers démarrage | 14 | 14 | 14 |
| einsatzleiter JS Ko démarrage | 7918 | 7927 | 8100 |
| einsatzleiter CSS Ko | 205 | 205 | 205 |
| einsatzleiter tâches>200 démarrage | 6 | 5 | 6 |
| einsatzleiter tâche max ms démarrage | 324 | 356 | 446 |
| einsatzleiter somme tâches ms démarrage | 3160 | 2885 | 3591 |
| einsatzleiter → @Disposition:Wochenplan REST | 5 | 5 | 5 |
| einsatzleiter → @Disposition:Wochenplan réseau calme ms | 1062 | 976 | 1172 |
| einsatzleiter → @Disposition:Wochenplan JS fichiers cumulés | 35 | 35 | 37 |
| einsatzleiter → @Disposition:Wochenplan JS Ko cumulé | 17473 | 17493 | 17810 |
| einsatzleiter → @Disposition:Wochenplan tâches>200 | 0 | 0 | 0 |
| einsatzleiter → @Disposition:Wochenplan tâche max ms | 190 | 189 | 184 |
| einsatzleiter → @Disposition:Wochenplan somme tâches ms | 887 | 662 | 864 |
| einsatzleiter → @Disposition:Wochenplan navigation | menue-eintrag-plan:ohne-tab | menue-eintrag-plan:ohne-tab | menue-eintrag-plan:ohne-tab |
| mitarbeiter login→prêt ms | 2078 | 1769 | 2010 |
| mitarbeiter login→réseau calme ms | 2572 | 2138 | 2497 |
| mitarbeiter REST jusqu'à prêt | 16 | 16 | 16 |
| mitarbeiter REST jusqu'à calme (5 s) | 27 | 27 | 27 |
| mitarbeiter tas JS Mo | 33 | 26 | 32 |
| mitarbeiter JS fichiers démarrage | 15 | 15 | 15 |
| mitarbeiter JS Ko démarrage | 8233 | 8242 | 8416 |
| mitarbeiter CSS Ko | 205 | 205 | 205 |
| mitarbeiter tâches>200 démarrage | 3 | 2 | 4 |
| mitarbeiter tâche max ms démarrage | 333 | 322 | 438 |
| mitarbeiter somme tâches ms démarrage | 1294 | 1240 | 1706 |
| mitarbeiter → heute REST | 5 | 5 | 5 |
| mitarbeiter → heute réseau calme ms | 404 | 416 | 432 |
| mitarbeiter → heute JS fichiers cumulés | 36 | 36 | 28 |
| mitarbeiter → heute JS Ko cumulé | 18111 | 18131 | 18119 |
| mitarbeiter → heute tâches>200 | 0 | 0 | 0 |
| mitarbeiter → heute tâche max ms | 145 | 138 | 154 |
| mitarbeiter → heute somme tâches ms | 290 | 228 | 355 |
| mitarbeiter → heute navigation | ma-tab-heute | ma-tab-heute | ma-tab-heute |
| mitarbeiter → plan REST | 2 | 2 | 2 |
| mitarbeiter → plan réseau calme ms | 90 | 84 | 122 |
| mitarbeiter → plan JS fichiers cumulés | 36 | 36 | 28 |
| mitarbeiter → plan JS Ko cumulé | 18111 | 18131 | 18119 |
| mitarbeiter → plan tâches>200 | 0 | 0 | 0 |
| mitarbeiter → plan tâche max ms | 0 | 0 | 68 |
| mitarbeiter → plan somme tâches ms | 0 | 0 | 72 |
| mitarbeiter → plan navigation | ma-tab-plan | ma-tab-plan | ma-tab-plan |

## C. Lectures/écritures au démarrage (tour 0, identiques sur les 3 builds)
perf51b einsatzleiter lectures démarrage (tour 0) : GET /rest/v1/app_state×24, POST /rest/v1/rpc/verlauf_anhaengen×12, POST /rest/v1/rpc/dokument_setzen×10, POST /rest/v1/rpc/dokumente_kopf_stand_fiche×10, POST /rest/v1/rpc/app_state_eigen_viele_lesen×8, POST /rest/v1/app_state×4, GET /rest/v1/role_permissions×2, POST /auth/v1/token×1, GET /rest/v1/rechte_katalog×1, GET /rest/v1/profiles×1, GET /rest/v1/plan_wochen×1, GET /rest/v1/app_config×1, POST /rest/v1/rpc/plan_wochen_lesen×1, POST /rest/v1/rpc/dispo_gruppe_seit_lesen×1, POST /rest/v1/rpc/dokumente_koepfe_stand_seit×1
perf51b mitarbeiter lectures démarrage (tour 0) : GET /rest/v1/app_state×10, POST /rest/v1/rpc/app_state_eigen_viele_lesen×5, GET /rest/v1/role_permissions×2, POST /auth/v1/token×1, GET /rest/v1/profiles×1, GET /rest/v1/rechte_katalog×1, POST /rest/v1/rpc/dokumente_wahlkoepfe_lesen×1, GET /rest/v1/plan_wochen×1, GET /rest/v1/app_config×1, POST /rest/v1/rpc/plan_wochen_lesen×1, POST /rest/v1/rpc/nicht_stoeren_lesen×1, POST /rest/v1/rpc/ln_ma_digital_an×1, POST /rest/v1/rpc/dokumente_ketten_lesen×1

## D. JS du démarrage, gzip (calculé sur les fichiers du build)
- 36 : Dispo 2223 Ko, MA 2295 Ko. Prod : Dispo 2282 Ko, MA 2354 Ko (+59 Ko, +2,6 %).
- Fichier d'entrée index (chargé AVANT le formulaire de connexion) : 139 Ko gzip au 36 → 427 Ko gzip en prod. geteilt baisse 1182 → 970 Ko. Du code est passé de geteilt dans index : le formulaire de connexion arrive plus tard ; le total après connexion est presque le même.

## E. Bissection du fichier d'entrée index (build seul, 103 commits first-parent ee18..51b7)
Script : bis-index.sh (arbre jetable, borne MAX_ASSETS levée SEULEMENT pour builder les commits intermédiaires qui avaient 141 assets ; rien de commité). Journal : bissection.log.
- dernier bon : 260ba81b2d (wagon t45) → index 138 Ko gzip
- FAUTIF : 8148f73663 = wagon m2/a2-modules-min-1113 @7a34054e35 → index 414 Ko gzip (puis 427 en prod)
- Cause (sourcemaps comparées) : src/lib/geraete-konto.js (dans le démarrage) importe maintenant
  `FORTSCHRITT_KEY` de ./tutorial/lauf.js et `ANGEBOTEN_SEITEN_KEY` de ./tutorial/seiten.js.
  lauf.js tire tutorial/kapitel/* et, par eux, les logic.js des modules (einsatzsteuerung 275 Ko, lohn 140, kraftstoff 125, koordination 123, unterkunft 123, lohn/nachweis 111, lib/verlauf 107, lib/lohn 107, woche 96…).
  index passe de 112 à 223 modules (1,5 Mo → 4,3 Mo de source). Liste : index-modules-ajoutes-8148.txt (111 modules).
- Toujours présent en prod 51b741141d (même import, lignes 61-62).
- Piste de correction (je ne modifie rien) : mettre les deux clés dans un petit fichier sans import (ex. tutorial/schluessel.js) importé par lauf.js, seiten.js ET geraete-konto.js ; le banc des préfixes garde sa résolution par import.

## F. Ouverture → formulaire de connexion visible (CPU ×4, 100 ms par requête REST, JS servi en local sans frein, 5 tours)
| mesure (médiane de 3) | Fee18 | F51b |
|---|---|---|
| einsatzleiter login→prêt ms | 2517 | 2825 |
| einsatzleiter ouverture→formulaire ms | 829 | 937 |
| einsatzleiter tâches>200 démarrage | 7 | 7 |
| einsatzleiter tâche max ms démarrage | 626 | 627 |
| einsatzleiter somme tâches ms démarrage | 3955 | 4579 |
| mitarbeiter login→prêt ms | 1930 | 1819 |
| mitarbeiter ouverture→formulaire ms | 619 | 821 |
| mitarbeiter tâches>200 démarrage | 3 | 4 |
| mitarbeiter tâche max ms démarrage | 300 | 414 |
| mitarbeiter somme tâches ms démarrage | 1225 | 1365 |
Tours : 36 MA 697/615/606/703/619, Dispo 829/858/624/684/845 ; prod MA 810/821/841/883/775, Dispo 912/937/962/841/1009.
Le téléchargement n'est pas freiné ici : sur réseau mobile, ajouter le temps de +288 Ko gzip dans le fichier d'entrée.

## G. Hotfix perf index @af47370afa contre prod 51b741141d (CPU ×4, 100 ms par requête, 5 tours, 19:59Z)
| mesure (médiane de 3) | G51b | Gaf47 |
|---|---|---|
| einsatzleiter login→prêt ms | 2629 | 2315 |
| einsatzleiter ouverture→formulaire ms | 923 | 799 |
| einsatzleiter login→réseau calme ms | 4813 | 4749 |
| einsatzleiter REST jusqu'à prêt | 16 | 16 |
| einsatzleiter REST jusqu'à calme (5 s) | 38 | 38 |
| einsatzleiter tas JS Mo | 58 | 58 |
| einsatzleiter JS fichiers démarrage | 14 | 14 |
| einsatzleiter JS Ko démarrage | 8100 | 8094 |
| einsatzleiter CSS Ko | 205 | 205 |
| einsatzleiter tâches>200 démarrage | 5 | 5 |
| einsatzleiter tâche max ms démarrage | 472 | 372 |
| einsatzleiter somme tâches ms démarrage | 3098 | 3050 |
| einsatzleiter → @Disposition:Wochenplan REST | 5 | 5 |
| einsatzleiter → @Disposition:Wochenplan réseau calme ms | 989 | 1024 |
| einsatzleiter → @Disposition:Wochenplan JS fichiers cumulés | 37 | 37 |
| einsatzleiter → @Disposition:Wochenplan JS Ko cumulé | 17810 | 17711 |
| einsatzleiter → @Disposition:Wochenplan tâches>200 | 0 | 1 |
| einsatzleiter → @Disposition:Wochenplan tâche max ms | 173 | 225 |
| einsatzleiter → @Disposition:Wochenplan somme tâches ms | 662 | 776 |
| einsatzleiter → @Disposition:Wochenplan navigation | menue-eintrag-plan:ohne-tab | menue-eintrag-plan:ohne-tab |
| mitarbeiter login→prêt ms | 1778 | 2095 |
| mitarbeiter ouverture→formulaire ms | 827 | 731 |
| mitarbeiter login→réseau calme ms | 2152 | 2600 |
| mitarbeiter REST jusqu'à prêt | 16 | 16 |
| mitarbeiter REST jusqu'à calme (5 s) | 26 | 26 |
| mitarbeiter tas JS Mo | 28 | 28 |
| mitarbeiter JS fichiers démarrage | 15 | 15 |
| mitarbeiter JS Ko démarrage | 8416 | 8410 |
| mitarbeiter CSS Ko | 205 | 205 |
| mitarbeiter tâches>200 démarrage | 4 | 4 |
| mitarbeiter tâche max ms démarrage | 423 | 328 |
| mitarbeiter somme tâches ms démarrage | 1371 | 1441 |
| mitarbeiter → heute REST | 5 | 5 |
| mitarbeiter → heute réseau calme ms | 329 | 361 |
| mitarbeiter → heute JS fichiers cumulés | 28 | 28 |
| mitarbeiter → heute JS Ko cumulé | 18119 | 18020 |
| mitarbeiter → heute tâches>200 | 0 | 0 |
| mitarbeiter → heute tâche max ms | 129 | 142 |
| mitarbeiter → heute somme tâches ms | 197 | 245 |
| mitarbeiter → heute navigation | ma-tab-heute | ma-tab-heute |
| mitarbeiter → plan REST | 2 | 2 |
| mitarbeiter → plan réseau calme ms | 82 | 114 |
| mitarbeiter → plan JS fichiers cumulés | 28 | 28 |
| mitarbeiter → plan JS Ko cumulé | 18119 | 18020 |
| mitarbeiter → plan tâches>200 | 0 | 0 |
| mitarbeiter → plan tâche max ms | 0 | 61 |
| mitarbeiter → plan somme tâches ms | 0 | 63 |
| mitarbeiter → plan navigation | ma-tab-plan | ma-tab-plan |
Tours (ouverture→formulaire / login→prêt) :
- G51b : m 872/1657, m 809/1669, m 871/1844, m 773/1778, m 827/1847, e 811/2629, e 1006/2747, e 957/2740, e 923/2335, e 806/2217
- Gaf47 : m 731/2283, m 732/2095, m 756/2212, m 661/1721, m 634/2076, e 801/2201, e 624/2854, e 688/2315, e 800/2114, e 799/2330
