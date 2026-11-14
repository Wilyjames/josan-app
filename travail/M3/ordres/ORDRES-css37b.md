# ORDRES-css37b — audit axe 2 (ordres reçus par M2.*) — rendu 26 (périmètre v2, synthèse en tête)

Lecture seule (halte). Prod = coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113 @536a7f2678. Auteur : M3.css37b. Format : travail/M4/audit/CONSIGNE.md (« branches orphelines »).

> ATTENTION (rendu 18) : les sections automatiques « REMPLACÉ » et « REFUSÉ » contiennent des faux positifs (le mot vise des lignes ou un nom de banc). Les sections 0.j et 0.k les corrigent ; en cas de conflit, les sections 0.* (vérifiées à la main) priment.

> PÉRIMÈTRE v2 (M3 05:39Z) : ma part = boîtes inbox/M2.a2-droits … inbox/M2.chef-profils-2 (23 boîtes, SOURCES-css37b-v2.txt 1re moitié) + travail/M2.*. inbox/M2 (boîte du coordinateur), passations et chef-36..39 : à M4. Les lignes déjà faites sur inbox/M2 restent ici, marquées « doublon M4 ». La section « ## V2 » ci-dessous filtre mes 23 boîtes.

## SYNTHÈSE V2 (mes 23 boîtes + travail/M2.*) — fonctions PAS EN PROD, vérifiées à la main

Ni en prod ni au 39 :
1. D1 lohn-mineurs, 7 règles de paie, lot ACCEPTÉ : m3/d1-lohn-mineurs-39-1113@734d02c181 (0.o)
2. D6 rattachement des heures par l'app, ordre du propriétaire : m2/a2-droits-d6app-1114@ede743d3c6 (0.e, 0.n)
3. Fautes mineures A2-droits-02/04/05/06 : fca815c8fa (0.j)
4. D3 koord (432920), D5, D13 = QCM Lohn 11.11 points 2 et 6 (0.a), D14, B5, t40e5, a7, L-D7 v2 (433000) : lots du 39 non montés (0.j, 0.m, V2)
5. T05 feuilles MA ZeitMeldung (0.l) ; T51-38 styles du tracker (0.l) ; T03 v2 + 432200 (0.k)
6. chunk-plan 39 : il bloque hotfix perf 2 et D15 fzteam (0.n)
7. FAUTE-14 doublons (duplikatNeuZuordnen) (0.j) ; P098-3 groupement Lohnabrechnungen par nom (0.p)
8. koepfe P2/direkt, l-perf, design-stamm5-refus, zero-g38 : PRIS au 39 par h0qw (0.h)
9. D26 : 11 migrations anciennes jamais renumérotées, dont 431200 W1 et 429920 (0.i)

Au 39 seulement : tutoriel 13 chapitres, T48 v2, D4 (432930), s-ki37, Josan G3, profil GF L5, rech 2025, lohn-04 + fzteam2, t10 Kaution.
Partiel en prod : le geste Retour sur les feuilles MA (seul MaterialMa) (0.p).
À NE PAS reprendre (exceptions du propriétaire 04:46Z) : AD-4 / Urlaub au prorata, 030100, T45, la vidéo.

## Méthode
- 905 branches citées « branche@sha » dans les messages M2* ; tête poussée (origin) jugée : ancêtre de la prod = EN PROD (428) ; contenu ≥ 90 % des lignes ajoutées présentes en prod = EN PROD par squash/reprise (93) ; sans code (21). Les EN PROD ne sont pas listés (preuve = ancêtre ou contenu, rejouable).
- Pour le reste : même test contre le 39 ; puis lecture des messages qui citent la branche : refus / remplacement / BON. « LOT EN PROD par une autre branche » = une autre branche du MÊME lot a sa tête en prod (fait mesuré ; le contenu n'est pas encore comparé).
- Une ligne SANS VERDICT n'est pas encore un oubli prouvé. La section 1 est vérifiée à la main, ligne par ligne.
- Aucun nom, aucun montant (sujets nettoyés).

Comptes : INDÉTERMINÉ 1 · AU 39 65 · LOT EN PROD par une autre branche 112 · REFUSÉ/ABANDONNÉ (mention) 32 · LOT DU 39 non monté (halte ; base plus récente que la prod) 8 · REMPLACÉ (mention) 26 · INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) 59 · ACCEPTÉ, PAS EN PROD 7 · CODE DE L'APP, aucun verdict lu — à vérifier 32 · AU 39 (par contenu, squash) 12

## 0. Vérifié à la main (preuve lue)

### 0.a ORDRES DU PROPRIÉTAIRE — Lohn, QCM du 11.11 (inbox/A/20261111T202043Z-M2-A-dvxj.md ; mise en œuvre promise par M2 : m2/lohn-entscheide-1111)

Le code de prod suit les réponses du QCM du **09.11** (src/lib/lnOptimierung.js:42-44), pas celles du **11.11**. La branche qui porte le 11.11, m2/lohn-entscheide-1111@f430fb0cae, n'est ni en prod ni au 39 (src/lib/lohnEntscheide1111.js absent des deux).

| source | ordre (en clair) | verdict |
|---|---|---|
| dvxj point 2 | plafond du supplément de nuit à 6 h par Schicht, dès le 01.10.2026 | **PAS EN PROD** : 86cba9abef src/lib/lnOptimierung.js:50 `NZ_MAX_6H = false` et :182 exige ce drapeau ET la date `nachtDeckelAb` → aucune donnée datée ne peut l'allumer. Porté par m2/lohn-entscheide-1111@f430fb0cae |
| dvxj point 6 | changement d'heure : heure de l'horloge (bis − von − pause) dès le 01.10.2026, au lieu du temps vécu | **PAS EN PROD** : prod compte le temps vécu (src/lib/lohn.js:696 et :1403 `gelebteMinuten`) ; `uhrzeitStattGelebtAb` absent de 86cba9abef et de 536a7f2678. Porté par m2/lohn-entscheide-1111@f430fb0cae |
| dvxj point 3 | AZK Aufbau reste au compte dès le 01.09.2026 | CODE EN PROD (src/lib/lnOptimierung.js:84 `azkImKontoGilt`, champ daté `azkVortragenAb`, src/lib/lnAbgleich.js:153) ; la date par défaut du code est le 01.12.2026 (lnAbgleich.js:152 `LN_OPT_AB`) — le 01.09 dépend des Stammdaten datées, NON lues (prod jamais ouverte) |
| dvxj points 9 et 12 | VMA Außendienst (code 999) et Werkstudent sans Zulagen, dès le 01.10.2026 | CODE EN PROD (lnOptimierung.js:52-53 ; champs datés `vmaAussendienstAb`, `werkstudentOhneZulagenAb`) ; défaut du code 01.12.2026 — le 01.10 dépend des Stammdaten datées, NON lues |
| dvxj points 1, 4, 5, 7, 8, 10, 11 | garder l'état de l'app / du plan | sans objet (rien à changer) |
| dvxj points 13, 14 | en attente | non tranché dans la source |
| 20261111T193500 RENDU m1/lohn-algo-okt-1111@d549498862 | règle des Stundenzettel réglable (défaut = prod) + 3 bogues du module lohn | **PAS EN PROD** ni au 39 (0/600 lignes) ; aucun verdict trouvé après le RENDU au chef de train |

### 0.b Autres lignes vérifiées à la main

| source | ce qui était demandé | verdict |
|---|---|---|
| 20261112T1219 VERDICT A.chef-lib « OUI tl-l-02 : a/tl-l-02-lib-1112 @6e249137a0 » | 4 portes de lecture déclarées STABLES dans src/lib/frische.js:108 (lecture de chat, horloge du gardien…) | **PAS EN PROD** : 86cba9abef src/lib/frische.js:108 inchangé (aucun des 4 noms) ; ni au 39 → **accepté, jamais monté** |
| 20261112T0903 RENDU A.chef-lib « a/kennzahlen-vorlauf-1112 @76bc1ee8f3 pour le train » | FAUTE kennzahlen : vorlauf.schlechtester corrigé | **PAS EN PROD** ni au 39 (0/24 lignes) ; aucun verdict trouvé |
| 20261112T0306 RENDU M2 « lohnexport GESAMT : m2/fix-lohnexport-typ-1111 @3ced1f26d4 » (+ banc @e5225555bf) | le total du Lohnexport = le CSV, plus d'écart muet | **PAS EN PROD** ni au 39 (3/213 lignes) ; aucun verdict trouvé |
| 20261113T1159 RENDU M2.a2-droits « 432360 @7c8cb15515 rejoué : 0 rouge neuf » | migration 432360 (Verlauf : sortie / Stundenlohn) | **PAS EN PROD** ni au 39 (3/214 lignes) ; aucun verdict trouvé |
| 20261113T0920 RENDU M1.ba-23 « T51 correctif assets @1b1f2a83c7 » | tracker projets (TrackerCockpit/Kurve/Los) | **PAS EN PROD** ni au 39 (0/29 lignes) ; aucun verdict trouvé |
| 20261113T1410 INFO « PASSÉ M1.a3-lib @d20c94e593 » | wagon 37 a3-lib (LN logic/management) | **AU 39 par contenu** (570/586 lignes dans 536a7f2678 ; 129/586 en prod) |
| 20261112T1409 INFO « T25 : je retire ma partie écran @38488fad31 (doublon de chef-lib-a @77c4060c61) » | écran T25 « Monat zu » | REMPLACÉ, **EN PROD** : 77c4060c61 ancêtre de 86cba9abef |
| 20261112T1729 RENDU « m2/nachweis-seul-1112 @7d652a5883 (= nw2, nachweis.js seul) » | fautes-app nachweis | REMPLACÉ, **EN PROD** : 7d652a5883 ancêtre de 86cba9abef |
| 20261112T1336 RENDU ba-14 « supabase.js sans repli prod @43e2e350fc (OUI chef-lib-a) » | a/off-l-03-lib : supabase.js sans repli vers la prod | **EN PROD** : 43e2e350fc ancêtre de 86cba9abef |
| 20261112T1745 RENDU fautes-serveur « P2 koepfe … NON proposé (pour la trace) » | m2/koepfe-direkt-1112 (migration 431370) | non proposé par l'auteur (gain trop faible) — rien à monter |
| 20261112T0911 RENDU « 429970 sortie du 34 (décision A) » | m2/zero-plan-woche-archiv-1112 (migration 429970) | sortie par décision A (collision de fonction) — rien à monter |

### 0.d URGENT / BLOQUE reçus par M2.* sans réponse liée (91 : 73 URGENT, 18 BLOQUE)

La plupart sont des ordres de fonctionnement (relève vers M1 le 13.11 04:40Z, SIGNAL-UEBERGABE, gels des trains 35-37, ARRÊT des lectures de prod 13.11 18:24Z, HALTE 14.11 04:48Z) : pas une fonction à mettre en prod. Les lignes qui nomment du code :

| source | ce qui était demandé | verdict |
|---|---|---|
| 20261113T0835 URGENT M1→M2.chef-37 « hotfix Quelle fehlt en prod @89ccf69722 » | fusionner le hotfix « source manquante » dans le train 37 | **EN PROD** : 89ccf69722 ancêtre de 86cba9abef |
| 20261113T0855 URGENT M1→M2.chef-37 « fusionner da87c48200 (3 hotfix en prod) » | fusionner 3 hotfix | **EN PROD** : da87c48200 ancêtre de 86cba9abef |
| 20261113T0853 URGENT M1→M2.chef-37 « express maj-ouverture @3df81ebcd3 » | fusionner l'express maj-ouverture | **EN PROD** : 3df81ebcd3 ancêtre de 86cba9abef |
| 20261112T1926 URGENT M1→M2 « NACH_32 418520 = @f5fe6a1d01 » | ordre des migrations 418520 | **EN PROD** par contenu (1/1 ligne) ; 86cba9abef:supabase/migrations/20261112418520_ba09_umbenennen_warueck_verwaltung.sql |
| 20261112T1935 BLOQUE A.chef-train « rouge neuf … hotfix sombre @5376b30437 » ; « css-403-405 @8ed3af3cb1 » | rouges neufs du train 35 | **EN PROD** : 5376b30437 et 8ed3af3cb1 ancêtres de 86cba9abef |
| 20261112T1924 BLOQUE M1.ba-12 « T04 @f8ecd0c7ad … je ne tiens pas, revert » | T04 (migration 418410) au train 35 | @f8ecd0c7ad **EN PROD** (ancêtre) ; le revert de T04 annoncé 19:21Z n'est pas vérifié ici |
| 20261112T1923 URGENT M1.ba-15 « T48 35 : 2 rouges corrigés @b32f4dc35f » | 2 rouges de T48 (bautagebuch/repository.js, diagnose/sammler.js) | **PAS EN PROD** (0/8 lignes) ; le rouge praefixliste de la prod nomme aujourd'hui un AUTRE fichier (modules/arbeitsunfall/warteschlange.js) → besoin actuel non prouvé |
| 20261113T0352 BLOQUE M1.ba-02 « la chaîne liens demande le drehbuch → NON ; décision t06 à M1/M2 » | décision t06 (drehbuch) | décision non trouvée dans les sources → **INDÉTERMINÉ** |
| 20261113T0312 BLOQUE M2.s-lib37 « orphelins (b) : lecture prod refusée ; requête prête travail/s-lib37/orph-mesure-b.sql » | mesure des fichiers orphelins en prod | non fait (lecture de prod interdite depuis) ; m2/s-lib37-waise-brouillon-1113@d33aa0e24f (migration 439990) **PAS EN PROD** |
| 20261114T0446 URGENT M4→M2.chef-37 « PROPRIÉTAIRE : TOUT DOIT RETOURNER en prod — plus de verdict LAISSÉ » | ordre du propriétaire : remettre en prod tout ce qui a été écarté, fonction par fonction | **EN COURS** : c'est l'objet de cet audit |

### 0.e DEMANDE reçues par M2 sans réponse — vérifiées à la main (produit)

| source | ce qui était demandé (simple) | état |
|---|---|---|
| inbox/M5/20261114T040435Z-M4-M5-9h4b.md (ordre du propriétaire 04:00Z, point 2) | D6 : rattacher dans l'app les heures sans nom (écran + droit dédié, sous AUS), pas par SQL | PAS EN PROD : m2/a2-droits-d6app-1114@ede743d3c6 et m2/a2-droits-d6-1113@891df8c8d3, ni en prod ni au 39 ; `ist_person_zuordnen` absent de @86cba9abef et de @536a7f2678 ; migration 20261113433120 absente de supabase/migrations @86cba9abef |
| inbox/M4/20261114T043129Z-M2_a2-droits-M4-du6x.md | D6 : la règle « la cellule gagne » efface un rattachement — la marque bat-elle une cellule ? | question ouverte, pas de réponse trouvée sur le bus ; code : voir ligne D6 ci-dessus |
| DEMANDE M2.a2-droits → M2.s-droits37 (FAUTE-A2-droits-03) | droit `sonder.verdienst_eigen` mort : standard [] sous interrupteur | DÉJÀ EN PROD : src/lib/rechteKatalog.js:91-93 et :270-283 @86cba9abef (interrupteur `rechte:verdienst_eigen_leer`, éteint par défaut) |
| inbox/A.chef-lib/20261111T114640Z-A-A_chef-lib-n672.md | migration 20261105030100 « ausstehend » | DÉJÀ EN PROD (dépôt) : supabase/migrations/20261105030100_audit_e4_verlauf_am_begrenzt.sql @86cba9abef ; pose en base non lue (lecture prod interdite) |
| (doublon M4) inbox/M2/20261112T103531Z (DEMANDE) | rafale de 8 notifications « Abweichung Ist/Soll » sur des dates passées : regrouper | DÉJÀ EN PROD : m2/ist-glocke-sammeln-1112@2ea59353f2 ancêtre de @86cba9abef (sous interrupteur, état en base non lu) |
| 20261112T142456Z (FAUTE VerbrauchWoche.jsx:236) | corriger VerbrauchWoche avant d'allumer kraftstoff:alarm_server | DÉJÀ EN PROD : m2/r7xm-1112@909ef5be1a ancêtre de @86cba9abef |
| 20261112T131833Z / 132122Z (questions au propriétaire ln-02, ln-07, pd-05) | GF juge les LN ? MA voit sa demande LN ? statistiker supprime ? | correction LN DÉJÀ EN PROD : m1/fix-ln-1112@7f3f73e5f4 ancêtre de @86cba9abef ; réponse écrite du propriétaire non retrouvée sur le bus |
| (doublon M4) inbox/M2/20261112T081718Z (PATCH rechteKatalog plan.archivieren) | droit « plan.archivieren » côté client | SANS OBJET : sa migration 429970 est sortie (doublon de 20261112402100, en prod) ; droit absent de src/lib/rechteKatalog.js @86cba9abef |

### 0.f ORDRES DU PROPRIÉTAIRE cités dans les messages reçus par M2 — vérifiés à la main

