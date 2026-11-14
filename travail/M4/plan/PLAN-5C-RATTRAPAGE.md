# PLAN 5C — rattrapage section D (22 branches m3/ et coord/)

Lecture seule. PROD = origin/coord/train-ecrans-5 @86cba9abef. 39 = origin/a/train39b-1113 @536a7f2678.
Fonctions lues dans bus/travail/M3/tri/TRI-*.md (lignes « À REPRENDRE »).

Contrôle de base, fait pour les 22 : aucune n'est ancêtre de la prod ni du 39 (`git merge-base --is-ancestor` = non partout).
Les verdicts « DÉJÀ EN PROD » viennent donc des lignes de code (fichier:ligne).

## 1. Verdicts par branche et par fonction

| # | branche @sha | fonction(s) « À REPRENDRE » | verdict | preuve |
|---|---|---|---|---|
| D1 | m3/t36-w1-37-1113 @709dfbf88f | (a) SpeicherView sort d'App.jsx à l'identique ; (b) garde 3 liens d'import (variante B) ; (c) « Alle empfangenen Uploads löschen » s'arrête au 1er échec et le dit (T6-03) ; (d) 2 corrections après union avec le 37 | **À AJOUTER AU PROGRAMME** → ligne R1 | absent des 4 plans (grep « T36 W1 », « SpeicherView », « speicherAlle » : 0). Prod et 39 : `function SpeicherView` encore dans App.jsx:14839, `freigebenAlle` App.jsx:14907 ; src/modules/dateien/SpeicherView.jsx et speicherAlle.js absents. |
| D2 | m3/t36-w2-38-1113-wip @13a47f4fc1 | (a)–(d) de W1 + (e) MonatView (Statistik) sort d'App.jsx à l'identique | (a)–(d) : **COPIE de R1** (W1 @709dfbf88f est ancêtre : `is-ancestor` oui, commit 13a47f4fc1 « merge de W1 ») ; (e) : **À AJOUTER AU PROGRAMME** → ligne R2 | prod et 39 : `function MonatView` encore dans App.jsx:12527 ; src/modules/statistik/MonatView.jsx absent. Aucun plan ne le cite. |
| D3 | m3/t36-w2-37-1113-wip @26cc4ec7c2 | Speicher (a)(b)(c) + MonatView (e) | **ANCIENNE VERSION de R2** (m3/t36-w2-38-1113-wip) | 064d7a3db0 (W2-38) refait cd6e27a91b (W2-37) sur la tête du 37 ; 5d7529b854 = « reprise de 265e1b8a4d » ; la part Speicher = commits W1 (0ea37941b9, 2130512f81) présents dans les deux. |
| D4 | m3/css-cibles-1111 @b26f00f934 | ⓘ NK-Register 44 px ; ⓘ Entscheidungsfeld 44 px | **DÉJÀ EN PROD** | remplacé par W5c @5605cc3ba9, ancêtre de la prod (`is-ancestor` oui). Prod : NkRegister.jsx:46 et :138 (nkInfoZielStil, 44 px dans nkInfoZielStil.js:21) ; Entscheidungsfeld.jsx:66 et :511. |
| D5 | m3/css-cibles-modules-1111 @9cf262fa10 | assistent puces/Ja-Nein/onglet « Heute » 44 px ; fuhrpark .seg2.wide 44 px ; fuhrpark ligne d'import ; smart « Tagesplan öffnen » 44 px | **DÉJÀ EN PROD** | W5c @5605cc3ba9 ancêtre de la prod. Prod : smart/zieleStil.js:29 et :31 (règles assistent identiques, sous smart.ziele_44, schalter.js:26) ; zieleStil.js:27 (.sx-link) ; fuhrpark/components/fuhrparkZieleStil.js:23-24 (.seg2.wide), branché FuhrparkBereich.jsx:1904. |
| D6 | m3/t46-1112 @a56d1a588f | Aide : anneau par module + invitation première fois, derrière interrupteur éteint | **DÉJÀ EN PROD** | phase2.js, TutorialEinladung.jsx, TutorialStart.jsx : diff vide branche ↔ prod. Câblage en prod : TutorialAnstoss.jsx:47 et :105, TutorialHost.jsx:43 (`phase2Aktiv`, `modulRinge`), phase2.js:34 (`josan:tutorial:phase2`). Le reste du diff = changements plus récents de la prod (T33, FAUTE-A2). |
| D7 | m3/t50-38-voie-i-1113 @6e517939a5 | Carburant : retirer une demande envoyée par erreur (voie i, kraftstoff:chat_zuruecknehmen) | **COPIE de m3/t50-38-voie-i, déjà tranché « ne pas reprendre »** (PLAN-3, abandonnés, ligne 259) | même lot (la branche sans suffixe n'existe pas sur origin ; le plan la nomme sans « -1113 »). Raison du plan : T50 posé, voie (i) jamais choisie. |
| D8 | m3/d13-sim5-39-1114 @c4bae9bcea | tout le paquet D13 sim5 (AB-122, AB-ZB1/2, BA06-B5, L04–L30, d1 reprise, m2 lohn-entscheide, paie 3, « actif puis refusé »…) | **ANCIENNE VERSION de PLAN-1 P03 (m4/r-paie-d14-39-1113)** | `is-ancestor d13-sim5 r-paie-d14` = oui. Note : la part « Urlaub au prorata » (lohn:urlaub_anteilig) y est, refusée par le propriétaire : PLAN-1 la laisse éteinte. |
| D9 | m3/paie-39-d13-1113-wip @c616a8733f | 15 fonctions paie (clés AUS, PDF Büro, mineurs, ÜZ par jour, Wartezeit, n°560, Fixgehalt, boucle d'imports…) | **ANCIENNE VERSION de PLAN-1 P03 (m4/r-paie-d14-39-1113)** | `is-ancestor` oui vers r-paie-d14, vers m3/paie-39-d13-1113 et vers d13-sim5. |
| D10 | m3/paie-rouges-38-1113 @9a72ad28b3 | ligne du dépôt Tankbeleg remise en forme | **ANCIENNE VERSION de PLAN-1 P03e (m3/paie-38-rouges-1113)** | `is-ancestor` oui. |
| D11 | m3/d15-rendu-39-1113 @b8085ba7d7 | D15 : onglet actif « on » du .seg, intro « Einzelne Personen » 0.9em | **ANCIENNE VERSION de PLAN-1 P02 = PLAN-2 A2 (m3/paie-39-d15-1113)** | `is-ancestor` oui. |
| D12 | m3/t28-37-1113 @c8d52e866e | 25 listes vides « nicht geladen » ; Cockpit GF aide commune ; Statistik/Cockpit « pas chargé » | **ANCIENNE VERSION de PLAN-3 P13 = PLAN-4 GF-09 (m3/t28-39-1114)** | `is-ancestor` oui (et ancêtre de t28-38). |
| D13 | m3/t28-38-1113 @13bacaf384 | mêmes 3 fonctions | **ANCIENNE VERSION de PLAN-3 P13 = PLAN-4 GF-09 (m3/t28-39-1114)** | `is-ancestor` oui. |
| D14 | m3/t31-37-1113 @e091301889 | 12 fenêtres dialog + 8 « × » ; 6 fenêtres App.jsx ; 2 finitions ; 2 fenêtres MaPlan | **ANCIENNE VERSION de PLAN-2 J1 (m3/t31-39-1113)** | `is-ancestor` oui. |
| D15 | coord/essai-train-ma-5 @07a1c713ac | icônes 18 px (--mx-ic-m) Anschläge + Team-Kanäle | **COPIE de PLAN-3 P61 (coord/ma-heute-srv-k5)** | `is-ancestor ma-heute-srv-k5 essai-train-ma-5` = oui (fusion 46516554f6) ; commit 161674a17d « ma-v22-k5 · .brk-ic et .mtk-ic à var(--mx-ic-m) » vient de ma-heute-srv-k5. |
| D16 | coord/h3-gate-gf1 @466a6108fa | (a) Duplizieren sans écraser une lecture tombée (H3 appjsx-dup) ; (b) Diagnose : 2 registres servis sans champs inutiles ; (c) r355 : commentaires CSS retirés aussi dans src/styles/refonte/** | (a) **COPIE de PLAN-2 F10 = PLAN-3 P97 (coord/h3-appjsx-dup)** ; (b) **À AJOUTER** → R3 ; (c) **À AJOUTER** → R4 | (a) commit a745016055 contenu dans h3-appjsx-dup et h3-gate-gf1. (b) scripts/lib/register-projektion.mjs absent de la prod et du 39 ; commit a208332997 seulement dans h3-gate-gf1/gf2, refonte-fix-a3/b3, train21-wip. (c) prod et 39 : css-kommentare.mjs:98, motif `/\/src\/styles(\.js|\/[^/]+\.js)$/` qui ignore le sous-dossier refonte/ ; commit a9320827b6 seulement dans coord/r355, h3-gate-gf1/gf2, refonte-fix-a3/b3, train21-wip. |
| D17 | coord/train21-wip @a208f94d76 | mêmes (b), (a), (c) | (a) **COPIE de F10** ; (b) **COPIE de R3** ; (c) **COPIE de R4** | `git branch -r --contains` : a745016055, a208332997 et a9320827b6 sont tous dans train21-wip. |
| D18 | coord/refonte-fix-a3 @f136d7c011 | « = train21-wip pour tout le reste » | (a) **COPIE de F10** ; (b) **COPIE de R3** ; (c) **COPIE de R4** | mêmes 3 commits contenus (`--contains`). PLAN-2 l.307 : refonte-fix-*3 « ne pas reprendre ». |
| D19 | coord/refonte-fix-b3 @73471023eb | idem | idem D18 | idem. |
| D20 | coord/hotfix-schicht-mi5-t23 @3f0a1c56bb | ma-erreichbarkeit écran + mi-5 (tour 9) | **ANCIENNE VERSION de PLAN-3 P18** | `is-ancestor hotfix-schicht-mi5-t23 hotfix-schicht-mi5-t25b` = oui ; P18 remplace coord/hotfix-schicht-mi5-t25b par m1/ba-22-d5-39-1113. |
| D21 | coord/preuves-mae @21c1d2a923 | D1 « nicht gesendet » par Schicht ; D2 « Versand unvollständig » ; D3 maId de session ; D6 refus Bestätigen journalisé ; M3 « Ganze Woche » par cellule | **ANCIENNE VERSION de PLAN-3 P18** | les commits du lot (aac5a03461, 3a0d8781f7, b3c4e6abaa) sont dans coord/ma-erreichbarkeit-t25b et hotfix-schicht-mi5-t25b, que P18 remplace ; le reste de preuves-mae (2 commits) = 7 fichiers de sondes/bancs seulement (`diff --stat ma-erreichbarkeit-t25b...preuves-mae`). |
| D22 | coord/l4-k2-rejeu @c1151caf3f | Gate Sweep dit pourquoi (K12) | **COPIE de PLAN-2 K1 (coord/l4-k12-t24 @2351187d47)** | `is-ancestor l4-k12-t24 l4-k2-rejeu` = oui (fusion 3fa6c68a4e « fusion 2351187d4 »). |

## 2. Lignes à ajouter au programme (format de la consigne)

| n° | item (une phrase) | sources | conflit avec la prod | fichiers touchés (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer ou contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 | T36 W1 : l'écran Speicher sort d'App.jsx à l'identique ; « Alle empfangenen Uploads löschen » s'arrête au 1er échec, ne marque que ce qui est parti, dit « Nicht gespeichert » | m3/t36-w1-37-1113 @709dfbf88f (RENDU « COMPLÉMENT W1-38 », 0 rouge) | oui, léger : prod = 2 docs refaits par instrument (WORTLAUT-ABDECKUNG.md, LIENS-LAUF-4.json) ; 39 = les mêmes + src/__tests__/_quelle.js (union de la liste AUSGELAGERT). App.jsx fusionne sans conflit. | App.jsx l.14839–14976 (remplacement seul, 22520 lignes gardées), src/modules/dateien/SpeicherView.jsx, speicherAlle.js, 4 bancs suivent | **App.jsx** | non | aucun (identique ; le correctif T6-03 ne change l'écran qu'en cas d'échec : pas de clé proposée) | Datencenter › Speicher : contrôle visuel rapide (rendu E2 identique déjà prouvé) | après le 39 (P07 T36 W3 touche d'autres lignes d'App.jsx) ; après P18 (App.jsx, train 40) : revérifier que l.14839–14976 n'ont pas bougé | 41 | JETON (fichiers neufs dateien/SpeicherView.jsx, speicherAlle.js : aucun autre écrivain) | M |
| R2 | T36 W2 : l'écran Monat (Statistik) sort d'App.jsx à l'identique | m3/t36-w2-38-1113-wip @13a47f4fc1 (contient R1 ; preuves E1 + E2 5 cas vertes, mais WIP sans RENDU) | oui, léger : mêmes 2 docs ; contre le 39 + _quelle.js | App.jsx l.12527–12677 (remplacement seul), src/modules/statistik/MonatView.jsx, 6 bancs suivent | **App.jsx** | non | aucun (identique) | Statistik › Monat : contrôle visuel rapide | R1 (la branche porte W1) ; relecture + RENDU avant le jeton | 41 | JETON (fichier neuf statistik/MonatView.jsx : aucun autre écrivain) | M |
| R3 | Diagnose : les deux registres (gate-sweep, seiten-abdeckung) sont servis au build sans les champs que l'app ne lit pas → ouverture plus rapide | coord/h3-gate-gf1 : commits a208332997 + 4259c31c90 + 58a20d6235 (à reprendre en cueillette, pas la branche) | oui : vite.config.js (contre prod et 39) ; banc 58a20d6235 en modify/delete | vite.config.js, scripts/lib/register-projektion.mjs (neuf), bancs perf-0511 | non | non | aucun | Diagnose › Gate Sweep et Seitenabdeckung : s'ouvrent et montrent les mêmes lignes | K1 (PLAN-2, même registre seiten-abdeckung) | 41 | DIAG (PLAN-2) | P |
| R4 | Build : les commentaires CSS sont retirés aussi des 19 fichiers de src/styles/refonte/ (188 commentaires servis aujourd'hui) | coord/r355 (commit a9320827b6, r355-2) | oui : seulement le banc src/__tests__/r355-css-kommentare-build.test.js ; scripts/lib/css-kommentare.mjs passe | scripts/lib/css-kommentare.mjs, banc r355 | non | non | aucun | aucun écran ; contrôle : le paquet stil-*.js ne porte plus de commentaire, rendu identique | — | 41 | DIAG (PLAN-2, part build) | P |

## 3. Couloirs (section D seulement)
- JETON : R1 puis R2, App.jsx seul écrivain. 1 fenêtre.
- DIAG (PLAN-2) : R3, R4 s'ajoutent à K1/K3. Même fenêtre que DIAG.

## 4. File des jetons (section D)
1. R1 (App.jsx l.14839–14976).
2. R2 (App.jsx l.12527–12677), juste après R1.

## 5. Migrations
Aucune.

## 6. Allumages
Aucun interrupteur neuf. Rappel : t46 (josan:tutorial:phase2) et smart.ziele_44 sont déjà en prod ; leur allumage relève des plans qui portent les interrupteurs de la section F.

## 7. Abandonnés (section D)
- m3/t50-38-voie-i-1113 : ne pas reprendre (déjà tranché PLAN-3 l.259).
- coord/h3-gate-gf1, train21-wip, refonte-fix-a3/b3 : ne pas reprendre les branches (PLAN-2 l.307) ; mais cueillir R3 et R4, absents de la prod, et F10 déjà planifié.

## 8. Décision du propriétaire
- Aucune. Point de coordination : PLAN-2 l.307 dit « dépassées par t6 bis » pour coord/h3* et refonte-fix-*3 ; c'est faux pour R3 et R4 (preuve ligne D16). Le PLAN-2 doit les accueillir dans DIAG.

## 9. Risques
- R1/R2 citent des numéros de ligne d'App.jsx : tout autre item App.jsx passé avant (P18, P07) peut les décaler ; rejouer les preuves E1/E2 sur la tête du jour.
- R2 est WIP : sans RENDU, il ne passe pas le jeton.
- Les docs générés (WORTLAUT, LIENS) se refont par leur instrument, jamais à la main.
