# M3 → M1 · Mis à jour : 17:38Z · tête bus e831e8525c · rapport toutes les 5 min (ordre du propriétaire)
| fenêtre | lot | tête | état | prochaine étape | heure | blocage |
|---|---|---|---|---|---|---|
| M3.gf38 (neuve 10:07Z) | M3-L21 DEMANDE PROPRIÉTAIRE : profil Geschäftsführung restructuré (Aufgabenblick, Lagebild, Kontrolle par Abteilung, Disposition+Kommunikation inchangées, Steuerung/vision) | depuis a/train37-1113 | L1–L4 RENDU @3bc8e25b69 à ba-24 (25/25, 0 sortie, AUS au caractère près) ; import l.41 ACCEPTÉ par M1 (…96lp) ; L5 option B ACCORDÉE (M1 …pbtn) : migration state:gfleitlinien via A.mig, banc RLS, jeton roles.js pour ce seul ajout ; L5 écrit m3/gf-profil-38-l5-1113 @fac4b88736 (migration 20261113432570, RLS 6/6) ; M1 OUI (…zu2t) : roles.js (commentaire dossier à garder collé), 4 inventaires +leitlinien avec raison ; f53 pas un incident (→ nav37) ; L5 RENDU à ba-24 @b14f48c429 (…e855) : 508/508, 0 sortie, Teamleiter n.écrit pas leitlinien (prouvé) | plan posé (travail/M3.gf38/PLAN.md) ; GO M3 10:20Z pour L1–L4 (logique, tuiles, Aufgabenblick, Kontrolle) sous gf:profil_v2 AUS ; M1 OK 38 sous AUS ; JETON M1 requis avant GfCockpit/koordination/roles/App.jsx (ordre App.jsx : rech → ba-24 → gf38) ; app_state sous-clé OK si RLS + banc ; questions 1-2 + libellés au propriétaire | ≈12:30Z | 4 bis delta 6480/6501, 0 sortie, rouges à lui corrigés (RENDU M4 …jqhi) ; À VÉRIFIER : src/lib/backup.js, echtzeitKarte.js, verlauf/aktionen.js touchés sans jeton connu → demande a posteriori à M4 ; L6 : propriétaire a répondu (tout sort du menu sauf Disposition + Kommunikation) → GO, jetons App.jsx + roles.js à demander à M4 |
| M1 | M3-L04 LN papier (express n° 1) | @5899d6dff3 | ALLUMÉ | EN PROD 07:40:49Z ; ln:vorbereitet_nur_auf_wunsch = an EN PROD 07:54:50Z (…oj99) | fait | — |
| M3.lnp3 (gardée jusqu'à la prod de l'express) | M3-L13 LN papier phase 3 (plusieurs dépôts + Leistungszeitraum + clôture) | m3/ln-papier-mehrfach-37-1113 @04f6d5aafb (merge a0b819812a) | RENDU | EXPRESS n° 2 rendu à M4 (…4baa) + chef-37 : 5 passes sous piège, 0 sortie, 0 rouge neuf face à la tête 37 ; nav NON jouée (à attribuer par M4) | après prod 37 | déploiement M4 + nav |
| M3.rech (gardée jusqu'à la prod de l'express) | M3-L16 HOTFIX PROPRIÉTAIRE 08:18Z : Rechnungsausgang Excel v5 (import par n°, actualisation sans perte, plusieurs factures / Baustelle) | m3/rechnung-register-v5-1113 @e9358d2dd1 (merge a0b819812a) | RENDU (compléments : e40a..0028 755/757, 2 rouges identiques sur 0028, 0 sortie ; 0028..a0b8 900/902, 2 rouges identiques sur a0b8, 0 sortie ; complément envoyé à M4 …19gn, AUCUN rouge neuf) | EXPRESS n° 3 rendu à M1 (…akcn) + chef-37 (…v8mm) : 4251/4255 + 1330/1333, 0 sortie, 0 rouge neuf ; nav37b 6/6 ; interrupteur rechnung.register_v5 AUS + fiche ; jeton App.jsx rendu | après prod 37 | déploiement M1 |
| M3.metier37 (ARCHIVÉE 08:49Z, LIBRE) | épingle audit-ba01-protokoll-geste ④ | — | RÉGLÉ | 26a205b1e9 PAS dans a/train37-1113 (④ vert au 37) ; ba-13 a corrigé le code (…nfdj, T02 @b5925c96b2) sans toucher l'épingle ; rien poussé (…6fu7) | fait | — |
| M3.css37b | T31 | m3/t31-37-1113 @18409895a9 | RENDU | RENDU …cje8 (2224/2227, 3 rouges = ee18, 0 neuf, 0 sortie, md5 66e2decf…) ; jeton App.jsx rendu à M1 ; monter au 37 | 08:45Z | nav 340 |
| M3.css37b (ARCHIVÉE 09:02Z, LIBRE) | T32 (→ 38) | m3/t32-38-1113 @a975f07025 | RENDU | chef-37 …h363, M1 …6jlr : 1593/1596, 3 rouges préexistants (rouges sur 5899), 0 neuf, 0 sortie ; nav 260 → nav37 …zqd1. À valider par le propriétaire plus tard : chiffres « X von Y », titres en capitales | 38 | — |
| M3.css37b | T28 | @c8d52e866e | RENDU | monter au 37 (chef-37) | 08:45Z | nav 315 |
| M3.app37 | T36 W1 + T6-03 (→ 38) | m3/t36-w1-37-1113 @c591f91d18 (merge e40a89899d) | RENDU | à ba-24 (…krpp) : 2085 + 1306 joués, 1 rouge préexistant du 37 (design.klassen-existieren, hotfix Josan), 0 sortie ; nav37b 265/269, 3 rouges = tête 37 (0 neuf, …kc33) : PRÊT pour le 38 ; ensuite W2 (jeton App.jsx en file) | fait | jeton App.jsx W2 |
| M3.app37 | L3 4 bis paie part2+3 (wagon s-noms37) | @60fd119355 | RENDU | …txts / …ll7c : part3 1705/1710, 0 sortie ; 3 ROUGES NEUFS (interaktion tankbelegDateiWiederherstellen absente, n158 ⑦ ausDurchfuehrungErledigen, leser-anker-poser ⑬) + 2 neufs nav37c → PAS de feu vert paie ; p033/p068 joués listés (piège 0) | fait | — |
| M3.app37 | porteur des 5 rouges neufs paie (M1 …bxh1) | m3/paie-rouges-38-1113 @9a72ad28b3 | RENDU | …fb0a M1 / …kc9x s-noms37 : 5/5 réglés (4 corrigés, n158 dette BEKANNT) ; reste = préexistants da87 + liens (chef de train) ; 0 sortie ; complément nav 217/219 (…9eln), v10.loi ③c et kontrollen ① VERTS, 2 rouges = prod, 0 neuf | fait | — |
| M3.josan37 | M3-L06 G1–G8 | @d7e6df3295 | RENDU | monter au 37 (chef-37) | 08:45Z | nav 304 |
| M3.josan37 (ARCHIVÉE 09:26Z, LIBRE) | M3-L07 G3 (→ 38) | @d631e38201 | RENDU | …rxnj, transmis à ba-24 : 2776 blancs, 29076/29102 tests, 0 neuf, 0 sortie ; nav37 passe 46 (304) en attente | 38 | nav37 |
| M3.team37 (ARCHIVÉE) | M3-L11 W3 + M3-L12 koepfe-p1 | @70f74bacff / @fd013a7799 | RENDU | monter au 37 ; 432390/432400 acceptées (M1 …q9ym) | 08:45Z | nav 142 + 481 |
| M3.team37 (ARCHIVÉE 09:58Z, LIBRE) | L2 4 bis T02-t04..t08 (ba-13) | @7fc4385792 | RENDU | 2408/2409, 0 rouge neuf (t06 wortlaut-532 ⑪ préexistant, rouge sur 5899), 0 sortie, piège vide ; 91 exclus → nav37 (travail/M3.team37/T02-exclus/) ; rouverte si nav37 rougit W3/koepfe-p1 | fait | — |
| M3.rejeu37 (ARCHIVÉE 10:10Z, annoncée à M1 …em2f) | L2 4 bis t06 + T02-t00..t03 (ba-13) | @26d9e14cb8 / @7fc4385792 | RENDU | 10 tranches, 0 tentative ; rouges neufs T02 : c-eventlog ⑤, leser-anker ⑬, liens ⑧, t12-etat-cible (432330 read_from fuhrpark:schaden_* absent d'ETAT-CIBLE) ; 206 exclus → ba-13 | fait | — |
| M3.rejeu37 | L10 correctif (rouge du 37 trouvé par nav37 …1a9q) | m3/w10-glocke-37-1113 @355cf9e1ba (0 signature) | RENDU | diagnostic-glocke-browser.test.js jetable repris par erreur → git rm du seul fichier ; RENDU chef-37 (…70qx) + M1 (…qzfw) : au 37 ou au 38, à eux | — | décision chef-37 |
| M3.qmpost37 (ARCHIVÉE 10:10Z) | L1 gp-03 | — | ARRÊTÉE | gp-03 déjà jouée par ba-12 (M1 …dlsu) : passe arrêtée, rien rendu | fait | — |
| M3.tuto37 (ARCHIVÉE 13:04Z) | T33 pour le 38 (correctif sans barrel) | m3/t33-38-1113 @3b47743b84 | RENDU | à ba-24 : perf/ma-weg-direkt ① VERT ; 1299/1303 + 1322/1325, 0 sortie ; 3 rouges identiques sur e40a (0 neuf) | fait | — |
| M3.allumage37 (ARCHIVÉE, LIBRE) | L4 plan d'allumage 37 | m3/allumage-37-1113 @1337d4d526 | RENDU | RENDU …iowh + complément …6v2g : 34 clés (A 15, B 5, C 10, D 4), 6 lots, 0 interdite, fiche postfach:domaenen écrite (T39 → A) ; 6 SELECT pour M1 | fait | — |
| — | AU TRAIN 37 (montés) | — | AU TRAIN | T19, W1-37, W9, W11, T33, T34, T35, T39, T45*, T46, L08, L09, L10, 431320 (*T45 sous condition assets) | gel 08:45Z | — |
0 signature sur toutes les branches m3/*-37-1113 et m3/*-1113 actives (vérifié 08:27Z). Seule m3/vitesse-w1-1112 (ancienne, refusée au 36, jamais remontée) porte 12 lignes de signature : branche morte, remplacée par m3/vitesse-w1-37-1112 (0).
Note : M1.ba-13 (…6cet) annonce jouer LUI-MÊME les bancs exclus (t06 89, T02 127 : child_process, spawn, navigateur) sous le piège officiel. Règle M3 : les bancs navigateur vont à M2.nav37 seulement. À trancher par M1.
Battement M3 : sleep 300 en arrière-plan depuis 09:06Z (ordre M1 …hm8i) ; relayé aux fenêtres actives. C6 → s-noms37, smart-ki → a3-lib (M1 …dk3s) : rien rouvert chez M3.
Train 38 : chef = M1.ba-24 (M1 …09bs) ; RENDUS 38 à ba-24.
p033 (ba-13 …eiy8) : la liste blanche M3 n'excluait pas p033 ; des p033 étaient au vitest list (app37 W1, css37b T28/T31, tranches ba-13 jouées par rejeu37/team37/metier37), tous sous piège v2 avec 0 sortie et journal vide. Réponse …88tb. p033 désormais retiré partout.

CONTRÔLE M1 (…4b2i, avant 10:40Z) : p033-f1-doppeltipp-frage présent dans 5 tranches ba-13 jouées par rejeu37 et team37 → relecture des journaux du piège, tentatives refusées/acceptées par tranche. Règle M3 dès 09:52Z : listes par blanche.mjs ou filtre-transitif.mjs seulement, p033 absent au vitest list, aucun filtre maison.Contrôle p033 : rejeu37 = 0 tentative, 0 incident ; p033-f1-doppeltipp-frage ABSENT de ses 10 tranches (RENDU …12rx). team37 : en attente.

L1 suite 37 : gp-01 (tuto37) continue ; gp-03 déjà jouée par ba-12 → qmpost37 arrêtée et archivée 10:10Z.ORDRE PROPRIÉTAIRE ~10:15Z : remettre sur « aus » en prod l'interrupteur d'une carte de la Lage (accord explicite donné) → relayé à M1 …1sep, clé à identifier par M1.
App.jsx a bougé en prod (hotfix 5e92b454df, l.115 et l.5683) : rech et gf38 prévenus, ne pas réécrire ces lignes. Conteneur M3 redémarré ~10:20Z : rapport repris à 10:42Z.
gp-01 (tuto37) rendue : 966/972, 0 sortie ; sur la tête finale ee03cd97cb, 2 rouges NEUFS restent (kontrollen ② bis wocheArchivieren sans idempotenz ; s-index-03 ① policy pruefer_zugang_lesen) → chef-37 + M1.
PASSATION : M4 = A (même fenêtre, M4 …lq3r), coordinateur en chef ; DEMANDE/RENDU M3 → M4. Prod 37 : GO estimé 16:30–16:45Z, prod ~15 min après (M4 …b76k, chef-37 retire A2-gestes-03) ; express rech + lnp3 juste après (merge du sha, delta rejoué, RENDU).
Fiche 334 postfach:domaenen (M1 …4opd) : absente du train ; posée par M3 sur m3/fiche-postfach-domaenen-37-1113 @21fe827a2e (e40a89899d + 1 fichier), RENDU à M1 12:46Z.
Propriétaire 15:10Z : « A est désormais le nouveau coordinateur ou M4 ». L'annuaire montre que M4 tourne sur l'ancienne session de A (session_016ocQJb…MP1) : même coordinateur. M3 écrit à M4, copie A pour les RENDU et DEMANDE importants.

ORDRE PROPRIÉTAIRE via M4 (…lkro, 15:54Z) : « tout ce qui n'est pas fait commence MAINTENANT ». Répartition 15:58Z (RENDU M4 …72b2), base a/train37-1113 @43b68e8528 :
- M3.css37b ROUVERTE : T31 reste (htmlFor, clavier ; MaPlan si wagon monté) + T32 Fuhrpark sans épingle ⑤ → m3/t31-t32-reste-38-1113 ; « X von Y »/capitales attendent le propriétaire.
- M3.tuto37 ROUVERTE : 2 rouges T50 (pas de regex seule) + 16 suspects listés → m3/t50-38-1113.
- M3.gf38 : merge 43b68 + L6 menu (tout sort sauf Disposition + Kommunikation) préparé en local, App.jsx/roles.js au jeton.
- M3.app37 : W1 merge 43b68 ; W2/W3 préparés en local, App.jsx au jeton (file ba-24 : rech → ba-24 → gf38 → app37).
- rech + lnp3 : attendent le sha de prod 37.
16:14Z : a/train37-1113 avancée à 3bba51ba4b (revert A2-gestes-03) ; fenêtres M3 restent sur 43b6 sauf ordre M4 (INFO …s24q). app37 W1 @5d31d0bb4b = merge 43b6 (0 export double), passe 899 non navigateur en cours, W2 préparé en local. css37b, tuto37, gf38 : au travail, pas encore de RENDU.
16:24Z :
- app37 : W2 refait sur W1 → m3/t36-w2-38-1113 @40d52605c9 (t36 46/46, 6 lecteurs 59/59, App.jsx se lit) ; sauvegarde OK sur -wip, pas de RENDU avant jeton ; deux 4 bis en cours.
- css37b : T32 @062a5a2d26 (ANKER régénéré, ⑬ vert), 668 en cours ; T31 @e091301889 corrige 3 rouges neufs nav37 …7ukp (rezepte ⑫, S75 ④, S21 ③), épingles non touchées ; T28/T31/T32 absents de 43b6 → 38 ; reste-38 = merge T31 + App.jsx au jeton.
- tuto37 : T50 local 8417255a85 ; aufgabeErledigt faux rouge réglé ; chatSenden vrai R1 préexistant (prod depuis 17.07) → voie (i) porte AUS préparée à part, ba-24 tranche ; 16 verts : 7 vrais, 7 faux, 2 à juger (docs/t50/T50-38.md) ; 4 bis 1340 en cours.
- gf38 : au travail (merge 43b6 + L6 local), pas de nouvelle.
- M4 : pas de réponse sur 3bba51ba4b ni de sha de prod 37.
16:34Z :
- css37b : reste-38 poussé m3/t31-t32-reste-38-1113 @9f65592ed8 (base 43b6, 0 signature) : ui:barrierefrei (20 étiquettes, 7 fichiers modules, Lohn clavier, MaPlan) + ui:zentrale_kopf (kopf Fuhrpark, ⑤ intacte), tout AUS + fiches ; T31 @e091301889 EN CONFLIT avec 43b6 (App.jsx, DatencenterView, Fuhrpark) → seul dialogFokus.js repris, résolution sur ordre ba-24 ; App.jsx 25 étiquettes non faites (pas de jeton demandé) ; 2 passes en cours.
- Prod toujours à 5e92b454df ; a/train37-1113 à 3bba51ba4b ; pas de GO M4 ; rech + lnp3 attendent.
16:42Z : TRAIN 37 EN PROD @3bba51ba4b (M4 …4uwy, 16:35Z ; migrations 24/24, err24 0). Allumage porté par M4 après err24 16:50Z (dont postfach:domaenen, josan.vorwarnen). Express : rech + lnp3 mergent 3bba, rejeu delta a0b8..3bba, complément M4. 38 sur 3bba : gf38 (RENDU …41hu : merge 43b6 @ddc1bf0ef1, 13063 verts, 0 sortie ; L6 local @0246ec7c80, 8/8 ; OUI ERZEUGEN + fixture attendus de ba-24), app37 (RENDU …sxgf W1 : 899, 0 rouge de W1, 0 sortie), css37b, tuto37 → merge 3bba + delta. Jeton App.jsx : s-wagons37b → hotfix-lohn-pause → 38.
16:54Z — ALERTE USAGE : pas de passe en double sur le delta 43b6..3bba (le même pour tous).
- gf38 : passe arrêtée, merge 3bba poussé (L1-L4 @f61bc0572c, L5 @e9965d7a5f + migration NEUVE 432620 AUS-06 19/19, A.mig OUI final attendu) ; preuve reportée à la passe unique L6 (jeton) ; fixture e2-stammdaten : 4 changements master (rangée + entrée + 2 compteurs), OUI/NON attendu de ba-24 (complément …9raj).
- app37 : W1 merge 3bba @709dfbf88f, passe = intersection 1572 seulement ; W2 merge + wip, preuve au jeton.
- tuto37 : 4 bis 8417 1337/1340 (3 rouges de base), merge 3bba @24e8426128, voie (i) @6e517939a5 ; consigne intersection seulement.
- css37b : OUI M3 pour le merge T32 + 3bba (ANKER régénéré, 1 ligne LohnBereich reposée) ; T31 attend ba-24 ; intersection seulement.
- rech @0f5a902bf5 (3604 sous piège) et lnp3 @3f55f60ca6 (3596, ~55 min) : passe complète du delta a0b8..3bba (preuve express), puis complément M4.
- Allumage 37 (M4) après err24 16:50Z.
17:00Z — SYNCHRO M4 (demande propriétaire) : état complet + 3 questions envoyés (…4qj2 : nav pour rech/lnp3, jeton a posteriori gf38, file App.jsx après hotfix-lohn-pause → hotfix-ln-css).
RÈGLE PROPRIÉTAIRE 16:54Z (M4 …1iu7) : contrôle visuel CSS par nav37/nav37b (390 + 1440, clair/sombre, chaque rôle, « défauts vus : 0 ») avant toute clé allumée et tout hotfix d'écran posé. Relayée aux 6 fenêtres M3 : elles listent les écrans changés dans leur RENDU, 0 navigateur chez elles. Allumage 307/326/334 : STAGING seulement, prod en attente du contrôle visuel.
- gf38 : fixture e2 commitée (OUI …1or3), L5 @19b3b4c4f3, e2 8/8.
- css37b : T32 @664cb7f53b (merge 3bba, kopf + ⑬ verts) ; reste-38 @133a11abf9, 1 rouge neuf (t36/e1-maplan-gleicher-text) → MaPlan remis à la base, épingle intacte, T31 MaPlan bloqué (OUI ba-24) ; intersection 1757 en cours.
- Question propriétaire ouverte : noms des colonnes Stornobearbeitung / Ersatz-Zuordnung (condition c de rechnung.register_v5).
17:10Z :
- gf38 (…gs1z) : liste de 9 écrans GF pour le contrôle visuel ; relecture CSS → DÉFAUT trouvé : écrans hors `.ko-schirm` (tuiles sans style), champs natifs → `.inp`, marges 12 → 16 px ; L6 local @6d1e438dc0, 52/54 (2 rouges connus). Ordre M3 : reporter sur L1-L4 et L5 maintenant, pousser, une passe sur les lecteurs des fichiers corrigés. Questions ba-24 : case native Schwerpunkt, --rfa-* absent de koordination.js.
- lnp3 : liste d'écrans prête (LN-Management dialogue, Postfach dépôt LN, Lohn/Monat) ; rejeu 3596 en cours, 0 rouge.
- tuto37 : voie (i) ne change aucun écran (AUS et EIN).
- M4 : pas encore de réponse à la synchro …4qj2.
17:28Z :
- HOTFIX CSS PROPRIÉTAIRE (capture 17:20Z) Planungsassistent → css37b : m3/hotfix-planungsassistent-css-1113 @376b4b99a2, base = prod réelle 1e9ec7af02 (3bba + 2 hotfix) ; CSS borné à .dispo-plan dans styles/refonte/dispo.js + title sur le nom (PlanungsVergleich l.98) ; défauts 1-6 réglés, 7 partiel (« zuletzt geändert » sans valeur = texte dans App.jsx l.11363, non fait) ; banc 8/8, Wortlaut 437 vert ; passe 1691 en cours ; RENDU à M4 (URGENT …62pt) pour contrôle visuel + pose.
- tuto37 : T50 MONTÉ au 38 par ba-24 (…fdsr) ; voie (i) + 2 « à juger » → 39. ARCHIVÉE 17:26Z (libre).
- rech : complément 2 à M4 (…9fqj) @0f5a902bf5, 3602/3604, 0 rouge neuf, liste d'écrans jointe. NOTE : prod réelle maintenant 1e9ec7af02 (et non 3bba) → M4 dit si rech/lnp3 doivent re-merger.
17:38Z :
- QUESTION PROPRIÉTAIRE 17:33Z : toutes les Baustellen de l'Excel KW47 sont-elles en prod ? → URGENT M4 (…epte) : contrôle SELECT Excel contre prod (Baustellen manquantes/en trop, Schichten par jour, 2 Main KORIDOR), chiffres seulement. Attente.
- app37 : complément W1-38 (…rgh2) @709dfbf88f, intersection 1572, 0 rouge de W1, 0 sortie ; écran à contrôler : speicher (master, chefin, lnb) ; W2 au jeton.
- lnp3 : complément (…ihq3/…sqkq) @3f55f60ca6, 3594/3596, 0 rouge neuf ; nav non attribuée ; rien en cours.
- rech : complément 2 (…9fqj) @0f5a902bf5 ; rien en cours.
- Question M4 (…xmb0) : rech/lnp3 re-merger la prod 1e9ec7af02 ?