| source | ce qui était demandé (simple) | état |
|---|---|---|
| inbox/A.chef-train/20261111T194617Z-M2_hotfix-plansperre-A_chef-train-okod.md | écran pour régler la Sperre fonction par fonction (Helfer sans filtre) | DÉJÀ EN PROD : m2/hotfix-plansperre-1111@b4a24b5b58 ancêtre de @86cba9abef ; clé `plansperre.je_funktion` dans 7 fichiers src @86cba9abef (interrupteur, état en base non lu) |
| (doublon M4) inbox/M2/20261113T040149Z-M3-M2-pyda.md | LN papier par défaut, téléversé par le chef lui-même | DÉJÀ EN PROD : a/hotfix-ln-papier-1112@92499c14d7 ancêtre de @86cba9abef ; src/lib/lnPapier.js @86cba9abef (interrupteur `ln:vorbereitet_nur_auf_wunsch`, état en base non lu) |
| (doublon M4) inbox/M2/20261112T164233Z-M3-M2-trq4.md | réorganiser le module LN (« trop touffu ») | PAS EN PROD : concept seul, m3/ln-ordre-1112@cc9e1c2233 (docs), ni en prod ni au 39 ; aucun code écrit |
| inbox/A.chef-train/20261112T172858Z-M2_reste-non-fait-A_chef-train-3rtq.md | corriger le mode sombre | DÉJÀ EN PROD : m2/hotfix-dark-reste-1112@2b26e91edc ancêtre de @86cba9abef |
| inbox/M2.s-lib37/20261113T171125Z-M4-M2_s-lib37-pnro.md | exception ArbZG GF : au plus 4 jours de suite PAR BAUSTELLE | DÉJÀ EN PROD : src/lib/arbzgSchreiben.js:34 et :114 @86cba9abef ; supabase/migrations/20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql |
| inbox/M2.s-lib37/20261113T172502Z-M4-M2_s-lib37-ke6l.md | ArbZG : compter la pause réelle ; contrôle éteint jusqu'au nouvel OK | DÉJÀ EN PROD (code) : src/lib/arbzg.js:102-105 @86cba9abef ; migration 20261113432660 ; réallumage = décision du propriétaire, non donnée |
| inbox/A.chef-lib/20261112T122254Z-M2-A_chef-lib-lx2i.md | T47 : pause selon réglages, Baustelle payée au moins 8 h, exceptions par le Lohnmanager | DÉJÀ EN PROD (minimum 8 h) : src/lib/lohn.js:1442 `MINDEST_TAG_MINUTEN = 480`, src/lib/lohnarten.js:43 @86cba9abef ; les exceptions Lohnmanager non vérifiées une à une |
| (doublon M4) inbox/M2/20261112T135853Z-M1_ba-13-M2-g5vv.md | statistik d'une semaine : lire tout l'index du plan | DÉJÀ EN PROD : m1/ba-13-itfails-1112@19041a205e ancêtre de @86cba9abef |
| (doublon M4) inbox/M2/20261113T021044Z-M1-M2-vq2r.md | fiche AN : Meldung + bewertung/ursache/abschluss, jamais les massnahmen | DÉJÀ EN PROD (code) : migration 20261113432270 et src/__tests__/g20-1112/ @86cba9abef ; seul le dernier commit m1/ba-15-g20-1112@9329e34740 (docs/schalter/ETAT-CIBLE.json, 9 lignes) n'est pas en prod |
| inbox/M3.paiea39/20261113T202132Z-M2_chef-37-M3_paiea39-0xy0.md | congés : PAS de prorata, l'app ne réduit rien elle-même | RESPECTÉ : `urlaub_anteilig` absent de src @86cba9abef et @536a7f2678 |
| inbox/M2.chef-37/20261113T193650Z-M1_ba-18-M2_chef-37-srz8.md | conducteur du véhicule rempli par l'app à chaque attribution, avec historique | DÉJÀ EN PROD : migration 20261105010100 (selon le message ; posée en base non relu) |
| inbox/M2.nav37/20261113T173329Z-M4_hotfix-sakra-team-M2_nav37-bsiv.md | Sakra-Kanal dans le Team bureau | DÉJÀ EN PROD : m4/hotfix-sakra-team-1113@8fb128851d ancêtre de @86cba9abef |
| (doublon M4) inbox/M2/20261112T172546Z-M2_chef-serveur-2-M2-8pq6.md | permis TL/EL : classe et validité seules | DÉJÀ EN PROD : m2/fuehrerschein-tl-el-1112@d8072e3415 ancêtre de @86cba9abef ; migration 20261113432600 (interrupteur, état en base non lu) |
| inbox/M5/20261114T040435Z-M4-M5-9h4b.md point 2 | D6 : rattacher les heures sans nom par l'app | PAS EN PROD (voir 0.e) |
| inbox/A/20261111T202043Z-M2-A-dvxj.md | QCM Lohn 11.11, points 2 et 6 | PAS EN PROD (voir 0.a) |
| (doublon M4) inbox/M2/20261112T071652Z-A-M2-gamn.md (ordre du propriétaire 07:20Z) | Josan Assistant « nouvelle dimension » : constats à corriger | PARTIEL : plan m2/plan-smart-1112@b28ad9eb8b en prod ; kennzahlen désormais affichées (src/modules/kennzahlenSchirm/), zustaendigkeit lue (src/modules/assistent/zustaendig.js), tagesvers/maVers importés @86cba9abef. RESTE PAS EN PROD : titres de manuel en français cités par l'assistant, src/lib/assistent/handbuchIndex.js:16 « Index par tâche » @86cba9abef ; aucune branche de correction trouvée (« jamais écrit ») |
| (doublon M4) inbox/M2/20261113T040554Z-M1-M2-g3sk.md (« Où en est le SMART ? ») | plan d'allumage SMART, interrupteur par interrupteur, avec heures | code DÉJÀ EN PROD (selon le message, depuis le 35) ; état des interrupteurs en base non lu (lecture prod interdite) ; plan d'allumage avec heures non retrouvé sur le bus |
| (doublon M4) inbox/M2/20261113T040415Z-M1-M2-nizj.md | T51 « Projekte & Nachtrag » (Nachtrag-Tracker), oublié entre deux trains | DÉJÀ EN PROD : m1/t51-w2-1112@b65b8cf3cb ancêtre de @86cba9abef ; clé `projekte:nachtrag_tracker` dans 31 fichiers src (état en base non lu). La reprise T51-38 @1b1f2a83c7 (0.g) n'est pas en prod |
| (doublon M4) inbox/M2/20261113T041030Z-M3-M2-nw7x.md (« Tout allumer ») | allumer tous les interrupteurs LN du 36 | code DÉJÀ EN PROD (`ln:ordre_reiter` etc. dans src @86cba9abef) ; allumage = état en base, non lu |
| inbox/M2.chef-37/20261113T130624Z-M3_rech-M2_chef-37-v8mm.md | Rechnungsausgang v5 (hotfix du propriétaire) | DÉJÀ EN PROD : m3/rechnung-register-v5-1113@2217856c8b ancêtre de @86cba9abef ; src/modules/ln/registerV5.js présent |
| inbox/M2.chef-37/20261113T193812Z-M1_a3-sql-M2_chef-37-l9pb.md | « Urlaub beantragen » depuis l'écran Stunden du MA | DÉJÀ EN PROD : src/modules/maDesign2/mq.js:6 `stunden: true` et src/modules/maDesign2/stunden/Stunden.jsx:311 (bouton Urlaub) @86cba9abef |

### 0.g Lignes « CODE sans verdict » vérifiées à la main (suite)

| source | ce qui était demandé (simple) | état |
|---|---|---|
| (doublon M4) 20261112T133640Z-M1_ba-14-M2-wu5u (RENDU 35) | supabase.js : plus de repli codé vers la prod | DÉJÀ EN PROD (par contenu) : src/supabase.js:37-38 @86cba9abef ; les branches a/off-l-03-lib-1112@1bf1659c11 et m1/ba-14-supabase-repli-1112@0a34d925ab ne sont pas ancêtres (repris autrement) |
| 20261112T082046Z RENDU lohn-l-01 | chemin Lohn : lire les Einsätze par la source paie (cache par data) | PAS EN PROD : m2/zero-lohn-l-01-1112@cac6f0c1a8 ; src/modules/lohn/lohnMonatQuelle.js:53 @86cba9abef lit encore `allEinsaetze(data)` ; aucun verdict lu |
| (doublon M4) 20261112T141011Z-A_chef-lib-M2-jbzm (T25) | Diagnose : question avant de lever les verrous de mois | PAS EN PROD (client) : m2/t25-monat-zu-1112@38488fad31 ; src/modules/diagnose/sperrenRueckfrage.js absent de @86cba9abef. La migration 20261112431310 (v2) EST en prod |
| 20261112T073057Z-M2_reste-partiel-M1-p61q | plan : envoi strict après Versand (nachVersandStreng) | PAS EN PROD : m2/fix-nach-versand-client-1111@6578e2aa0a ; src/modules/einsatzsteuerung/nachVersandStreng.js absent de @86cba9abef ; aucun verdict lu |
| (doublon M4) 20261112T124320Z-A_chef-lib-M2-b708 (W1 v2 OUI) | Verlauf : page brute serveur + verlaufTabelle | PAS EN PROD : a/w1-verlauf-lib-1112@3600fbe41b (OUI) ni en prod ni au 39 ; migration 20261112431200 absente |
| 20261113T201303Z-M2_chef-37-M3_lnp3-644h | fix-verw-2 reste (AV-08/16/19/20/22/23) | PAS EN PROD : m3/fix-verw-2-reste-39-1113@f2213a7a23 ni en prod ni au 39 (lot du 39, halte) |
| (doublon M4) 20261112T174513Z-M2_fautes-serveur-M2-63py | koepfe direkt | PAS EN PROD : m2/koepfe-direkt-1112@01aaed3445 ni en prod ni au 39. CORRIGÉ (rendu 8 disait « abandonné ») : le verdict final inbox/M2.chef-37/20261113T195048Z-M4-M2_chef-37-h0qw.md le PREND au 39 (voir 0.h) |
| 20261112T091106Z-…-27x1 (archivage semaine) | archiver la semaine | DÉJÀ EN PROD : supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql @86cba9abef ; 429970 sortie (doublon) |
| 20261113T080252Z-M3_app37-M2_chef-37-wfug | T28 (sources vides, GF cockpit) | PAS EN PROD : m3/t28-39-1114@96ccacf84f (mon lot, livré sous halte) ; partie App.jsx jamais écrite |
| 20261114T044944Z-M2_s-droits37-M5-73j7 | D8 colonne « affecté » | PAS EN PROD : a/d8-1114@0c43792ded (halte) |
| m3/sicht-38-ui, m3/t31-t32-reste-38, m3/gf-profil-38-l6-1113-wip | bancs visuels / travail en cours | INTERMÉDIAIRE : bancs de contrôle, rien à monter (wip : voir ORDRES-gf38) |
| m2/s-lohn04-paie-1113@60fd119355, m3/paie-rouges-38-1113@9a72ad28b3 | rouges paie du 38 | DÉJÀ EN PROD (par contenu, repris par une autre branche) : src/modules/zeitbefund/spaeteKorrektur.js présent @86cba9abef |
| m1/ba-04-chantier-2-1111@54bf442e1a | Unterkunft : Soll du mois au prorata des jours (aup-uk-03) | DÉJÀ EN PROD (par contenu) : commentaire aup-uk-03 dans src/modules/dokumentation/buecher/unterkunft.js @86cba9abef |
| m2/s-lib37-waise-brouillon-1113@d33aa0e24f | migration « datei waise » | DÉJÀ EN PROD (dépôt) : une migration *waise* dans supabase/migrations @86cba9abef (numéro final, non le 439990 brouillon) |
| m3/t36-w1-37-1113@709dfbf88f | Speicher : vue « tous les fichiers » (W1-38) | PAS EN PROD : src/modules/dateien/speicherAlle.js absent de @86cba9abef et de @536a7f2678 ; déjà listé dans le RENDU 20261114T044128Z (11 lots du 38 absents) |
| m1/ba-04-chantier-1111@0e9e7fe4dd (et wagon 1 @f594927c7b) | projekte F1–F13, H2/H3 krank, Lohn-Monat | PAS EN PROD : ni @f594927c7b ni @0e9e7fe4dd ancêtres de @86cba9abef ou @536a7f2678 ; src/modules/durchfuehrung/krankZurueck.js, src/modules/projekte/lvGesendet.js, lvNachtragTuer.js, feldWert.js absents de @86cba9abef ; déjà compté par AX1-m1-2 (19 À REPRENDRE, RENDU 20261114T051950Z) |
| m2/zero-g10-verlauf-maske-1111@02e5d83bde | masque Lohn du Verlauf côté serveur (429910) | DÉJÀ EN PROD sous un autre numéro : supabase/migrations/20261112431350_m2_verlauf_lohn_verdeckt.sql et 20261112431410 @86cba9abef ; LAISSÉ par h0qw « 429910 (posé sous 431350) » |
| m2/fautes-app-nw-1112@f8b8e63c4b, m2/preuve-34-ensemble-1112@0c3793fefb | fautes app (hors ligne, material, LN) | PARTIEL : fichiers neufs material/LN/Postfach/Gerät présents @86cba9abef ; src/data/netzTot.js absent, la notion est reprise dans src/AuthGate.jsx:669 (`notausgangRef.netzTot`) ; reste non détaillé |

### 0.h VERDICT FINAL « ABANDONNÉS » (inbox/M2.chef-37/20261113T195048Z-M4-M2_chef-37-h0qw.md, tranché sur demande du propriétaire) — items PRIS au 39

| source | ce qui était décidé (simple) | état |
|---|---|---|
| h0qw | koepfe P2 + koepfe-direkt, réécrits sur 432400, numéro neuf | PAS EN PROD : m2/koepfe-direkt-1112@01aaed3445, m2/koepfe-mesure-1112@a05dca0217, m2/koepfe-schluessel-1112@5d4a47e3d6 ni en prod ni au 39 ; seule la P1 est en prod (supabase/migrations/20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql @86cba9abef) ; réécriture P2 « jamais écrite » (aucune branche trouvée) |
| h0qw | AD-4 prorata (Verwaltung), éteint derrière une clé | PAS EN PROD : m2/verwaltung-ad4-prorata-1111@825dde3edb. MAIS l'ordre du propriétaire de 04:46Z (inbox/M2.chef-37/20261114T044632Z) le range parmi les exceptions déjà refusées par lui (« l'Urlaub au prorata (AD-4, lohn:urlaub_anteilig) ») : NE PAS reprendre |
| h0qw | l-perf, après le hotfix index, ne garder que ce qui gagne | PAS EN PROD : a/l-perf-1111@3fadf21efd ni en prod ni au 39 ; aucun message après le verdict (aucune mesure nav37, aucun porteur nommé trouvé) |
| h0qw | smart-ki-36, code monté, clé éteinte | DÉJÀ EN PROD : m2/smart-ki-36-1112@c96bad0c29 et m2/smart-ki-schalter-1112@16e092c2cf ancêtres de @86cba9abef |
| h0qw | design-stamm5-refus, avec jeton App.jsx et contrôle visuel | PAS EN PROD : m3/design-stamm5-39-1113@568eb9e620 (livré, RENDU …4rov) ni en prod ni au 39 (halte) |
| h0qw | mod-tutorial comme base du tutoriel 13 chapitres | AU 39 (squash 9e0d3a17ff « tutoriel 13 chapitres », 19/19 fichiers src identiques à @536a7f2678), PAS EN PROD. CORRIGÉ : le rendu 10 disait « ni au 39 » (contrôle par ascendance seule, aveugle aux squash) |
| h0qw | zero-g38 PDF (429880), 431360, 20261108990000 : pris SI A.mig montre un apport | PAS EN PROD : m2/zero-g38-pdf-1111@aa0d06acb9 ; preuve A.mig non trouvée sur le bus |
| h0qw | « la vidéo » : à décrire par M3 avant verdict | réponse non trouvée sur le bus |

### 0.i D26 « anciens sans successeur » (RÉPARTITION audit 38/39, inbox 20261113T191933Z, ligne D26) — destinés au 39, porteurs à nommer

| source | ce qui était décidé (simple) | état |
|---|---|---|
| D26 | migrations anciennes à reprendre au 39 sous numéros neufs > 432910 : 431200 (W1), 422200, 429920 (alarme miroir KV, g42), 429943, 428600, 404700, 421910, 421920, 421940, 421960, 426100 | PAS EN PROD ni au 39 : aucun de ces numéros dans supabase/migrations @86cba9abef ni @536a7f2678 ; au-dessus de 432910 le 39 n'a que 432930 et 432960 (autres sujets) → numéros neufs « jamais écrits » |
| D26 | branches de code en TRI : l-revue-b, ba-01-ma (et mod-tutorial, l-audit-mix, fix-verw-2 : voir 0.g / 0.h) | PAS EN PROD : m2/l-revue-b-39-1113@9a17bb3528, m1/ba-01-ma-39-1113@24ddf42099 (05:56Z), m1/ba-01-ma-propre-1112@d6037fbe43 ni en prod ni au 39 |
| D26 | ABANDON déclaré : 429910, 429880, 431370 koepfe-direkt | 429910 DÉJÀ EN PROD sous 431350 ; 429880 et 431370 : REPRIS par le verdict plus tardif h0qw (19:50Z) « PRIS au 39 si apport » / « PRIS » — voir 0.h |
| contrôle « LOT EN PROD par une autre branche » | lignes à contenu 0 % mais lot déclaré en prod | vérifiées à la main pour le code de l'app : m1/t10-1112@7de99897b9 (src/modules/unterkunft/kautionSchluessel.js) AU 39 seulement, PAS EN PROD ; m1/ba-19-t38r16-1113@b909d071fb : purge R2 432380 PAS EN PROD (432340 en prod) ; m2/josan-ja7-rp-1112@88f6c955cc : DOUBLON déclaré de @85432aea74, qui EST en prod (src/modules/assistent/vorwarnen.js @86cba9abef) ; T18 : workers/sicherung et scripts/sicherung/hochladen.mjs en prod, .github/workflows/sicherung-taeglich.yml absent (workflow « éteint sans GO ») ; les autres lignes à 0 % ne portent que scripts, mesures, captures ou patches (aucun code de l'app) |

### 0.j CORRECTION de la section « REMPLACÉ » (règle automatique trompée : « remplacer N lignes » n'est pas « lot remplacé »)

| source | ce qui était demandé (simple) | état |
|---|---|---|
| 20261114T010947Z-M2_chef-37-M4-ol4w | L-D7 v2 : droit « Lohnfreigabe brutto » (migration 433000 + kvEigen.js) | PAS EN PROD : m4/r-paie-ld7-39-1113@11e86fb780 ni en prod ni au 39 ; supabase/migrations/20261113433000_ld7_lohnfreigabe_brutto_recht.sql absent de @86cba9abef et @536a7f2678 |
| 20261113T121344Z-M1_ba-24-M2_s-lib37-a7hb | FAUTE-14 doublons : réattribuer un doublon (duplikatNeuZuordnen.js neuf) | PAS EN PROD : m2/a2-plan-09-nacht-1113@a51c55cd1f ni en prod ni au 39 ; src/lib/duplikatNeuZuordnen.js absent de @86cba9abef et @536a7f2678 |
| 20261114T033403Z-M2_chef-serveur-2-M2_chef-37-ndil | chunk-plan 39 : 140 → 127 fichiers (performance de chargement) | PAS EN PROD : m2/chef-serveur-2-chunkplan-39-1114@26563862fb ni en prod ni au 39 ; « demodata » absent de scripts/lib/chunk-plan.mjs @86cba9abef |
| 20261112T110451Z-M2_fautes-app-M2_smart-f3-c4q4 | W12-var : 5 remplacements styles.js + maPremium.js:126 | PAS EN PROD sous cette branche : m3/css-var-1112@36b3475d66 ni en prod ni au 39 ; reprise éventuelle par css-finir (VERDICT 20261112T205333Z) non vérifiée |
| m1/ba-01-ma-39-1113@24ddf42099, m3/paie-39-d15-1113@bff1f868d8 | wagons du 39 (a2-ma, D15) | AU 39 en version antérieure (ba-01-ma @c59c229e75, D15 @0bcc3d8bb7 dans l'historique de @536a7f2678) ; les têtes plus récentes ne sont pas montées (halte) |
| m3/paie-39-d13-1113@4a470c5e4e, m2/s-koord-d3-39-1113@d1daac97e4, m1/ba-22-d5-39-1113@a25007278a | wagons du 39 (D13, D3 koord, D5) | PAS EN PROD ni au 39 en tête ; lots du 39 non montés (halte) |
| m3/t28-39-1114@96ccacf84f, m3/t31-39-1113@1a31f73280 | mes lots T28 / T31 | PAS EN PROD ni au 39 (livrés sous halte) |
| 20261113T160203Z-M2_a2-droits-M4-6be9 | FAUTES mineures A2-droits-02, -04, -05, -06 (droits : miroir verwaltung, menu après la table des droits, panne réseau ne ferme plus le domaine, « Kein » sur un domaine partagé) | PAS EN PROD ni au 39 : fca815c8fa (porté par m2/a2-droits-min37-1113@7b1149a1ea) non ancêtre ; clé `rechte:menue_erst_nach_tabelle` et marques A2-droits-02/05/06 absentes de src @86cba9abef et @536a7f2678 (8 fichiers src/lib + ModuleJeProfil.jsx) |
| m1/a3-sql-fix-1113@63a584b228 | notiz véhicule (432410) | REMPLACÉ et EN PROD : renuméroté 432910 (ba-24), supabase/migrations/*432910* présent @86cba9abef |
| m3/t45-37-1113@e7ad8b75dc | T45 (1 ligne App.jsx) | ABANDONNÉ (RENDU 20261113T182934Z « T45 abandon ») |
| m1/a3-lib-fix-1113@f32dc0cf2f | a3-lib fix (13 fichiers) | AU 39 par m1/a3-lib-38-1113@d09782d982 (abe2f9b850 dans l'historique de @536a7f2678) ; l'égalité du contenu n'est pas vérifiée |
| m2/p-off-l-*, m2/p-tl-l-*, m2/chef-profils-2-1111, m3/audit-admin-1111, m1/rendu-37-1113, m3/vitesse-w2-37-1112 | profils / outils / rapports | aucun fichier src ni migration (vérifié par git diff) : rien à monter |
| m2/fuehrerschein-maske-1112@132839665b | permis, étage 1 | vrai remplacement : par m2/fuehrerschein-tl-el-1112, EN PROD (voir 0.f) |

### 0.k CORRECTION de la section « REFUSÉ » (le mot « refus » figure souvent dans un NOM de lot ou de banc : « l-refus-6 », « actif puis refusé »)

| source | ce qui était demandé (simple) | état |
|---|---|---|
| h0qw (0.h) | design-stamm5-refus, l-perf, AD-4 prorata | NON refusés : PRIS au 39 par le verdict final ; PAS EN PROD (voir 0.h) |
| 20261113T044919Z-M2_a2-droits-M1-qopm | A2-droits mineures (m2/a2-droits-1113@fca815c8fa) | NON refusé (« l-refus-6 » = nom de banc) ; PAS EN PROD (voir 0.j) |
| 20261112T023743Z-M1_ba-03-A-53x4 | ba-03-paie, lot nommé « actif puis refusé » | NON refusé ; PAS EN PROD : m1/ba-03-paie-1111@b1283eea7a (4/600 lignes) ; déjà compté par AX1-m1-2 (33 À REPRENDRE) |
| 20261111T223736Z-M1_ba-05-A-c6xf | ba-05-material : seule la partie migrations est annulée (portée ailleurs) | code PAS EN PROD : m1/ba-05-material-1111@371e5ebea4 (4/600 lignes) ; déjà compté par AX1-m1-2 (32 À REPRENDRE) |
| 20261113T103932Z-M2_chef-37-M1_ba-24-vod4 | T03 v2 (signaler un problème) sorti du 37 par revert, renvoyé au 38 avec 432200 | PAS EN PROD : m1/ba-18-t03-v2-1113@f70bdbf473 ni en prod ni au 39 ; 432200 absente de @86cba9abef et @536a7f2678 ; listé parmi les « 11 absents du 38 → 39 » (VERDICT 20261114T044325Z) |
| (doublon M4) 20261112T174904Z-A_u-app3-M2-yn9d | fzteam : ancienne branche abandonnée, remplacée par fzteam2 | vrai remplacement : a/u-app3-fzteam2-1112@e88cab1776 AU 39, PAS EN PROD |
| 20261111T232416Z-A-A_chef-train-d4y7 | ba-06-verwaltung (squash au 33a) | PAS EN PROD par contenu (12/600 lignes, manque src/modules/dat…) ; cité parmi les orphelins du VERDICT COMPLÉMENT 20261113T180221Z |
| 20261113T025227Z-M1_ba-20-M2_chef-36-kltw | T48 v2 (Bautagebuch, <select> maison) | PAS EN PROD ; AU 39 par contenu (BautagebuchBuero/Eintrag/Knopf.jsx présents à @536a7f2678, 595/600 lignes) : m1/ba-20-t48-v2-1113@5eb5aae7b2 ; besoin non prouvé (voir 0.d) |

### 0.l V2 — lignes CODE de mes 23 boîtes vérifiées à la main

| source | ce qui était demandé (simple) | état |
|---|---|---|
| 20261113T221059Z-M1_ba-22-M2_chef-37-0h7b | T05 : les deux feuilles du Mitarbeiter (ZeitMeldung) dans Stunden, destiné au 39 (« T05→39 », RENDU 20261113T182934Z) | PAS EN PROD ni au 39 : m1/ba-21-T05-37-1113@2fc7d0d5d7 ; src/modules/zeitMeldung/ZeitMeldung.jsx absent de @86cba9abef et @536a7f2678 |
| 20261113T092029Z-M1_ba-23-M2_chef-38-nx3b | T51-38 : feuilles de style du Nachtrag-Tracker posées dans <head> | PAS EN PROD ni au 39 : m1/ba-23-T51-37-1113@1b1f2a83c7 ; trackerStil.js existe @86cba9abef mais l'appel `trackerStilEinsetzen("t51-tracker")` manque dans src/modules/projekte/components/TrackerLos.jsx |
| 20261114T042947Z-M3_gf38-M2_chef-37-aqo3 | gf38 L6 (travail en cours) | wip : voir ORDRES-gf38 / VERIF-paiea39 (12 PAS EN PROD) ; non recompté ici |
| 20261113T213600Z-M3_app37-M2_chef-37-7zoa | D13 = ordres Lohn QCM 11.11 | PAS EN PROD (voir 0.a) |
| 20261113T080252Z-M3_app37-M2_chef-37-wfug | T28 | PAS EN PROD (mon lot, halte) |

### 0.m V2 — DEMANDE / URGENT / BLOQUE sans réponse dans mes 23 boîtes (70 ; 44 hors routine) — lignes produit vérifiées

| source | ce qui était demandé (simple) | état |
|---|---|---|
| inbox/M2.chef-37/20261114T044632Z (URGENT M4, ordre du propriétaire 04:46Z) | TOUT doit retourner en prod : plus de verdict « LAISSÉ », seulement DÉJÀ (preuve) ou REPRIS ; exceptions écrites : la vidéo, Urlaub au prorata (AD-4, lohn:urlaub_anteilig), 030100, T45, R1 unterkunft / kvs:lohnsaetze / Q1 / Q4 | consigne en cours ; appliquée ici : AD-4 sorti des REPRIS (0.h) ; T45 confirmé abandonné (0.j) |
| inbox/M2.a2-droits/20261114T040827Z (M5, réponse du propriétaire) | D6 : écran de rattachement, concept court avant tout code | PAS EN PROD (voir 0.e) |
| inbox/M2.chef-36/20261112T234850Z | train 36 : ba-02 (t06/p015) et T04 absents | DÉJÀ EN PROD : m1/ba-02-t06-1112@c328204190 et m1/ba-12-t04-t37-1112@d1b9158369 ancêtres de @86cba9abef |
| inbox/M2.chef-37/20261113T093741Z (BLOQUE) | wagon a2-durch-fix hors du 37 | DÉJÀ EN PROD : m2/a2-durch-fix-1113@80cf833881 ancêtre de @86cba9abef |
| inbox/M2.chef-37/20261113T075143Z (BLOQUE) | Josan L06+L07 pas vert pour le 37 → 38 ? | AU 39 : m3/josan-g3-38-1113@df757e4e47 (11726733ea dans l'historique de @536a7f2678), PAS EN PROD |
| inbox/M2.chef-37/20261113T200446Z, 201344Z | D5 : planSenden sous clé ; épingle d4 6→8 | PAS EN PROD ni au 39 : m1/ba-22-d5-39-1113@a25007278a (halte) ; questions sans réponse lue |
| inbox/M2.audit-lib/20261112T230345Z | lohn-04 (+fzteam2) : conflit rechte-saat avec smart-ki | AU 39 : m2/fix-lohn-04-1112@e3959c8da8 et a/u-app3-fzteam2-1112@e88cab1776, PAS EN PROD |
| inbox/M2.chef-37/20261113T071914Z | 030100 OUI (a) ; inscrire tous les lots rendus dans WAGONS | 030100 : exception du propriétaire (laissée) ; fichier présent au dépôt @86cba9abef (0.e) |
| inbox/M2.chef-37/20261113T080252Z | W2 MonatView : au 38 ou après t28 ? | répondu par M3 (INFO 20261113T080500Z « W2 au 38 ») ; pas recompté |
| les autres (SIGNAL-UEBERGABE, RELÈVE, TRANSFERT, parts de suite, points d'étape, hotfix déjà en prod 89ccf69722 / 3df81ebcd3 / da87c48200, mesures CSS du chef-preuves) | routine ou déjà traité en 0.d | rien à monter |

### 0.n V2 — travail/M2.* (21 dossiers) : patchs, plans et travaux arrêtés

| source | ce qui était demandé / promis (simple) | état |
|---|---|---|
| travail/M2.a2-droits/a2-droits-03-rechteKatalog.patch | FAUTE-A2-droits-03 (droit mort) | DÉJÀ EN PROD : src/lib/rechteKatalog.js:91-93 et :282-283 @86cba9abef (sous interrupteur) |
| travail/M2.a2-droits/ETAT-D6-HALTE.md, D6-CONCEPT-ECRAN.md | D6 rattachement : reste jeton rechteKatalog l.115/l.174, 4 bis, rendu nav, relecture A.mig, montage | PAS EN PROD : m2/a2-droits-d6app-1114@ede743d3c6 ; 5 étapes « jamais faites » (halte) |
| travail/M2.a2-droits/RENDU-D4-39.md | D4 : Rückzahlung seulement si genehmigt (432930, clé AUS) | AU 39 : ec626b1503 dans l'historique de @536a7f2678 ; PAS EN PROD (432930 absente de @86cba9abef) |
| travail/M2.a2-droits/RENDU-A8.md | A8 : 403 en console sous EIN | défaut du BANC seulement, aucun fichier de l'app : rien à monter |
| travail/M2.s-droits37/RENDU-D3-HALTE-d1daac97e4.md | D3 koord (migration 432920 v2, jamais posée ; 1 ligne rechteKatalog) | PAS EN PROD ni au 39 : m2/s-koord-d3-39-1113@d1daac97e4 ; restent : merge de e62014b12c, suite hors nav 6543, nav 326 |
| travail/M2.chef-serveur-2/chunk-plan/PLAN-39.md | chunk-plan : libérer 13 places sous la borne MAX_ASSETS 140 (sw.js) ; sans lui, hotfix perf 2 (+2) et D15 fzteam (+1) sont BLOQUÉS | PAS EN PROD ni au 39 : m2/chef-serveur-2-chunkplan-39-1114@26563862fb ; OUI de M4 sur l'épingle r35 ① non trouvé |
| travail/M2.chef-serveur-2/perf-index/diff-src-lib.patch | perf : clés du tutoriel dans tutorial/schluessel.js | DÉJÀ EN PROD : src/lib/tutorial/schluessel.js @86cba9abef |
| travail/M2.s-lohn04/PASSATION.md | C6 « bestätigt ein Richter » : 4 bis (1049 bancs) interrompu, à rejouer | code DÉJÀ EN PROD (clé `bestaetigt_ein_richter` dans 5 fichiers src @86cba9abef) ; preuve 4 bis jamais rejouée |
| travail/M2.s-ki37/PASSATION.md | s-ki37 : code fini, manque la preuve finale | AU 39 : m2/s-ki37-1113@3af1091e43 ; PAS EN PROD |
| travail/M2.nav37, nav37b, s-*37, a2-*, t34-a | listes de bancs, journaux, rendus navigateur | INTERMÉDIAIRE : aucun code de l'app |

### 0.o V2 — ordres du propriétaire cités dans mes 23 boîtes (complément de 0.f)

| source | ce qui était demandé (simple) | état |
|---|---|---|
| inbox/M2.chef-37/20261113T223038Z-M3_paiea39-M2_chef-37-b72x (RENDU D1, lot ACCEPTÉ 14af4c53c ; verdict chef-39 « 8 clés OUI ») | D1 lohn-mineurs : 7 règles de paie, chacune sous sa clé AUS (wartezeit_krank_baustelle, buero_fixgehalt_unbezahlt, uez_je_tag, grundlohn_je_satz, vertrag_verlauf_nachtrag, glocken_nur_lohn, …) ; Urlaub au prorata SORTI (« Non, c'est à enlever ») | PAS EN PROD ni au 39 : m3/d1-lohn-mineurs-39-1113@734d02c181 ; src/lib/lohnMineurs.js absent de @86cba9abef et @536a7f2678. Le retrait du prorata est conforme |
| inbox/M2.chef-37/20261113T070851Z-M3-M2_chef-37-l7ym | LN : aucun LN « vorbereitet » sauf commande ; le LN-Manager peut toujours téléverser le papier, plusieurs fois, avec sa période | DÉJÀ EN PROD : src/lib/lnPapier.js et src/lib/lnPapierMehrfach.js @86cba9abef (interrupteurs, état en base non lu) |
| inbox/M2.a2-durch/20261114T013422Z-M4-M2_a2-durch-j2wv | « P0 / ohne Pause » : lohn:ohne_pause_schicht | ALLUMÉ en prod 01:33Z selon M4 (état en base non relu) ; code en prod depuis n°6 |
| inbox/M2.chef-37/20261114T020546Z-M4-M2_chef-37-4a0x | Rechnungsausgang v5 allumé après « charger une fois le vrai fichier » | code DÉJÀ EN PROD (0.f) ; questions (a) onglet 2025, (b) Stornobearbeitung : réponse « laisse les factures de 2025 » → m3/rech-2025-39-1114@e8902c0214 AU 39, PAS EN PROD |
| inbox/M2.chef-37/20261114T041421Z-M3-M2_chef-37-hfea | « profil GF restructuré » | AU 39 : m3/gf-profil-38-l5-1113@5839139f7c (6d65918217), PAS EN PROD |
| inbox/M2.chef-37/20261113T055903Z-A_mig-M2_chef-37-ixut | « les classes vont dans LA MÊME migration que les tables » (T38/R16) | DÉJÀ EN PROD : supabase/migrations/20261113432340_t38r16_klassen_system_und_reprise.sql @86cba9abef ; la purge R2 432380 reste PAS EN PROD (0.i) |
| inbox/M2.a2-droits/20261113T225433Z, 224339Z | D6 : « à qui va l'heure », « paie par l'app, jamais par SQL », « le Lohnmanager » | PAS EN PROD (0.e / 0.n) |

### 0.p V2 — lignes « LOT EN PROD par une autre branche » de mes boîtes, vérifiées par contenu

| source | ce qui était demandé (simple) | état |
|---|---|---|
| 20261111T195413Z RENDU PR-ma-f-03 | MA : le geste Retour (Android / bouton du navigateur) ferme la feuille ouverte au lieu de quitter l'onglet | PARTIEL : le crochet existe (src/modules/maB3/rueckTaste.js @86cba9abef) mais seul src/modules/maB3/MaterialMa.jsx l'utilise ; MaHeute.jsx, MaC2EinreichenBlatt.jsx, MaC2Suche.jsx, maB3/Blatt.jsx, maDesign2/Blatt.jsx, NotificationBell.jsx sans lui. Branche m2/zero-pr-ma-f-03-1111@73f6f6dc42 (10/25 lignes en prod, idem au 39) |
| 20261111T195413Z RENDU PR-ma-f-05 | MA : style ma-app.js | DÉJÀ EN PROD (1/1 ligne, src/styles/ma-app.js) |
| 20261112T081917Z (P098-3) | Lohnabrechnungen : grouper par Mitarbeiter avec le NOM en titre et la recherche par nom (au lieu de l'identifiant) | PAS EN PROD ni au 39 : m2/zero-p098-3-lohn-gruppe-1111@a3f63c7349 ; src/modules/lohn/lohnabrechnungen.js et `lohnabrechnungenGruppen` absents de @86cba9abef et @536a7f2678 |
| 20261113T095701Z (a2-plan-14) | FAUTE-14 doublons | PAS EN PROD (voir 0.j) |
| v03, v04, v06, v14, v16, v18, parcours-020, rouges-p001-025, zero-pr-off-f-01/04, allumage-37, audit-dispo | bancs de preuve, rapports | aucun fichier src ni migration (git diff) : rien à monter |
| 20261112T225034Z (REFUSÉ par mention) m3/vitesse-w1-1112@fcd265a9ee | W1 vitesse : borne du Verlauf arrondie à la minute (cache) | DÉJÀ EN PROD : src/lib/verlaufTabelle.js:215 @86cba9abef (« refus » = faux positif) |
| 20261113T044718Z (REFUSÉ par mention) m2/piege-proxys-1112@497c453ffc ; m3/audit-buero-1111@573ca2b0a1 | outil du piège réseau ; rapport d'audit | aucun fichier src ni migration : rien à monter |
| 20261114T015840Z (REFUSÉ par mention) m1/a3-lib-38-1113@e1d37722ca | a3-lib | AU 39 (abe2f9b850 dans l'historique de @536a7f2678), PAS EN PROD |

### 0.c Premières lignes vérifiées

| source | ce qui était demandé | verdict |
|---|---|---|
| 20261111T215003Z… FAUTE audit-plan F-PLAN-11 ; décision 20261111T2301 « F-PLAN-11 = A.l-audit-mix (ba-02 retire) » | l'avis d'affectation doit partir pour le PREMIER JOUR planifié, pas le premier Kasten (planStille.js:73) | **PAS EN PROD** : prod @86cba9abef src/modules/einsatzsteuerung/planStille.js sans tri par jour. Correctif écrit et retiré : m1/ba-02-avis-tag-1111@07776d297c (planStille.js + banc f-plan-11-avis-erster-tag). Porteur nommé A.l-audit-mix : le correctif (tri par jour puis heure de début) EST écrit sur a/l-audit-mix-1111@d2c7aba6e7 (planStille.js), jamais monté ; RENDU l-audit-mix v1 (HALTE) 14.11 05:00Z → **accepté, écrit, pas en prod** |
| 20261114T0449 RENDU « BON Zentrale 390 @8d266b1e65 … RENDU sans pose (HALTE) » | bande Zentrale à 390 px (débordement, voile) | **PAS EN PROD** — BON, non posé à cause de la halte : m4/hotfix-zentrale-390-1114@8d266b1e65 (ZentraleBand.jsx + zentraleBand.css + banc ; 0/118 lignes en prod) |
| 20261114T0455 VERDICT « 433130 R2 purge : OUI FINAL @e29b453286 — HALTE : pas de montage » | purge R2 (migration 433130 + bancs purge_kopf) | **PAS EN PROD** ni au 39 — OUI final, non monté (halte) : m3/r2-purge-38-1113@e29b453286 |
| (doublon M4) 20261112T125558Z-A_mig-M2-x07d VERDICT « 431200 W1 : OUI » | migration 431200 verlauf_seite_brut (page de Verlauf côté serveur) | **PAS EN PROD** : aucune migration 431200 ni « verlauf_seite_brut » dans 86cba9abef:supabase/migrations ; portée par m3/perf-w1-verlauf-1112 / a/w1-verlauf-lib-1112@3600fbe41b (même constat chez ORDRES-app37 l.15) |
| 20261111T101739Z-M2_chef-serveur-A-yxmr | relevés du chef-serveur (CHEF-SERVEUR-1111/*, RELEVE-*.md) | INTERMÉDIAIRE : 18 fichiers de documentation/relevé, aucun code ; rien à monter |
| 20261111T100727Z-M2_chef-preuves-A-adu8 | preuves css-contraste (29 bancs *.rouge.test.js, docs/mesures) | INTERMÉDIAIRE : bancs de preuve rouges, pas un livrable |
| 20261111T101423Z-M2_chef-profils-b-A-5dt1 | sondes profils gf-f (20 bancs *.rouge.test.js, docs/PROFILS) | INTERMÉDIAIRE : bancs de preuve rouges, pas un livrable |

## V2 — mes 23 boîtes (inbox/M2.a2-droits … M2.chef-profils-2) : branches citées, PAS EN PROD — 69

| source | lot | verdict |
|---|---|---|
| 20261114T045523Z-M3_rech-M2_chef-37-0xwi | lot r2-purge-39 | ACCEPTÉ, PAS EN PROD — m3/r2-purge-38-1113@e29b453286 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261113T080252Z-M3_app37-M2_chef-37-wfug | lot T36 | CODE DE L'APP, aucun verdict lu — à vérifier — m3/t28-37-1113@c8d52e866e ; mesure prod : PAS EN PROD (0/164 lignes, manque surtout : src/modules/statistik/__te |
| 20261113T092029Z-M1_ba-23-M2_chef-38-nx3b | lot T51-38 | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-23-T51-37-1113@1b1f2a83c7 ; mesure prod : PAS EN PROD (0/29 lignes, manque surtout : src/modules/projekte/compon |
| 20261114T042947Z-M3_gf38-M2_chef-37-aqo3 | lot gf38 | CODE DE L'APP, aucun verdict lu — à vérifier — m3/gf-profil-38-l6-1113-wip@980f30a712 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : src/modules/koordination/g |
| 20261113T213600Z-M3_app37-M2_chef-37-7zoa | lot paie-39-d13 | CODE DE L'APP, aucun verdict lu — à vérifier — m2/lohn-entscheide-1111@f430fb0cae ; mesure prod : PAS EN PROD (2/471 lignes, manque surtout : src/modules/lohn/__tests__ |
| 20261113T221059Z-M1_ba-22-M2_chef-37-0h7b | lot train39 | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-21-T05-37-1113@2fc7d0d5d7 ; mesure prod : PAS EN PROD (4/509 lignes, manque surtout : src/modules/zeitMeldung/__ |
| 20261114T044003Z-M4_r-paie-39-M2_chef-37-fhhd | lot paie-39 | LOT DU 39 non monté (halte ; base plus récente que la prod) — m4/r-paie-d14-39-1113@649e5ef7a2 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T005913Z-M3-M2_chef-37-vkwo | lot B5 | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/b5-entscheidung-39-1113@704907f1ed ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T032958Z-M3_lnp3-M2_chef-37-gtma | lot fix-verw-2-39 | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/fix-verw-2-reste-39-1113@f2213a7a23 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T043443Z-M3_t40e5-M2_chef-37-sg4b | lot t40e5 | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/t40-e5-39-1113@7600c78db4 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T032307Z-M4_r-paie-39-M2_chef-37-mcqb | lot train39 | LOT DU 39 non monté (halte ; base plus récente que la prod) — m4/r-paie-a7-39-1114@ae9ae0e96b ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261112T230439Z-A_chef-uniques-M2_audit-lib-hid9 | lot train-36 | AU 39 — a/chef-uniques-fzteam35-1112@2d0a29b227 ; mesure prod : AU 39 (pas encore en prod) |
| 20261112T230431Z-A_chef-uniques-M2_chef-36-8ucu | lot train-36 | AU 39 — a/chef-uniques-wochenarchiv-idem-1112@e07f9f82cd ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 | AU 39 — a/g3-lib-1112@02c25e87c1 ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T042146Z-M1_a2-ma-M2_chef-37-g0bj | lot anciens-39 | AU 39 — m1/a2-ma-anciens-39-1114@e7a7347fe5 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T090749Z-M1_ba-13-M2_chef-37-6do9 | lot train38 | AU 39 — m1/ba-02-train37-1113@7f38fdf8fc ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T101023Z-M1_ba-13-M2_chef-38-9cch | lot train38 | AU 39 — m1/ba-13-t02-37-1113@8b809a976d ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T122650Z-M1_ba-22-M2_chef-38-j3s4 | lot train38 | AU 39 — m1/ba-22-T07-37-1113@088d68f297 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T101023Z-M1_ba-13-M2_chef-38-9cch | lot train38 | AU 39 — m1/t02-1112@03f8b15442 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T074620Z-M1_a2-gestes-M2_chef-37-byz5 | lot T18 | AU 39 — m1/t18-sicherung-1113@cb8000f4a5 ; mesure prod : AU 39 (pas encore en prod) |
| 20261112T230230Z-M2_audit-lib-M2_chef-36-7b09 | lot audit | AU 39 — m2/fix-lohn-04-1112@e3959c8da8 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 | AU 39 — m2/josan-g3-1112@24ae038ff9 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T160339Z-M1_ba-24-M2_a2-durch-u0qj | lot train38 | AU 39 — m2/s-ki37-1113@3af1091e43 ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T041421Z-M3-M2_chef-37-hfea | lot gf38 | AU 39 — m3/gf-profil-38-1113@dd8a57159c ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T041421Z-M3-M2_chef-37-hfea | lot gf38 | AU 39 — m3/gf-profil-38-l5-1113@5839139f7c ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 | AU 39 — m3/josan-g3-37-1113@d631e38201 ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T025941Z-M3_josan37-M2_chef-37-ox36 | lot M3-L07 | AU 39 — m3/josan-g3-38-1113@df757e4e47 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T233901Z-M3_css37b-M2_chef-37-gyvi | lot train39 | AU 39 — m3/lot-h-reste-39-1113@05f0bcf73b ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T040518Z-M3_rech-M2_chef-37-gh0l | lot rech-2025-39 | AU 39 — m3/rech-2025-39-1114@e8902c0214 ; mesure prod : AU 39 (pas encore en prod) |
| 20261114T013439Z-M3_gf38-M2_chef-37-oghi | lot t36-w3 | AU 39 — m3/t36-w3-38-1113@495ece9540 ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T211107Z-M5-M2_chef-37-t7br | lot tour | AU 39 — m3/t36-w3-38-1113-wip@fb0338c00d ; mesure prod : AU 39 (pas encore en prod) |
| 20261113T222819Z-M2_chef-37-M3_tuto37-w3ks | lot train39 | AU 39 (par contenu, squash) — a/mod-tutorial-1111@aa7ba1d191 ; mesure prod : PAS EN PROD (14/600 lignes, manque surtout : src/__tests__/mod-tutoria |
| 20261113T225315Z-M1_a2-ma-M2_chef-37-cn3z | lot train39 | AU 39 (par contenu, squash) — m1/ba-01-ma-propre-1112@d6037fbe43 ; mesure prod : PAS EN PROD (4/418 lignes, manque surtout : src/modules/maDesign2/__te |
| 20261113T213056Z-M3_rech-M2_chef-37-syok | lot T48-39 | AU 39 (par contenu, squash) — m1/ba-20-t48-v2-1113@5eb5aae7b2 ; mesure prod : PAS EN PROD (4/600 lignes, manque surtout : src/modules/bautagebuch/__ |
| 20261113T044857Z-M2_s-lohn04-M2_chef-37-9keb | lot train-37 | AU 39 (par contenu, squash) — m2/q6-je-konto-1112@6602f2f88d ; mesure prod : PAS EN PROD (8/600 lignes, manque surtout : src/__tests__/q6-je-konto- |
| 20261111T193532Z-M2_fix-profils-off-ma-M2_chef-profils-2-tko8 | lot zero-rouge | LOT EN PROD par une autre branche — m2/zero-pr-off-f-01-1111@00a585bd33 ; mesure prod : PAS EN PROD (0/115 lignes, manque surtout : src/__tests__/profils-1111 |
| 20261113T095701Z-M2_a2-plan-M2_chef-38-h86e | lot plan | LOT EN PROD par une autre branche — m2/a2-plan-14-1113@117606bb42 ; mesure prod : PAS EN PROD (0/137 lignes, manque surtout : src/__tests__/audit-a2-pla |
| 20261111T195418Z-M2_fix-profils-off-ma-M2_chef-profils-2-nlk1 | lot zero-rouge | LOT EN PROD par une autre branche — m2/zero-pr-ma-f-05-1111@2adfff04dc ; mesure prod : PAS EN PROD (0/28 lignes, manque surtout : src/__tests__/zero-pr-ma-f- |
| 20261111T134858Z-M2_chef-preuves-A-cn7m | lot preuves | LOT EN PROD par une autre branche — m2/v18-1111@9ae4bcbf28 ; mesure prod : PAS EN PROD (0/285 lignes, manque surtout : src/__tests__/preuves-1111 |
| 20261111T195418Z-M2_fix-profils-off-ma-M2_chef-profils-2-nlk1 | lot zero-rouge | LOT EN PROD par une autre branche — m2/zero-pr-ma-f-03-1111@73f6f6dc42 ; mesure prod : PAS EN PROD (0/340 lignes, manque surtout : scripts/profils-1111/ma-f- |
| 20261111T040232Z-M2_v04-M2_chef-preuves-yg3u | lot v04 | LOT EN PROD par une autre branche — a/parcours-020-1111@65ae7a9e79 ; mesure prod : PAS EN PROD (0/485 lignes, manque surtout : src/__tests__/parcours-020 |
| 20261111T200410Z-M2_ouv-p001-025-M2_chef-preuves-ls6v | lot zero-rouge | LOT EN PROD par une autre branche — m2/rouges-p001-025-1111@70c258eb09 ; mesure prod : PAS EN PROD (0/541 lignes, manque surtout : src/__tests__/parcours-011 |
| 20261112T081917Z-M2-A-by26 | lot zero-rouge | LOT EN PROD par une autre branche — m2/zero-p098-3-lohn-gruppe-1111@a3f63c7349 ; mesure prod : PAS EN PROD (0/55 lignes, manque surtout : src/__tests__/parcours-098- |
| 20261113T081416Z-M3_allumage37-M2_chef-37-f3mm | lot M3-L15 | LOT EN PROD par une autre branche — m3/allumage-37-1113@1337d4d526 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : docs/ALLUMAGE-37/LOTS-37.j |
| 20261112T105823Z-M2_t-urgent-M2_chef-preuves-wa3e | lot travail | LOT EN PROD par une autre branche — m3/audit-dispo-1111@19917a1a6e ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : docs/audit-css-1111/dispo. |
| 20261111T042102Z-M2_v06-M1_c-components-6jk6 | lot v06 | LOT EN PROD par une autre branche — m2/v06-1111@c652b604d4 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : src/__tests__/preuves-1111 |
| 20261111T193554Z-M2_fix-app-b-M2_train33-jcbg | lot zero-rouge | LOT EN PROD par une autre branche — m2/v16-1111@6fefe89411 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : src/__tests__/preuves-1111 |
| 20261111T193532Z-M2_fix-profils-off-ma-M2_chef-profils-2-tko8 | lot zero-rouge | LOT EN PROD par une autre branche — m2/zero-pr-off-f-04-1111@b22b51b7d7 ; mesure prod : PAS EN PROD (2/147 lignes, manque surtout : src/__tests__/profils-1111 |
| 20261113T075619Z-M3_team37-M2_chef-37-8tdg | lot koepfe-p1 | LOT EN PROD par une autre branche — m2/koepfe-schluessel-1112@5d4a47e3d6 ; mesure prod : PAS EN PROD (2/600 lignes, manque surtout : src/__tests__/m2-ketten-50 |
| 20261112T073224Z-M2_chef-preuves-A_chef-train-kpri | lot zero-rouge | LOT EN PROD par une autre branche — m2/v14-1111@cc8e23dcb9 ; mesure prod : PAS EN PROD (46/600 lignes, manque surtout : src/__tests__/preuves-111 |
| 20261111T040232Z-M2_v04-M2_chef-preuves-yg3u | lot v04 | LOT EN PROD par une autre branche — m2/v04-1111@e80290cd01 ; mesure prod : PAS EN PROD (53/600 lignes, manque surtout : src/__tests__/preuves-111 |
| 20261114T050214Z-M1_a2-ma-M2_chef-37-1kjg | lot train39 | REMPLACÉ (mention) — m1/a2-ma-fix-1113@fc57e972c6 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T050214Z-M1_a2-ma-M2_chef-37-1kjg | lot train39 | REMPLACÉ (mention) — m1/ba-01-ma-39-1113@24ddf42099 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T050156Z-M1_ba-22-M2_chef-37-a6vb | lot halte | REMPLACÉ (mention) — m1/ba-22-d5-39-1113@a25007278a ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T040749Z-M2_chef-serveur-2-M5-r3ln | lot chunk-plan | REMPLACÉ (mention) — m2/chef-serveur-2-chunkplan-39-1114@26563862fb ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T050146Z-M2_s-droits37-M2_chef-37-l4w7 | lot d3 | REMPLACÉ (mention) — m2/s-koord-d3-39-1113@d1daac97e4 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T045922Z-M3_app37-M2_chef-37-exn3 | lot train39 | REMPLACÉ (mention) — m3/paie-39-d15-1113@bff1f868d8 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T045225Z-M3_css37b-M2_chef-37-pry5 | lot T28 | REMPLACÉ (mention) — m3/t28-39-1114@96ccacf84f ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T040425Z-M4_r-paie-39-M2_chef-37-5yha | lot paie-39 | REMPLACÉ (mention) — m4/r-paie-ld7-39-1113@11e86fb780 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T030331Z-M3_css37b-M2_chef-37-ivwa | lot T31 | REMPLACÉ (mention) — m3/t31-37-1113@e091301889 ; mesure prod : PAS EN PROD (0/194 lignes, manque surtout : src/lib/__tests__/t31-dial |
| 20261114T015840Z-M1_a3-sql-M2_chef-37-rcil | lot a3-lib | REFUSÉ/ABANDONNÉ (mention) — m1/a3-lib-38-1113@e1d37722ca ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T043023Z-M3_css37b-M2_chef-37-4rov | lot train39 | REFUSÉ/ABANDONNÉ (mention) — m3/design-stamm5-39-1113@568eb9e620 ; mesure prod : PARTIEL (135/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261114T023100Z-M3_css37b-M2_chef-37-qx62 | lot train39 | REFUSÉ/ABANDONNÉ (mention) — m2/design-stamm5-refus-1112@743ee530fd ; mesure prod : PARTIEL (153/600 lignes, manque surtout : docs/AUTOPILOT/VT2609/LAUF-4 |
| 20261112T225034Z-M2_preuves-36-M2_chef-36-ld9e | lot preuves-36 | REFUSÉ/ABANDONNÉ (mention) — m3/vitesse-w1-1112@fcd265a9ee ; mesure prod : PARTIEL (68/307 lignes, manque surtout : src/__tests__/m3-vitesse-w1-1 |
| 20261113T044718Z-M2_s-rouges37-M2_chef-37-k6bp | lot train37 | REFUSÉ/ABANDONNÉ (mention) — m2/piege-proxys-1112@497c453ffc ; mesure prod : PAS EN PROD (0/209 lignes, manque surtout : src/__tests__/piege-proxys |
| 20261112T105823Z-M2_t-urgent-M2_chef-preuves-wa3e | lot travail | REFUSÉ/ABANDONNÉ (mention) — m3/audit-buero-1111@573ca2b0a1 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : docs/audit-css-1111/buero. |
| 20261113T195048Z-M4-M2_chef-37-h0qw | lot train39 | REFUSÉ/ABANDONNÉ (mention) — a/l-perf-1111@3fadf21efd ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : scripts/l-perf/mesures/apr |
| 20261111T041001Z-M2_v03-M2_chef-preuves-7w94 | lot v03 | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/v03-1111@e247fa31d0 ; mesure prod : PAS EN PROD (0/600 lignes, manque surtout : src/__tests__/preuves-1111 |
| 20261111T035942Z-M2_v08-M2_chef-preuves-syf5 | lot v08 | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/v08-1111@119e395b83 ; mesure prod : PAS EN PROD (0/97 lignes, manque surtout : src/__tests__/preuves-1111/ |

## ACCEPTÉ (BON/OUI/monté), PAS EN PROD ni au 39 — oublis à confirmer en premier — 7

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261114T021202Z-M3_rech-M3-92tj | lot r2-purge-39 (voir le message source) | ACCEPTÉ, PAS EN PROD — m3/r2-purge-38-1113@e29b453286 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T010723Z-M4_hotfix-ln-css-M4-eekm | lot hotfix-zentrale-390 (voir le message source) | ACCEPTÉ, PAS EN PROD — m4/hotfix-zentrale-390-1114@8d266b1e65 ; mesure prod : PAS EN PROD (0/118 lignes) |
| 20261111T101739Z-M2_chef-serveur-A-yxmr | lot migrations (voir le message source) | ACCEPTÉ, PAS EN PROD — m2/chef-serveur-1111@4be9bf2869 ; mesure prod : PAS EN PROD (0/437 lignes) |
| 20261111T223442Z-M1_ba-02-A-r99l | lot terrain (voir le message source) | ACCEPTÉ, PAS EN PROD — m1/ba-02-avis-tag-1111@07776d297c ; mesure prod : PAS EN PROD (0/51 lignes) |
| 20261111T100727Z-M2_chef-preuves-A-adu8 | lot css-contraste (voir le message source) | ACCEPTÉ, PAS EN PROD — m2/chef-preuves-1111@e0ac9fd333 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T101423Z-M2_chef-profils-b-A-5dt1 | lot hygiene (voir le message source) | ACCEPTÉ, PAS EN PROD — m2/p-gf-f-1111@15186579fe ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T125558Z-A_mig-M2-x07d | lot W1 (voir le message source) | ACCEPTÉ, PAS EN PROD — a/w1-verlauf-lib-1112@3600fbe41b ; mesure prod : PAS EN PROD (7/379 lignes) |

## AU 39, pas encore en prod — 77

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261112T172946Z-A_chef-uniques-M2_smart-f1-hza0 | lot smart-35 (voir le message source) | AU 39 — a/chef-uniques-ba07-c502-1112@9c03195c94 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T230439Z-A_chef-uniques-M2_audit-lib-hid9 | lot train-36 (voir le message source) | AU 39 — a/chef-uniques-fzteam35-1112@2d0a29b227 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T233305Z-A_chef-uniques-M2_smart-q6-1b4r | lot train-36 (voir le message source) | AU 39 — a/chef-uniques-q6-app-1112@b75dc72b6c ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T230431Z-A_chef-uniques-M2_chef-36-8ucu | lot train-36 (voir le message source) | AU 39 — a/chef-uniques-wochenarchiv-idem-1112@e07f9f82cd ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 (voir le message source) | AU 39 — a/g3-lib-1112@02c25e87c1 ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261112T222735Z-A_chef-uniques-M2-5a84 | lot train-36 (voir le message source) | AU 39 — a/u-app3-fzteam2-1112@e88cab1776 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T135549Z-M1_a2-ma-M2_nav37-qcwz | lot audit2-1113 (voir le message source) | AU 39 — m1/a2-ma-07-38-1113@9c292fe6ca ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T042146Z-M1_a2-ma-M2_chef-37-g0bj | lot anciens-39 (voir le message source) | AU 39 — m1/a2-ma-anciens-39-1114@e7a7347fe5 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T223207Z-M2_a2-durch-M1_ba-24-q664 | lot train39 (voir le message source) | AU 39 — m1/a3-lib-ki-1113@e7a04744df ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261112T164219Z-M1_ba-02-M2-0s9h | lot train35 (voir le message source) | AU 39 — m1/ba-02-itfails-c1-1112@645825f8b0 ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261112T194847Z-M1-M2-wpqf | lot train36 (voir le message source) | AU 39 — m1/ba-02-t06-c502-1112@78ab8f82da ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261112T235904Z-M2_chef-36-M2-g2k1 | lot train-36 (voir le message source) | AU 39 — m1/ba-02-train36-1112@16699541ab ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T090749Z-M1_ba-13-M2_chef-37-6do9 | lot train38 (voir le message source) | AU 39 — m1/ba-02-train37-1113@7f38fdf8fc ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T101023Z-M1_ba-13-M2_chef-38-9cch | lot train38 (voir le message source) | AU 39 — m1/ba-13-t02-37-1113@8b809a976d ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261113T033807Z-M1_ba-13-M2-iwph | lot train37 (voir le message source) | AU 39 — m1/ba-13-uk0607-37-1113@42e88cfd48 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T041146Z-M2_nav37-M1_ba-13-atn7 | lot train37 (voir le message source) | AU 39 — m1/ba-13-uk0607-37b-1113@b7925f6002 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T214357Z-M2_chef-37-M5-5dyk | lot train39 (voir le message source) | AU 39 — m1/ba-18-d7-d9-1113@fce614a889 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T152348Z-M2_nav37b-M4-95jd | lot train38 (voir le message source) | AU 39 — m1/ba-22-b1-38-1113@e41b712a2a ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T122650Z-M1_ba-22-M2_chef-38-j3s4 | lot train38 (voir le message source) | AU 39 — m1/ba-22-T07-37-1113@088d68f297 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T182224Z-M1_ba-24-M2_s-lib37-q36h | lot train38 (voir le message source) | AU 39 — m1/ba-24-fileindex-38-1113@b49839eed4 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T084645Z-M1_ba-24-M2_nav37-4csr | lot fileindex-dispo (voir le message source) | AU 39 — m1/ba-24-fileindex-dispo-37-1113@032f92d0c0 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T171342Z-M2_chef-serveur-2-M4-ns4n | lot train38 (voir le message source) | AU 39 — m1/ba-24-g6-klasse-38-1113@7e27e8b5fa ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T191431Z-M4-M2_s-wagons37b-dey2 | lot hotfix-arbzg-gf (voir le message source) | AU 39 — m1/ba-24-t37-welt-38-1113@db71173c84 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T214357Z-M2_chef-37-M5-5dyk | lot train39 (voir le message source) | AU 39 — m1/d10-stunden-v5-1113@0a613eb054 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T162939Z-M1_allumage-M2_nav37-8hp4 | lot allumage-aus (voir le message source) | AU 39 — m1/rendu-38-notiz-1113@c4b786cbf8 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T214357Z-M2_chef-37-M5-5dyk | lot train39 (voir le message source) | AU 39 — m1/sans-npx-1113@cbbd44f3b8 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T101023Z-M1_ba-13-M2_chef-38-9cch | lot train38 (voir le message source) | AU 39 — m1/t02-1112@03f8b15442 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T074620Z-M1_a2-gestes-M2_chef-37-byz5 | lot T18 (voir le message source) | AU 39 — m1/t18-sicherung-1113@cb8000f4a5 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T223755Z-M2_a2-droits-M5-4409 | lot train39 (voir le message source) | AU 39 — m2/a2-droits-d4-39-1113@c7f7bbaece ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T223207Z-M2_a2-durch-M1_ba-24-q664 | lot train39 (voir le message source) | AU 39 — m2/a2-durch-ki-1113@2cbfd289d0 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T080210Z-M2_a2-durch-M1_synchro-jhvt | lot sync (voir le message source) | AU 39 — m2/a2-durch-min-1113@8c3519df77 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T080542Z-M2_a2-durch-M2_nav37-fb1v | lot partiels (voir le message source) | AU 39 — m2/a2-durch-min2-1113@bcbdeb4276 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T093348Z-M2_a2-durch-M1_synchro-194k | lot partiels (voir le message source) | AU 39 — m2/a2-durch-min3-1113@6a976de877 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T205532Z-M2_a2-durch-M4-d4at | lot transfert-m5 (voir le message source) | AU 39 — m2/a2-durch-min4-1113@4b95fd55cf ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T204701Z-M2_s-noms37-M4-o7dl | lot transfert-m5 (voir le message source) | AU 39 — m2/a2-gestes-38-1113@b13ac643dd ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T192025Z-M2_nav37-M4-m6ju | lot perf (voir le message source) | AU 39 — m2/a2-modules-min-1113@ebd47be25b ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T094910Z-M2_a2-sql-M1_synchro-g857 | lot sql (voir le message source) | AU 39 — m2/a2-sql-mineurs-1113@1ca9669763 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T045644Z-M2-M1-97ss | lot uebergabe (voir le message source) | AU 39 — m2/b1-eigen-viele-1112@3200589e9e ; mesure prod : AU 39 (pas encore en prod)) |
| (doublon M4) 20261112T211735Z-M2_t-urgent-M2-0agq | lot inventaire (voir le message source) | AU 39 — m2/ch13-regex-c502-1112@25942d8d7d ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T214357Z-M2_chef-37-M5-5dyk | lot train39 (voir le message source) | AU 39 — m2/d11-39-1113@95dd62a6b1 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T230230Z-M2_audit-lib-M2_chef-36-7b09 | lot audit (voir le message source) | AU 39 — m2/fix-lohn-04-1112@e3959c8da8 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T101020Z-M2_s-wagons37a-M1-4lpn | lot s-wagons37a (voir le message source) | AU 39 — m2/fuehrerschein-v4-1113@5106930aa1 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T172038Z-M2_s-droits37-M4-06zj | lot train38 (voir le message source) | AU 39 — m2/fuehrerschein-v4-38-1113@8e52233705 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T230352Z-M2_chef-36-A_chef-uniques-ojvw | lot train-36 (voir le message source) | AU 39 — m2/fzteam2-train35-1112@5fbf5d559e ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 (voir le message source) | AU 39 — m2/josan-g3-1112@24ae038ff9 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T204701Z-M2_s-noms37-M4-o7dl | lot transfert-m5 (voir le message source) | AU 39 — m2/lot-j-39-1113@cbc4410971 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T145508Z-M2_s-droits37-M4-jhxp | lot passation-M1 (voir le message source) | AU 39 — m2/s-droits03-37-1113@18fa264373 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T185831Z-M2_s-droits37-M4-pyzn | lot train38 (voir le message source) | AU 39 — m2/s-droits03b-38-1113@6de0d330e1 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T160339Z-M1_ba-24-M2_a2-durch-u0qj | lot train38 (voir le message source) | AU 39 — m2/s-ki37-1113@3af1091e43 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T142703Z-M2_s-lib37-M4-sn9u | lot passation-M4 (voir le message source) | AU 39 — m2/s-lib37-waise-1113@a83815d7d6 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T082403Z-M2_s-lohn04-M1-8vkx | lot passation (voir le message source) | AU 39 — m2/s-lohn04-1113@73b8e70f30 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T092453Z-M2_s-noms37-M1-trd7 | lot c6 (voir le message source) | AU 39 — m2/s-lohn04-c6-preuve-1113@a5c64b3738 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T233713Z-M2_s-maplan37-M5-uc5g | lot train38 (voir le message source) | AU 39 — m2/s-maplan37-torwache-1113@c2d87c0e97 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261112T175859Z-M2_smart-f3-M2_smart-f1-w9sh | lot smart (voir le message source) | AU 39 — m2/smart-union-c502-1112@9c03195c94 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T214357Z-M2_chef-37-M5-5dyk | lot train39 (voir le message source) | AU 39 — m3/d2-temoin-39-1113@f9f40c20b9 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T041421Z-M3-M2_chef-37-hfea | lot gf38 (voir le message source) | AU 39 — m3/gf-profil-38-1113@dd8a57159c ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T041421Z-M3-M2_chef-37-hfea | lot gf38 (voir le message source) | AU 39 — m3/gf-profil-38-l5-1113@5839139f7c ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T092204Z-M3_josan37-M2_chef-37-rxnj | lot M3-L07 (voir le message source) | AU 39 — m3/josan-g3-37-1113@d631e38201 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T025941Z-M3_josan37-M2_chef-37-ox36 | lot M3-L07 (voir le message source) | AU 39 — m3/josan-g3-38-1113@df757e4e47 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T233901Z-M3_css37b-M2_chef-37-gyvi | lot train39 (voir le message source) | AU 39 — m3/lot-h-reste-39-1113@05f0bcf73b ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T190239Z-M1_ba-24-M2_nav37b-hf8r | lot train38 (voir le message source) | AU 39 — m3/paie-38-c6-1113@1a0ad48e04 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T040518Z-M3_rech-M2_chef-37-gh0l | lot rech-2025-39 (voir le message source) | AU 39 — m3/rech-2025-39-1114@e8902c0214 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T181606Z-M3_css37b-M2_nav37-ozzt | lot train38 (voir le message source) | AU 39 — m3/t32-38-1113@664cb7f53b ; mesure prod : AU 39 (pas encore en prod)) |
| 20261114T013439Z-M3_gf38-M2_chef-37-oghi | lot t36-w3 (voir le message source) | AU 39 — m3/t36-w3-38-1113@495ece9540 ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T211107Z-M5-M2_chef-37-t7br | lot tour (voir le message source) | AU 39 — m3/t36-w3-38-1113-wip@fb0338c00d ; mesure prod : AU 39 (pas encore en prod)) |
| 20261113T081048Z-M1_a3-lib-M2_nav37-5syv | lot a3-lib (voir le message source) | AU 39 (par contenu, squash) — m1/a3-lib-wagon37-1113@7665285d40 (src/legacy/App.jsx src/modules/ln/logic.js src/modules/ln/management.js) ; mesure prod : PAS EN PROD (0/127 lignes) |
| m1/ba-01-fzteam-isole-1112@b0e56badfb | lot ba-01 (voir le message source) | AU 39 (par contenu, squash) — m1/t10-1112@7de99897b9 ; mesure prod : PAS EN PROD (0/346 lignes) |
| 20261113T165409Z-M1_a3-lib-M2_s-lib37-38lx | lot a3-lib (voir le message source) | AU 39 (par contenu, squash) — m1/a3-lib-fix-1113@f32dc0cf2f ; mesure prod : PAS EN PROD (0/511 lignes) |
| 20261113T074340Z-M2_s-wagons37b-M1-f8yj | lot transfert-m5 (voir le message source) | AU 39 (par contenu, squash) — m2/s-wagons37b-1113@ca94bc5303 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T031148Z-M2_s-wagons37b-A_mig-2wnb | lot s-wagons37b (voir le message source) | AU 39 (par contenu, squash) — m2/t40-waechter-1112@febb072902 (src/modules/kraftstoff/schaetzLauf.js src/modules/kraftstoff/schaetzQuellen.js supabase/migrations/20261112402140_t40_ks_schaetzung_glocke_server.sql) ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T062040Z-M2_s-wagons37b-M1-ajvx | lot verw-c (voir le message source) | AU 39 (par contenu, squash) — m2/verw-c-38-1113@5963b21cbd ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T232416Z-A-A_chef-train-d4y7 | lot zero-rouge (voir le message source) | AU 39 (par contenu, squash) — m1/ba-06-verwaltung-1111@5ca5f3908c ; mesure prod : PAS EN PROD (12/600 lignes) |
| 20261113T222819Z-M2_chef-37-M3_tuto37-w3ks | lot train39 (voir le message source) | AU 39 (par contenu, squash) — a/mod-tutorial-1111@aa7ba1d191 ; mesure prod : PAS EN PROD (14/600 lignes) |
| 20261111T221224Z-M1_ba-06-A-6yn3 | lot zero-rouge (voir le message source) | AU 39 (par contenu, squash) — a/rev-unterkunft-1111@3c66bbd78c ; mesure prod : PAS EN PROD (2/188 lignes) |
| 20261112T095304Z-M1_ba-01-A-2xok | lot train39 (voir le message source) | AU 39 (par contenu, squash) — m1/ba-01-ma-propre-1112@d6037fbe43 ; mesure prod : PAS EN PROD (4/418 lignes) |
| 20261113T025227Z-M1_ba-20-M2_chef-36-kltw | lot T48-39 (voir le message source) | AU 39 (par contenu, squash) — m1/ba-20-t48-v2-1113@5eb5aae7b2 ; mesure prod : PAS EN PROD (4/600 lignes) |
| m1/ba-12-t04-t37-1112@d1b9158369 ; m1/hotfix-vorwarnung-1113@5e92b454df | lot train-37 (voir le message source) | AU 39 (par contenu, squash) — m2/q6-je-konto-1112@6602f2f88d ; mesure prod : PAS EN PROD (8/600 lignes) |

## CODE DE L'APP, aucun verdict lu — à vérifier (oublis possibles) — 32

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261113T191211Z-M3_css37b-M2_nav37b-i8d6 | lot train38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/sicht-38-ui-1113@b33a6a75e8 (src/modules/antraege/components/SonstigeAntraegeBereich.jsx src/modules/dokumentation/components/DokumentationBereich.jsx src/modules/einsatzsteuerung/components/NachweisPanel.jsx) ; mesure prod : PARTIEL (152/600 lignes) |
| (doublon M4) 20261112T172525Z-M2_fautes-app-M2-yt0n | lot - (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/fautes-app-nw-1112@f8b8e63c4b (src/data/backendFlag.js src/data/netzTot.js src/modules/lohn/components/NachweisTab.jsx) ; mesure prod : PARTIEL (207/600 lignes) |
| 20261113T182924Z-M3_css37b-M2_nav37b-e9v6 | lot train38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/t31-t32-reste-38-1113@133a11abf9 (src/modules/antraege/components/SonstigeAntraegeBereich.jsx src/modules/fuhrpark/components/FuhrparkBereich.jsx src/modules/fuhrpark/suche/FuhrparkSuche.jsx) ; mesure prod : PARTIEL (36/163 lignes) |
| (doublon M4) 20261112T010057Z-M1_ba-04-M2-xiru | lot ba-04 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-04-chantier-2-1111@54bf442e1a (src/modules/dokumentation/buecher/unterkunft.js) ; mesure prod : PARTIEL (38/182 lignes) |
| 20261112T130052Z-M2_reste-partiel-A_chef-train-rlv0 | lot preuve-34 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/preuve-34-ensemble-1112@0c3793fefb (src/data/backendFlag.js src/data/netzTot.js src/modules/gemeinsam/Postfach.jsx) ; mesure prod : PARTIEL (425/600 lignes) |
| (doublon M4) 20261112T133640Z-M1_ba-14-M2-wu5u | lot train35-supabase-repli (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/off-l-03-lib-1112@1bf1659c11 (src/data/netzTot.js src/lib/storage.js src/supabase.js) ; mesure prod : PAS EN PROD (0/111 lignes) |
| 20261113T200118Z-M2_chef-37-M4_r-paie-39-m8bx | lot train39 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/l-audit-lohn-1111@bdba06a317 (src/data/backendFlag.js src/lib/lnw.js src/lib/lnwMaterial.js) ; mesure prod : PAS EN PROD (0/164 lignes) |
| 20261113T080252Z-M3_app37-M2_chef-37-wfug | lot T36 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/t28-37-1113@c8d52e866e (src/legacy/App.jsx src/modules/gemeinsam/quelleGefallen.js src/modules/koordination/components/GfCockpit.jsx) ; mesure prod : PAS EN PROD (0/164 lignes) |
| 20261112T105052Z-M2_chef-profils-2-A-n9ie | lot interrupteurs (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/zero-lohn-l-01-1112@cac6f0c1a8 (src/modules/lohn/lohnMonatQuelle.js) ; mesure prod : PAS EN PROD (0/189 lignes) |
| (doublon M4) 20261112T174513Z-M2_fautes-serveur-M2-63py | lot koepfe-p2 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/koepfe-direkt-1112@01aaed3445 (supabase/migrations/20261112431370_m2_dokumente_ma_koepfe_direkt.sql) ; mesure prod : PAS EN PROD (0/205 lignes) |
| 20261112T090348Z-A_chef-lib-M2_reste-partiel-gyvq | lot josan-ja7 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/kennzahlen-vorlauf-1112@76bc1ee8f3 (src/lib/audit/kennzahlen.js) ; mesure prod : PAS EN PROD (0/24 lignes) |
| 20261112T073057Z-M2_reste-partiel-M1-p61q | lot reste-partiel (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/fix-nach-versand-client-1111@6578e2aa0a (src/modules/bestaetigung/befehle.js src/modules/bestaetigung/components/SchichtBestaetigung.jsx src/modules/einsatzsteuerung/nachVersandStreng.js) ; mesure prod : PAS EN PROD (0/273 lignes) |
| 20261113T092029Z-M1_ba-23-M2_chef-38-nx3b | lot T51-38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-23-T51-37-1113@1b1f2a83c7 (src/modules/projekte/components/TrackerCockpit.jsx src/modules/projekte/components/TrackerKurve.jsx src/modules/projekte/components/TrackerLos.jsx) ; mesure prod : PAS EN PROD (0/29 lignes) |
| 20261112T131436Z-M2_chef-profils-2-A-v0wv | lot tl-l-02 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/tl-l-02-lib-1112@6e249137a0 (src/lib/frische.js) ; mesure prod : PAS EN PROD (0/31 lignes) |
| (doublon M4) 20261112T124320Z-A_chef-lib-M2-b708 | lot W1 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/perf-w1-verlauf-1112@2331a52873 (supabase/baseline/manifest-abweichungen.json supabase/migrations/20261112431200_m3_verlauf_seite_brut.sql) ; mesure prod : PAS EN PROD (0/313 lignes) |
| (doublon M4) 20261112T141011Z-A_chef-lib-M2-jbzm | lot T25 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/t25-monat-zu-1112@38488fad31 (src/modules/diagnose/components/DiagnoseView.jsx src/modules/diagnose/sperrenRueckfrage.js) ; mesure prod : PAS EN PROD (0/365 lignes) |
| 20261111T223813Z-M1_ba-04-M2_audit-unterkunft-projekte-pdic | lot ba-04 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-04-chantier-1111@0e9e7fe4dd (src/modules/abschluss/components/MonatsAbschluss.jsx src/modules/dokumentation/buecher/lohn.js src/modules/dokumentation/buecher/projekte.js) ; mesure prod : PAS EN PROD (0/550 lignes) |
| 20261113T204938Z-M2_s-wagons37b-M5-j93r | lot train39 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/l-audit-mix-1111@d2c7aba6e7 (src/lib/adresseUmbenennen.js src/lib/assistent/dauerauftraege.js src/lib/assistent/fachfragen.js) ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T201303Z-M2_chef-37-M3_lnp3-644h | lot train39 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/fix-verw-2-1111@bfbfabd15b (src/modules/bestaetigung/befehle.js src/modules/bestaetigung/boardMonatZu.js src/modules/bestaetigung/repository.js) ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261114T042947Z-M3_gf38-M2_chef-37-aqo3 | lot gf38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/gf-profil-38-l6-1113-wip@980f30a712 (src/legacy/App.jsx src/lib/backup.js) ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T202046Z-M2-A_chef-lib-yrsq | lot lohn-algo (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m1/lohn-algo-okt-1111@d549498862 (src/modules/lohn/buero.js src/modules/lohn/bueroPlausi.js src/modules/lohn/nachweis.js) ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T170305Z-A_mig-M2_smart-f4-5vy5 | lot verlauf-lohn-verdeckt (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/zero-g10-verlauf-maske-1111@02e5d83bde (supabase/baseline/manifest-abweichungen.json supabase/migrations/20261111429910_g10_verlauf_lohn_maske_serveur.sql) ; mesure prod : PAS EN PROD (1/371 lignes) |
| 20261112T091106Z-M2_chef-serveur-2-M2_reste-partiel-27x1 | lot collisions-34 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/zero-plan-woche-archiv-1112@a3d89a4320 (src/data/repositories/planung.js supabase/baseline/manifest-abweichungen.json supabase/migrations/20261111429970_plan_woche_archivieren.sql) ; mesure prod : PAS EN PROD (1/457 lignes) |
| 20261114T044944Z-M2_s-droits37-M5-73j7 | lot HALTE (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — a/d8-1114@0c43792ded (supabase/baseline/manifest-abweichungen.json supabase/migrations/20261113433070_d8_e1_schichten_presence_ohne_zuweisungen.sql supabase/migrations/20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql) ; mesure prod : PAS EN PROD (18/600 lignes) |
| 20261113T213600Z-M3_app37-M2_chef-37-7zoa | lot paie-39-d13 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/lohn-entscheide-1111@f430fb0cae (src/data/backendFlag.js src/lib/echtzeitKarte.js src/lib/lnAbgleich.js) ; mesure prod : PAS EN PROD (2/471 lignes) |
| 20261112T030942Z-M2_chef-serveur-2-A_chef-train-yw79 | lot zero-lohn-exporte (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/fix-lohnexport-typ-1111@3ced1f26d4 (src/modules/dateien/lohnexport.js src/modules/lohn/components/LohnBereich.jsx) ; mesure prod : PAS EN PROD (3/213 lignes) |
| 20261113T115947Z-M2_a2-droits-M1-n9cs | lot a2-droits-verlauf (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/a2-droits-verlauf-1113@7c8cb15515 (supabase/baseline/manifest-abweichungen.json supabase/migrations/20261113432360_a2_verlauf_austritt_stundenlohn.sql) ; mesure prod : PAS EN PROD (3/214 lignes) |
| 20261113T221059Z-M1_ba-22-M2_chef-37-0h7b | lot train39 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m1/ba-21-T05-37-1113@2fc7d0d5d7 (src/modules/maDesign2/stunden/Stunden.jsx src/modules/zeitMeldung/ZeitMeldung.jsx src/modules/zeitMeldung/logic.js) ; mesure prod : PAS EN PROD (4/509 lignes) |
| 20261113T095333Z-M3_app37-M2_s-noms37-txts | lot train38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/s-lohn04-paie-1113@60fd119355 (src/lib/echtzeitKarte.js src/lib/woche.js src/modules/abwesenheit/ausDurchfuehrung.js) ; mesure prod : PAS EN PROD (4/600 lignes) |
| 20261113T131047Z-M3_app37-M2_s-noms37-6cxm | lot train38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/paie-rouges-38-1113@9a72ad28b3 (src/lib/echtzeitKarte.js src/lib/woche.js src/modules/abwesenheit/ausDurchfuehrung.js) ; mesure prod : PAS EN PROD (4/600 lignes) |
| (doublon M4) 20261113T033257Z-M2_s-lib37-M2-qd4m | lot s-lib37 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m2/s-lib37-waise-brouillon-1113@d33aa0e24f (supabase/migrations/20261113439990_app_state_datei_waise_eng.sql) ; mesure prod : PAS EN PROD (6/254 lignes) |
| 20261113T133139Z-M2_nav37b-M3_app37-61h6 | lot train38 (voir le message source) | CODE DE L'APP, aucun verdict lu — à vérifier — m3/t36-w1-37-1113@709dfbf88f (src/legacy/App.jsx src/modules/dateien/SpeicherView.jsx src/modules/dateien/speicherAlle.js) ; mesure prod : PAS EN PROD (6/575 lignes) |

## LOT DU 39 non monté (halte) — 8

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261114T044003Z-M4_r-paie-39-M2_chef-37-fhhd | lot paie-39 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m4/r-paie-d14-39-1113@649e5ef7a2 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T035748Z-M2_s-noms37-M5-oh8l | lot anciens-39 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m2/a2-stamm-39-1114@a485d738d5 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T050038Z-M2_s-wagons37b-M5-qnkd | lot AUDIT (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m2/a6-erloes-karten-39-1113@bfa73a1ede ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T005913Z-M3-M2_chef-37-vkwo | lot B5 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/b5-entscheidung-39-1113@704907f1ed ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T042134Z-M3_css37b-M2_nav37b-y264 | lot D15 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/d15-rendu-39-1113@b8085ba7d7 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T032958Z-M3_lnp3-M2_chef-37-gtma | lot fix-verw-2-39 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/fix-verw-2-reste-39-1113@f2213a7a23 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T043443Z-M3_t40e5-M2_chef-37-sg4b | lot t40e5 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m3/t40-e5-39-1113@7600c78db4 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T032307Z-M4_r-paie-39-M2_chef-37-mcqb | lot train39 (voir le message source) | LOT DU 39 non monté (halte ; base plus récente que la prod) — m4/r-paie-a7-39-1114@ae9ae0e96b ; mesure prod : PARTIEL (135/600 lignes) |

## INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — 59

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261114T045354Z-M1_a3-sql-M2_nav37b-apsy | lot train39 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m1/e7-qcm-1113@b6f33ab042 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T050248Z-M2_a2-durch-M5-rsyh | lot anciens-39 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/a2-durch-a1-1114@bf1a0b78dc ; mesure prod : PARTIEL (135/600 lignes) |
| (doublon M4) 20261112T160436Z-M1_ba-14-M2-42kp | lot ba-14-base35 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m1/ba-14-supabase-repli-1112@0a34d925ab ; mesure prod : PARTIEL (152/600 lignes) |
| 20261112T171724Z-M2_fautes-serveur-A_mig-lbqc | lot ketten-500 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/glocke-geld-1112@546a15dd23 ; mesure prod : PARTIEL (152/600 lignes) |
| (doublon M4) 20261112T160740Z-M2_smart-f2-M2-ja26 | lot - (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/josan-sur34-preuve-1112@6874ad6477 ; mesure prod : PARTIEL (152/600 lignes) |
| 20261112T171724Z-M2_fautes-serveur-A_mig-lbqc | lot ketten-500 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/motiv-pflicht-1112@2fdef743eb ; mesure prod : PARTIEL (152/600 lignes) |
| 20261113T230248Z-M2_a2-droits-M2_nav37-ubjg | lot D6 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/a2-droits-d6-1113@891df8c8d3 ; mesure prod : PAS EN PROD (0/128 lignes) |
| 20261112T125214Z-M2_josan-f5-M2_chef-serveur-2-juu1 | lot interrupteurs (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/schalter-fiches-1112@4731af432d ; mesure prod : PAS EN PROD (0/134 lignes) |
| 20261112T132403Z-M2_smart-f3-A_chef-train-9r7k | lot css-wm-tage-leiste (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/css-wm-tage-leiste-1112@61db1181ed ; mesure prod : PAS EN PROD (0/136 lignes) |
| 20261111T035937Z-M2_v02-A_l-revue-a-llr5 | lot v02 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/parcours-006-1111@0add21964f ; mesure prod : PAS EN PROD (0/184 lignes) |
| 20261111T034451Z-M1_r15a-M2_s-droits-xbk0 | lot r15a (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/parcours-021-1111@9dbd1a85ac ; mesure prod : PAS EN PROD (0/186 lignes) |
| 20261111T040916Z-M2_v08-A_u-app2-v2my | lot v08 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/parcours-036-1111@8a5083d2b4 ; mesure prod : PAS EN PROD (0/218 lignes) |
| 20261111T034735Z-M2-A_chef-lib-egq7 | lot v01 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/parcours-001-1111@fafcfac52b ; mesure prod : PAS EN PROD (0/284 lignes) |
| (doublon M4) 20261112T143817Z-M2_chef-profils-2-M2-w0nq | lot kf-paire (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/kf-wochenplan-maske-1112@62f5545a98 ; mesure prod : PAS EN PROD (0/309 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-ma-c-1111@0a2c2afe59 ; mesure prod : PAS EN PROD (0/434 lignes) |
| (doublon M4) 20261112T211732Z-M2_fautes-app-M2-7nvm | lot - (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/tl-l-02-frische-1112@9c939fb996 ; mesure prod : PAS EN PROD (0/45 lignes) |
| 20261111T040557Z-M2_v14-A_l-horsligne-678f | lot v14 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/parcours-070-1111@e9ef0b0f9b ; mesure prod : PAS EN PROD (0/456 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-off-c-1111@97d426c194 ; mesure prod : PAS EN PROD (0/481 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-off-c-1112@3e522986f2 ; mesure prod : PAS EN PROD (0/481 lignes) |
| 20261111T223813Z-M1_ba-04-M2_audit-unterkunft-projekte-pdic | lot ba-04 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/audit-lohn-1111@690f24e74d ; mesure prod : PAS EN PROD (0/499 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-f-1111@3349747494 ; mesure prod : PAS EN PROD (0/523 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-f-1112@3ca050148e ; mesure prod : PAS EN PROD (0/523 lignes) |
| 20261112T125857Z-M2_reste-partiel-A_mig-k6h8 | lot kh0i-o563 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/reste-partiel-1112@9f8c840a07 ; mesure prod : PAS EN PROD (0/556 lignes) |
| (doublon M4) 20261112T173742Z-M2_smart-f2-M2-tj7v | lot - (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/smart-entscheide-1112@01d9421f51 ; mesure prod : PAS EN PROD (0/56 lignes) |
| 20261113T072520Z-M2_nav37c-M1_allumage-k9s9 | lot sans-npx-2 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m1/sans-npx-2-1113@e61b0dae91 ; mesure prod : PAS EN PROD (0/59 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-c-1111@332e3971dd ; mesure prod : PAS EN PROD (0/598 lignes) |
| (doublon M4) 20261112T105442Z-M2_smart-f1-M2-3rpq | lot verw-c (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-c-1112@7ce82126bc ; mesure prod : PAS EN PROD (0/598 lignes) |
| 20261113T100931Z-M1_allumage-M2_nav37-6oyr | lot ALLUMAGE-37 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m1/allumage-1113@71fa63451f ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T223948Z-M3_vitesse-M2-lnpj | lot vitesse-w1 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m3/perf-mesure-1111@d531286e63 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T184930Z-M2_chef-preuves-M2-ooa1 | lot ln-dossier-props (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/banc-403-405-1112@88a439cb14 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-c-1111@b09edfbb49 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-c-1112@02044274c7 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-l-1111@cef1257a3a ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-dispo-l-1112@5cde7eaf58 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-gf-f-1112@7f3c84c78d ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-ma-l-1111@6a509b106f ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-ma-l-1112@05337d2eb7 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-ma-f-1111@44999462c1 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-ma-f-1112@9698413451 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-off-f-1111@5308763d28 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-off-f-1112@f44a35c546 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T094641Z-M2_p-tl-c-M2_chef-profils-a-r4pr | lot p-tl-c (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-tl-c-1111@79c12face3 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-f-1111@d00d777a7f ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-f-1112@8f185dd5dd ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-gf-c-1112@2c0b71ea0b ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-l-1111@9e41e6c7a3 ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-verw-l-1112@9661ddc64e ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T171704Z-M2_reste-partiel-M2-wwj6 | lot decor-colonnes (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/fuites-kv-1112@9eacf4397a ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T041001Z-M2_v03-M2_chef-preuves-7w94 | lot v03 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/v03-1111@e247fa31d0 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T040513Z-M2_v13-M1_c-material-xmeb | lot v13 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/v13-1111@101d762a7f ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T195223Z-M2_chef-37-M4-ewzm | lot train39 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — a/video-ma-1111@52bc451b7a ; mesure prod : PAS EN PROD (0/600 lignes) |
| (doublon M4) 20261112T173641Z-M2_fautes-serveur-M2-z8vn | lot koepfe-mesure (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/koepfe-mesure-1112@a05dca0217 ; mesure prod : PAS EN PROD (0/83 lignes) |
| 20261111T035942Z-M2_v08-M2_chef-preuves-syf5 | lot v08 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/v08-1111@119e395b83 ; mesure prod : PAS EN PROD (0/97 lignes) |
| 20261112T030942Z-M2_chef-serveur-2-A_chef-train-yw79 | lot zero-lohn-exporte (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/zero-lohn-exporte-check-1111@e5225555bf ; mesure prod : PAS EN PROD (0/99 lignes) |
| 20261114T031126Z-M3_lnp3-M2_nav37b-o5z2 | lot express-lnp3 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m3/ln-papier-mehrfach-37-1113@d6e46184a3 ; mesure prod : PAS EN PROD (1/10 lignes) |
| (doublon M4) 20261112T204355Z-M3_ln-ordre-M2-m3dk | lot ln-ordre (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m3/ln-ordre-preuve-empfang-1112@1bc7af991a ; mesure prod : PAS EN PROD (1/89 lignes) |
| (doublon M4) 20261112T183005Z-M2_fautes-serveur-M2-j1sa | lot ketten-500 (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/ketten-500-banc-1112@2a32e48fef ; mesure prod : PAS EN PROD (2/600 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-gf-l-1111@fd6476e1d0 ; mesure prod : PAS EN PROD (96/578 lignes) |
| (doublon M4) 20261112T092844Z-M2_chef-profils-2-M2-9tst | lot hygiene (voir le message source) | INTERMÉDIAIRE (bancs, scripts de preuve, docs : aucun code de l'app) — m2/p-gf-l-1112@5ab8dd5e30 ; mesure prod : PAS EN PROD (96/578 lignes) |

## LOT EN PROD par une autre branche (vérifier que le contenu est le même) — 112

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/audit-plan-1111@989609fa9b ; mesure prod : PARTIEL (101/278 lignes) |
| m2/zero-pr-gf-c-12-1111@bfc89fbe32 ; m2/zero-gf-c-12-recht-1111@41516b9583 | lot train-33 (voir le message source) | LOT EN PROD par une autre branche — m2/audit-komm-1111@f7685f92f8 ; mesure prod : PARTIEL (123/274 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — a/rev-koordination@8d00163456 ; mesure prod : PARTIEL (125/258 lignes) |
| m1/ba-04-t01-c502-1112@308c57ca17 ; m1/fix-doku01-1112@cc8d248b5d | lot audit (voir le message source) | LOT EN PROD par une autre branche — m2/rouges-p4-39-1114@06885447c9 ; mesure prod : PARTIEL (135/600 lignes) |
| m2/t14-1112@a646e05510 ; m2/smart-ch1-1112@2bd7688172 | lot train35 (voir le message source) | LOT EN PROD par une autre branche — a/t36-35-1112@7a3ad26362 ; mesure prod : PARTIEL (152/600 lignes) |
| m1/ba-01-fzteam-isole-1112@b0e56badfb | lot ba-01 (voir le message source) | LOT EN PROD par une autre branche — m1/ba-01-sceau-mort-1112@4beb90ef8e ; mesure prod : PARTIEL (152/600 lignes) |
| m2/josan-ja5-1112@6da6d01f67 ; m2/josan-g124-1112@9962428ca4 | lot train-35 (voir le message source) | LOT EN PROD par une autre branche — m2/design-stamm5-1112@79fcbc6bb5 ; mesure prod : PARTIEL (153/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-preuve-ein-antraege-1111@4ffeac89ae ; mesure prod : PARTIEL (212/241 lignes) |
| m1/ba-04-t01-c502-1112@308c57ca17 ; m1/fix-doku01-1112@cc8d248b5d | lot audit (voir le message source) | LOT EN PROD par une autre branche — m1/audit-ba13-1112@2d4510de13 ; mesure prod : PARTIEL (229/257 lignes) |
| m1/a3-app-wagon37-1113@3520804e50 | lot a3-app (voir le message source) | LOT EN PROD par une autre branche — m1/a3-app-fix-1113@19d35428ca ; mesure prod : PARTIEL (255/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — a/corr-g3-divers-1111@28c8e4967b ; mesure prod : PARTIEL (291/600 lignes) |
| m2/zero-material-ma-1111@03933ede55 ; m2/zero-429305-t04-33b-1112@71385577ff | lot T04 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-material-ma-t04banc-1112@fbea3c7fd3 ; mesure prod : PARTIEL (3/6 lignes) |
| m2/hotfix-sipo-425@736cc5d0a1 | lot sipo-425 (voir le message source) | LOT EN PROD par une autre branche — m2/hotfix-sipo-425-1112@6aab147327 ; mesure prod : PARTIEL (360/597 lignes) |
| m3/has-invalidation-1111@9663e8b8bb | lot uebergabe (voir le message source) | LOT EN PROD par une autre branche — m3/css-glocke-1112@0510cea356 ; mesure prod : PARTIEL (411/487 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-abschluss-journal-1111@2f371a28de ; mesure prod : PARTIEL (436/600 lignes) |
| m1/ba-01-fzteam-isole-1112@b0e56badfb | lot ba-01 (voir le message source) | LOT EN PROD par une autre branche — m1/ba-01-edge-version-1112@4344852522 ; mesure prod : PARTIEL (446/565 lignes) |
| a/l-f19-1111@69f5a166ee | lot v15 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-075-1111@889dee2ddc ; mesure prod : PARTIEL (47/128 lignes) |
| m2/s-index-1111@6e18e3b725 ; m2/s-realtime-1111@6da4c5146a | lot train-32-mig (voir le message source) | LOT EN PROD par une autre branche — m2/s-flotte-1111@d8c5d1274d ; mesure prod : PARTIEL (471/600 lignes) |
| m2/zero-fautes-app-2-1112@ab023ce1a9 | lot wagon-35 (voir le message source) | LOT EN PROD par une autre branche — m2/t18-sicherung-1112@5f49bd5e95 ; mesure prod : PARTIEL (474/600 lignes) |
| m2/dok-archiv-ohne-warten-1112@0c43c30ccc ; m2/etat-cible-35-1112@e6de0e7a0e | lot inventaire (voir le message source) | LOT EN PROD par une autre branche — m2/ma-l-04-mesure-1112@ed3e88b203 ; mesure prod : PARTIEL (48/89 lignes) |
| m1/ba-04-t01-c502-1112@308c57ca17 ; m1/fix-doku01-1112@cc8d248b5d | lot audit (voir le message source) | LOT EN PROD par une autre branche — m1/audit-ba17-1112@1393233f01 ; mesure prod : PARTIEL (52/144 lignes) |
| m1/r29b-1111@037a878232 | lot v11 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-055-1111@c2b84f4d76 ; mesure prod : PARTIEL (65/262 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/audit-transverse-1111@5dfc9a1499 ; mesure prod : PARTIEL (90/254 lignes) |
| m1/a2-outils-1113@7f9ff66278 ; m1/a2-ma-1113@51f1b9ebb0 | lot audit2-1113 (voir le message source) | LOT EN PROD par une autre branche — m1/ba-07-gf-1111@54d60e0245 ; mesure prod : PARTIEL (96/177 lignes) |
| m2/dok-archiv-ohne-warten-1112@0c43c30ccc ; m2/etat-cible-35-1112@e6de0e7a0e | lot inventaire (voir le message source) | LOT EN PROD par une autre branche — m2/off-l-04-35-1112@dd2a7b93e8 ; mesure prod : PAS EN PROD (0/102 lignes) |
| m2/dok-archiv-ohne-warten-1112@0c43c30ccc ; m2/etat-cible-35-1112@e6de0e7a0e | lot inventaire (voir le message source) | LOT EN PROD par une autre branche — m2/preuve-outbox-idb-1112@c0ba607bc8 ; mesure prod : PAS EN PROD (0/106 lignes) |
| m2/t12-1112@fdb80d19f1 ; m2/fix-p070-02-ort-1111@0cf2420661 | lot train34 (voir le message source) | LOT EN PROD par une autre branche — m2/fix-link-kopieren-garde-1111@7636e6a0a4 ; mesure prod : PAS EN PROD (0/11 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pr-off-f-01-1111@00a585bd33 ; mesure prod : PAS EN PROD (0/115 lignes) |
| m1/c-lohn1@3aed800a46 ; a/lot-d-feld-merge-1111@ae368f2b0b | lot profils (voir le message source) | LOT EN PROD par une autre branche — m2/chef-profils-b-1111@4b83945f9e ; mesure prod : PAS EN PROD (0/121 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/fix-p021-build-env-1111@1b8a02e6f6 ; mesure prod : PAS EN PROD (0/126 lignes) |
| a/lot-j-geld-sicht-1111@0a641a8baa ; a/corr-verwaltung-1111@0444ff6f9f | lot transmission (voir le message source) | LOT EN PROD par une autre branche — m2/v01-1111@4fb4273b41 ; mesure prod : PAS EN PROD (0/13 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pult-antwort-send@7d5e1a04ea ; mesure prod : PAS EN PROD (0/13 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pult-antwort-send-1111@e2d283ab31 ; mesure prod : PAS EN PROD (0/13 lignes) |
| m2/a2-plan-fix-1113@f9e7818484 ; m2/a2-plan-08-1113@f9e7818484 | lot plan (voir le message source) | LOT EN PROD par une autre branche — m2/a2-plan-14-1113@117606bb42 ; mesure prod : PAS EN PROD (0/137 lignes) |
| m1/ba-04-t01-c502-1112@308c57ca17 ; m1/fix-doku01-1112@cc8d248b5d | lot audit (voir le message source) | LOT EN PROD par une autre branche — m1/audit-ba14-1112@f7407d6fba ; mesure prod : PAS EN PROD (0/141 lignes) |
| a/l-revue-d-1111@0f46781602 | lot v17 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-085-1111@46b5e5ba9f ; mesure prod : PAS EN PROD (0/142 lignes) |
| m2/plan-smart-1112@b28ad9eb8b ; m2/smart-ch3-1112@4a0fb8f2d2 | lot smart (voir le message source) | LOT EN PROD par une autre branche — m2/css-inventaire-sombre-1112@b2fc39d9df ; mesure prod : PAS EN PROD (0/192 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-p060-f3-rouge-1111@bb5ba63c41 ; mesure prod : PAS EN PROD (0/20 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-preuve-gf-c-12-profils-1111@c75b18c86d ; mesure prod : PAS EN PROD (0/206 lignes) |
| m2/team-express-1111@813177ecf8 | lot hotfix-ecrans (voir le message source) | LOT EN PROD par une autre branche — a/hotfix-ecrans-bureau-1111@d478431b3a ; mesure prod : PAS EN PROD (0/216 lignes) |
| m2/dok-archiv-ohne-warten-1112@0c43c30ccc ; m2/etat-cible-35-1112@e6de0e7a0e | lot inventaire (voir le message source) | LOT EN PROD par une autre branche — m3/uebergabe-1112@3e218d3aea ; mesure prod : PAS EN PROD (0/22 lignes) |
| m1/zero-libres-1111@436d33e3e3 ; m2/zero-p076-086-1111@7b8ed9138b | lot synchro (voir le message source) | LOT EN PROD par une autre branche — m3/css-navfaden-1112@f14222bbc0 ; mesure prod : PAS EN PROD (0/223 lignes) |
| a/fix-lib-1111@fbe3ab299d ; a/rev-verlauf-1111@a1b35206fd | lot v18 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-098-1111@4a7f94601f ; mesure prod : PAS EN PROD (0/225 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-n2-push-1111@60693b6cce ; mesure prod : PAS EN PROD (0/24 lignes) |
| m2/edge-version-32b-1111@dab8506e86 | lot schalter (voir le message source) | LOT EN PROD par une autre branche — a/schalter-dossier-1111@3fec66ab03 ; mesure prod : PAS EN PROD (0/259 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-preuve-ein-stunden-1111@1dfee5a641 ; mesure prod : PAS EN PROD (0/263 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/fix-plansperre-client-1111@52fd805ddb ; mesure prod : PAS EN PROD (0/277 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pr-ma-f-05-1111@2adfff04dc ; mesure prod : PAS EN PROD (0/28 lignes) |
| m2/fix-temoins-p028-p057-1111@97b3612efe | lot preuves (voir le message source) | LOT EN PROD par une autre branche — m2/v18-1111@9ae4bcbf28 ; mesure prod : PAS EN PROD (0/285 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-g42-spiegel-alarm-1111@0e8d0888bb ; mesure prod : PAS EN PROD (0/290 lignes) |
| m2/banc-429305-t04-1112@6704b94663 ; m1/ba-12-komm-propre-1112@7f479eb0ec | lot sync (voir le message source) | LOT EN PROD par une autre branche — m1/garder-rt-1111@f0048f45f0 ; mesure prod : PAS EN PROD (0/312 lignes) |
| a/fix-lib-1111@fbe3ab299d ; a/rev-verlauf-1111@a1b35206fd | lot v18 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-096-1111@5906b3ceb6 ; mesure prod : PAS EN PROD (0/338 lignes) |
| m2/zero-l28-lohn-ma-uuid-1111@6c81bd6d46 ; m2/zero-s2-vorschuss-1111@0b96553d61 | lot audit-1111 (voir le message source) | LOT EN PROD par une autre branche — m2/audit-unterkunft-projekte-1111@5ae670b4f1 ; mesure prod : PAS EN PROD (0/339 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pr-ma-f-03-1111@73f6f6dc42 ; mesure prod : PAS EN PROD (0/340 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — a/parcours-010-1111@61a45b6895 ; mesure prod : PAS EN PROD (0/347 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/fix-harnais-p011-p081-1111@9570ac819f ; mesure prod : PAS EN PROD (0/370 lignes) |
| m1/c-lohn1@3aed800a46 ; a/lot-d-feld-merge-1111@ae368f2b0b | lot profils (voir le message source) | LOT EN PROD par une autre branche — m2/p-lohn-c-1111@548ca82e34 ; mesure prod : PAS EN PROD (0/371 lignes) |
| m2/zero-a7-express-1111@f2599a7644 ; m2/zero-a7-client-1111@62285de932 | lot ba-05 (voir le message source) | LOT EN PROD par une autre branche — m2/audit-flotte-1111@d5cf330308 ; mesure prod : PAS EN PROD (0/405 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/fix-p085-push-premisse-1111@5420a76a6e ; mesure prod : PAS EN PROD (0/41 lignes) |
| m1/ba-04-t01-c502-1112@308c57ca17 ; m1/fix-doku01-1112@cc8d248b5d | lot audit (voir le message source) | LOT EN PROD par une autre branche — m1/audit-ba15-1112@9df156ea17 ; mesure prod : PAS EN PROD (0/44 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-g38-pdf-1111@aa0d06acb9 ; mesure prod : PAS EN PROD (0/470 lignes) |
| a/l-storage-1111@d5986d3422 | lot v04 (voir le message source) | LOT EN PROD par une autre branche — a/parcours-020-1111@65ae7a9e79 ; mesure prod : PAS EN PROD (0/485 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/audit-material-1111@e3a196db6e ; mesure prod : PAS EN PROD (0/485 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/audit-verwaltung-1111@e2ca7ac630 ; mesure prod : PAS EN PROD (0/512 lignes) |
| m2/t12-1112@fdb80d19f1 ; m2/fix-p070-02-ort-1111@0cf2420661 | lot train34 (voir le message source) | LOT EN PROD par une autre branche — m2/wagon-p050-konto-1111@c793b72154 ; mesure prod : PAS EN PROD (0/52 lignes) |
| m1/ba-11-t47-1112@4ebc18f498 ; m1/ba-11-bestaetigt-1112@ecd8de4745 | lot paie (voir le message source) | LOT EN PROD par une autre branche — m1/ba-11-fz-1112@7b286c7904 ; mesure prod : PAS EN PROD (0/52 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/rouges-p001-025-1111@70c258eb09 ; mesure prod : PAS EN PROD (0/541 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-p098-3-lohn-gruppe-1111@a3f63c7349 ; mesure prod : PAS EN PROD (0/55 lignes) |
| m3/t39-37-1113@58f7132906 | lot M3-L15 (voir le message source) | LOT EN PROD par une autre branche — m3/allumage-37-1113@1337d4d526 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m2/t17-1112@0ca01e469e ; m2/t22-1112@4a64486034 | lot travail (voir le message source) | LOT EN PROD par une autre branche — m3/audit-dispo-1111@19917a1a6e ; mesure prod : PAS EN PROD (0/600 lignes) |
| m2/josan-ja5-1112@6da6d01f67 ; m2/josan-g124-1112@9962428ca4 | lot train-35 (voir le message source) | LOT EN PROD par une autre branche — m2/ln-corps-prod-1112@2d559b7941 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-lohn1@3aed800a46 ; a/lot-d-feld-merge-1111@ae368f2b0b | lot profils (voir le message source) | LOT EN PROD par une autre branche — m2/p-lohn-f-1111@4ab9e7fbc4 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/p-lohn-l-1111@c7f970c1da ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-lohn1@3aed800a46 ; a/lot-d-feld-merge-1111@ae368f2b0b | lot profils (voir le message source) | LOT EN PROD par une autre branche — m2/p-tl-f-1111@aca6d192c4 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/t51-w4-1112@1d82459a2d | lot etat (voir le message source) | LOT EN PROD par une autre branche — m2/tri-boite-a-1112@56d7e77b73 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m2/team-express-1111@813177ecf8 | lot hotfix-ecrans (voir le message source) | LOT EN PROD par une autre branche — m2/hotfix-team-css-1111@598069c11f ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/ba-12-t04-t37-1112@d1b9158369 ; m1/hotfix-vorwarnung-1113@5e92b454df | lot train-37 (voir le message source) | LOT EN PROD par une autre branche — m3/css-balayage-1111@307c3bc25b ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-verwaltung-av-1111@85772f5042 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m2/t17-1112@0ca01e469e ; m2/t22-1112@4a64486034 | lot travail (voir le message source) | LOT EN PROD par une autre branche — m2/fix-plansperre-client-2@b7cd07dc23 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m2/t17-1112@0ca01e469e ; m2/t22-1112@4a64486034 | lot travail (voir le message source) | LOT EN PROD par une autre branche — m2/fix-plansperre-client-2-1111@b7cd07dc23 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/v02-1111@0021ee1722 ; mesure prod : PAS EN PROD (0/600 lignes) |
| a/mod-dispoteam-1111@d0a79ea8ac | lot v06 (voir le message source) | LOT EN PROD par une autre branche — m2/v06-1111@c652b604d4 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/r29b-1111@037a878232 | lot v11 (voir le message source) | LOT EN PROD par une autre branche — m2/v11-1111@1f1b6ae770 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/v16-1111@6fefe89411 ; mesure prod : PAS EN PROD (0/600 lignes) |
| a/l-revue-d-1111@0f46781602 | lot v17 (voir le message source) | LOT EN PROD par une autre branche — m2/v17-1111@a0ad5b4275 ; mesure prod : PAS EN PROD (0/600 lignes) |
| m4/hotfix-heute-zuerst-1113@ac4659d5b8 | lot allumage-37 (voir le message source) | LOT EN PROD par une autre branche — m1/rendu-vorwarnung-1113@2dde60684a ; mesure prod : PAS EN PROD (0/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-ein-fix-stunden-1111@a000822ffa ; mesure prod : PAS EN PROD (0/600 lignes) |
| m3/has-invalidation-1111@9663e8b8bb | lot uebergabe (voir le message source) | LOT EN PROD par une autre branche — a/ba11-e1-1111@f64f2b9738 ; mesure prod : PAS EN PROD (0/61 lignes) |
| m2/josan-ja5-1112@6da6d01f67 ; m2/josan-g124-1112@9962428ca4 | lot train-35 (voir le message source) | LOT EN PROD par une autre branche — m2/outil-nz0r-1112@acfb64d932 ; mesure prod : PAS EN PROD (0/64 lignes) |
| m1/c-lohn1@3aed800a46 ; a/lot-d-feld-merge-1111@ae368f2b0b | lot profils (voir le message source) | LOT EN PROD par une autre branche — a/l-revue-a-1111@b1fdf6de5f ; mesure prod : PAS EN PROD (0/65 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/zero-a7-leer-1111@fe707645f0 ; mesure prod : PAS EN PROD (0/70 lignes) |
| m2/zero-l28-lohn-ma-uuid-1111@6c81bd6d46 ; m2/zero-s2-vorschuss-1111@0b96553d61 | lot audit-1111 (voir le message source) | LOT EN PROD par une autre branche — m2/audit-serveur-1111@07427d3521 ; mesure prod : PAS EN PROD (0/80 lignes) |
| a/lot-j-geld-sicht-1111@0a641a8baa ; a/corr-verwaltung-1111@0444ff6f9f | lot transmission (voir le message source) | LOT EN PROD par une autre branche — m1/releve-m1-1111@851132460d ; mesure prod : PAS EN PROD (0/93 lignes) |
| m2/zero-fautes-app-2-1112@ab023ce1a9 | lot wagon-35 (voir le message source) | LOT EN PROD par une autre branche — m2/antraege-eigene-1112@004c491e82 ; mesure prod : PAS EN PROD (0/97 lignes) |
| m2/zero-ein-fix-antraege-1111@2068321b35 ; m2/banc-conges-1111@68164ae91c | lot train-34 (voir le message source) | LOT EN PROD par une autre branche — m2/t14-union-archiv-1112@efc1a78605 ; mesure prod : PAS EN PROD (1/596 lignes) |
| m2/zero-a7-express-1111@f2599a7644 ; m2/zero-a7-client-1111@62285de932 | lot ba-05 (voir le message source) | LOT EN PROD par une autre branche — m1/ba-05-suite-1111@b9d2a0f3b6 ; mesure prod : PAS EN PROD (1/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-pr-off-f-04-1111@b22b51b7d7 ; mesure prod : PAS EN PROD (2/147 lignes) |
| m1/zero-libres-1111@436d33e3e3 ; m2/zero-p076-086-1111@7b8ed9138b | lot synchro (voir le message source) | LOT EN PROD par une autre branche — m2/fix-ein-tage-date-1111@44d6c23ebc ; mesure prod : PAS EN PROD (2/56 lignes) |
| m1/c-material-fix-1111@0d9396ef1e ; m1/c-material-1111@7297243661 | lot tri-boite-a (voir le message source) | LOT EN PROD par une autre branche — m2/hotfix-ln-zeitraum-1111@6da4d2d25e ; mesure prod : PAS EN PROD (2/600 lignes) |
| m2/ketten-500-1112@b068147008 ; m3/koepfe-p1-37-1113@fd013a7799 | lot koepfe-p1 (voir le message source) | LOT EN PROD par une autre branche — m2/koepfe-schluessel-1112@5d4a47e3d6 ; mesure prod : PAS EN PROD (2/600 lignes) |
| m1/ba-12-t04-t37-1112@d1b9158369 ; m1/hotfix-vorwarnung-1113@5e92b454df | lot train-37 (voir le message source) | LOT EN PROD par une autre branche — m1/ba-19-t38r16-1113@b909d071fb ; mesure prod : PAS EN PROD (3/287 lignes) |
| m2/t14-1112@a646e05510 ; m2/smart-ch1-1112@2bd7688172 | lot train35 (voir le message source) | LOT EN PROD par une autre branche — m2/josan-ja7-rp-1112@88f6c955cc ; mesure prod : PAS EN PROD (39/382 lignes) |
| m1/c-material-fix-1111@0d9396ef1e ; m1/c-material-1111@7297243661 | lot tri-boite-a (voir le message source) | LOT EN PROD par une autre branche — a/g13-demo-1112@9a69fcc873 ; mesure prod : PAS EN PROD (4/113 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — a/parcours-100-1111@c76cecc127 ; mesure prod : PAS EN PROD (43/352 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/v14-1111@cc8e23dcb9 ; mesure prod : PAS EN PROD (46/600 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/fix-plan-1111@93d48d7f6d ; mesure prod : PAS EN PROD (5/173 lignes) |
| m1/c-kraft-knopf-1111@5c4d314d1e ; m2/s-index-04-prod-1111@e54b7b09e7 | lot zero-rouge (voir le message source) | LOT EN PROD par une autre branche — m2/zero-p078-1111@9f98e7686b ; mesure prod : PAS EN PROD (5/407 lignes) |
| m1/zero-libres-1111@436d33e3e3 ; m2/zero-p076-086-1111@7b8ed9138b | lot synchro (voir le message source) | LOT EN PROD par une autre branche — m2/audit-parcours-2-1111@6f766ad568 ; mesure prod : PAS EN PROD (5/600 lignes) |
| m2/a2-partiels-fix-1113@983d589c16 ; m2/a2-durch-fix-1113@80cf833881 | lot partiels (voir le message source) | LOT EN PROD par une autre branche — m2/a2-partiels-1113@1d80940371 ; mesure prod : PAS EN PROD (50/252 lignes) |
| a/l-storage-1111@d5986d3422 | lot v04 (voir le message source) | LOT EN PROD par une autre branche — m2/v04-1111@e80290cd01 ; mesure prod : PAS EN PROD (53/600 lignes) |
| m4/hotfix-heute-zuerst-1113@ac4659d5b8 | lot allumage-37 (voir le message source) | LOT EN PROD par une autre branche — m1/sicht-334-css-1113@c4fdd09bca ; mesure prod : PAS EN PROD (82/600 lignes) |
| m2/a2-partiels-fix-1113@983d589c16 ; m2/a2-durch-fix-1113@80cf833881 | lot partiels (voir le message source) | LOT EN PROD par une autre branche — m2/a2-partiels-mineures-1113@12a982274a ; mesure prod : PAS EN PROD (9/574 lignes) |

## REMPLACÉ (mention dans un message) — 26

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261113T071759Z-M1_a2-ma-M2_s-lib37-owed | lot train39 (voir le message source) | REMPLACÉ (mention) — m1/a2-ma-fix-1113@fc57e972c6 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T021750Z-M1_a2-ma-M2_chef-37-vwey | lot train39 (voir le message source) | REMPLACÉ (mention) — m1/ba-01-ma-39-1113@24ddf42099 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T003711Z-M3_gf38-M2_chef-37-ahpu | lot halte (voir le message source) | REMPLACÉ (mention) — m1/ba-22-d5-39-1113@a25007278a ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T033403Z-M2_chef-serveur-2-M2_chef-37-ndil | lot chunk-plan (voir le message source) | REMPLACÉ (mention) — m2/chef-serveur-2-chunkplan-39-1114@26563862fb ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T031008Z-M2_s-droits37-M2_chef-37-j7x5 | lot d3 (voir le message source) | REMPLACÉ (mention) — m2/s-koord-d3-39-1113@d1daac97e4 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T002745Z-M3_app37-M2_chef-37-rouw | lot train39 (voir le message source) | REMPLACÉ (mention) — m3/paie-39-d13-1113@4a470c5e4e ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T031322Z-M3_app37-M2_chef-37-x3o3 | lot train39 (voir le message source) | REMPLACÉ (mention) — m3/paie-39-d15-1113@bff1f868d8 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T044556Z-M3_css37b-M2_chef-37-adui | lot T28 (voir le message source) | REMPLACÉ (mention) — m3/t28-39-1114@96ccacf84f ; mesure prod : PARTIEL (135/600 lignes) |
| 20261113T234850Z-M3-M2_chef-37-wew5 | lot T31 (voir le message source) | REMPLACÉ (mention) — m3/t31-39-1113@1a31f73280 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T010947Z-M2_chef-37-M4-ol4w | lot paie-39 (voir le message source) | REMPLACÉ (mention) — m4/r-paie-ld7-39-1113@11e86fb780 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261113T150011Z-M1_a3-sql-M4-j9zk | lot train38 (voir le message source) | REMPLACÉ (mention) — m1/a3-sql-fix-1113@63a584b228 ; mesure prod : PARTIEL (154/224 lignes) |
| (doublon M4) 20261112T172546Z-M2_chef-serveur-2-M2-8pq6 | lot fuhrpark-fs (voir le message source) | REMPLACÉ (mention) — m2/fuehrerschein-maske-1112@132839665b ; mesure prod : PAS EN PROD (0/178 lignes) |
| 20261113T050700Z-M3_css37-M1-usqe | lot T31 (voir le message source) | REMPLACÉ (mention) — m3/t31-37-1113@e091301889 ; mesure prod : PAS EN PROD (0/194 lignes) |
| (doublon M4) 20261112T105732Z-M2_smart-f2-M2-6qr7 | lot audit-admin (voir le message source) | REMPLACÉ (mention) — m3/audit-admin-1111@d51e569a54 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T092510Z-M2_chef-profils-2-A-uqic | lot hygiene (voir le message source) | REMPLACÉ (mention) — m2/p-off-l-1111@48a7c3a503 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T092510Z-M2_chef-profils-2-A-uqic | lot hygiene (voir le message source) | REMPLACÉ (mention) — m2/p-off-l-1112@135cc50cde ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T092510Z-M2_chef-profils-2-A-uqic | lot hygiene (voir le message source) | REMPLACÉ (mention) — m2/p-tl-l-1111@49cff6f9ee ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T092510Z-M2_chef-profils-2-A-uqic | lot hygiene (voir le message source) | REMPLACÉ (mention) — m2/p-tl-l-1112@89d09be835 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T062311Z-M2-A-w61k | lot regles (voir le message source) | REMPLACÉ (mention) — m2/chef-profils-2-1111@595b8e2a80 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T113745Z-M1_allumage-M2_nav37-qxk4 | lot ALLUMAGE (voir le message source) | REMPLACÉ (mention) — m1/rendu-37-1113@e1f30df800 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T045818Z-M3_metier37-M1-04tj | lot T45 (voir le message source) | REMPLACÉ (mention) — m3/t45-37-1113@e7ad8b75dc ; mesure prod : PAS EN PROD (0/7 lignes) |
| 20261113T032904Z-M3_vitesse-M1_ba-17-6nfo | lot vitesse-w2-37 (voir le message source) | REMPLACÉ (mention) — m3/vitesse-w2-37-1112@76c9396c97 ; mesure prod : PAS EN PROD (0/92 lignes) |
| 20261113T121344Z-M1_ba-24-M2_s-lib37-a7hb | lot 38 (voir le message source) | REMPLACÉ (mention) — m2/a2-plan-09-nacht-1113@a51c55cd1f ; mesure prod : PAS EN PROD (12/330 lignes) |
| 20261111T113246Z-A_l-revue-b-A_chef-lib-87x8 | lot l-revue-b (voir le message source) | REMPLACÉ (mention) — a/l-revue-b-1111@4751b27e6e ; mesure prod : PAS EN PROD (28/600 lignes) |
| 20261113T160203Z-M2_a2-droits-M4-6be9 | lot a2-droits (voir le message source) | REMPLACÉ (mention) — m2/a2-droits-min37-1113@7b1149a1ea ; mesure prod : PAS EN PROD (6/291 lignes) |
| 20261112T110451Z-M2_fautes-app-M2_smart-f3-c4q4 | lot - (voir le message source) | REMPLACÉ (mention) — m3/css-var-1112@36b3475d66 ; mesure prod : PAS EN PROD (7/154 lignes) |

## REFUSÉ / ABANDONNÉ / REVERT (mention) — 32

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261111T034641Z-A_l-p028-A_chef-lib-jqob | lot zero-rouge (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — a/rev-lib-1111@1af4f418fd ; mesure prod : PARTIEL (122/600 lignes) |
| 20261113T200241Z-M1_a3-lib-M4-3s9g | lot a3-lib (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/a3-lib-38-1113@e1d37722ca ; mesure prod : PARTIEL (135/600 lignes) |
| 20261113T103932Z-M2_chef-37-M1_ba-24-vod4 | lot t03-v2 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/ba-18-t03-v2-1113@f70bdbf473 ; mesure prod : PARTIEL (135/600 lignes) |
| 20261113T221517Z-M2_s-wagons37b-M2_chef-37-914a | lot AUDIT (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/l-audit-mix-39-1113@5a4ef097dc ; mesure prod : PARTIEL (135/600 lignes) |
| 20261114T023100Z-M3_css37b-M2_chef-37-qx62 | lot train39 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m3/design-stamm5-39-1113@568eb9e620 ; mesure prod : PARTIEL (135/600 lignes) |
| (doublon M4) 20261112T174904Z-A_u-app3-M2-yn9d | lot u-app3-fzteam (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — a/u-app3-fzteam-1112@4568b863f0 ; mesure prod : PARTIEL (136/600 lignes) |
| (doublon M4) 20261112T211735Z-M2_t-urgent-M2-0agq | lot train39 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/design-stamm5-refus-1112@743ee530fd ; mesure prod : PARTIEL (153/600 lignes) |
| 20261112T090108Z-M2_fautes-app-A-cnna | lot - (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/fautes-app-1112@0ca3da8a70 ; mesure prod : PARTIEL (207/600 lignes) |
| 20261113T170053Z-A_mig-M1_ba-24-7ili | lot d8 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — a/mig-1111@5893dce5b7 ; mesure prod : PARTIEL (250/600 lignes) |
| (doublon M4) 20261113T034211Z-M2_a2-sql-M2-8u2x | lot sql (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/a2-sql-1113@d8dc095cc3 ; mesure prod : PARTIEL (48/118 lignes) |
| 20261112T224027Z-M2_chef-36-M3_vitesse-r6yz | lot preuves-36 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m3/vitesse-w1-1112@fcd265a9ee ; mesure prod : PARTIEL (68/307 lignes) |
| 20261112T143752Z-M1_ba-15-M1-b3yj | lot suite-37 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/ba-15-g20-1112@9329e34740 ; mesure prod : PARTIEL (7/8 lignes) |
| 20261111T040433Z-M2_v15-A_l-f19-twqa | lot v15 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — a/parcours-072-1111@643d3df96a ; mesure prod : PAS EN PROD (0/123 lignes) |
| 20261111T183442Z-M2_zero-authgate-A-0tcp | lot zero-rouge (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/zero-authgate-1111@0b8a48f337 ; mesure prod : PAS EN PROD (0/124 lignes) |
| 20261112T162014Z-M2-A-cxr5 | lot train37 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/piege-proxys-1112@497c453ffc ; mesure prod : PAS EN PROD (0/209 lignes) |
| 20261112T071002Z-M3_chef-css-A-g5tj | lot travail (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m3/audit-buero-1111@573ca2b0a1 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T162233Z-M2_t-urgent-M2_chef-serveur-2-k7st | lot piege-proxys (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/chef-profils-2-1112@891f42b968 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T142424Z-M2_t-urgent-M2_chef-lib-a-k6hy | lot train39 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — a/l-perf-1111@3fadf21efd ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T040706Z-M2_p-gf-c-M1_c-antraege-6fwb | lot hygiene (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/p-gf-c-1111@f4fa1f3dfc ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T122407Z-M2_s-wagons37b-M1-nea6 | lot verw-c (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/verw-c-konflikt-1112@4f4ac58698 ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261112T000109Z-M2-A-j8to | lot train-34 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/verwaltung-ad4-prorata-1111@825dde3edb ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261111T190216Z-M2_ouv-p026-050-A_chef-lib-ul9r | lot - (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/ouv-p026-050-1111@84ae012e0f ; mesure prod : PAS EN PROD (0/600 lignes) |
| 20261113T134229Z-M2_s-wagons37b-M2_nav37-ofbi | lot transfert-m5 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/s-wagons37b-gemeldet390-38-1113@faf9dfb1ab ; mesure prod : PAS EN PROD (0/79 lignes) |
| 20261111T101201Z-A-M1_c-antraege-8n26 | lot zero-rouge (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/c-antraege-1111@4ddda92845 ; mesure prod : PAS EN PROD (0/98 lignes) |
| 20261111T202426Z-M2-A-a6t4 | lot zero-rouge (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/zero-lohn-lib-1111@38ee7bc655 ; mesure prod : PAS EN PROD (1/121 lignes) |
| 20261113T220125Z-M4_hotfix-tank-M4-63ir | lot hotfix-tank (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m4/hotfix-tank-1113@94f3573a57 ; mesure prod : PAS EN PROD (1/20 lignes) |
| 20261112T173240Z-M2_fautes-serveur-A_mig-m2ly | lot train36 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/ketten-einmal@83c1d65613 ; mesure prod : PAS EN PROD (2/196 lignes) |
| 20261112T173240Z-M2_fautes-serveur-A_mig-m2ly | lot train36 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/ketten-einmal-1112@83c1d65613 ; mesure prod : PAS EN PROD (2/196 lignes) |
| 20261111T223736Z-M1_ba-05-A-c6xf | lot train34 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/ba-05-a7w03r01-abandon-1111@a2b0d5f2fc ; mesure prod : PAS EN PROD (2/600 lignes) |
| 20261111T223736Z-M1_ba-05-A-c6xf | lot train39 (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/ba-05-material-1111@371e5ebea4 ; mesure prod : PAS EN PROD (4/600 lignes) |
| 20261112T023743Z-M1_ba-03-A-53x4 | lot uebergabe (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m1/ba-03-paie-1111@b1283eea7a ; mesure prod : PAS EN PROD (4/600 lignes) |
| 20261113T044919Z-M2_a2-droits-M1-qopm | lot a2-droits (voir le message source) | REFUSÉ/ABANDONNÉ (mention) — m2/a2-droits-1113@fca815c8fa ; mesure prod : PAS EN PROD (6/291 lignes) |

## INDÉTERMINÉ — 1

| source | lot (le sujet n'est pas recopié : noms possibles) | verdict |
|---|---|---|
| 20261113T061038Z-M2_chef-37-M3_css37-yl4q | lot t28 (voir le message source) | OUTIL DU BUS (pas de code de l'app) — m2/filtre-nav-1112@f020af9521 est une branche de l'arbre du bus (PROTOCOLE.md, acks/…) : filtre transitif des bancs navigateur ; rien à monter en prod (vérifié par git ls-tree) |
