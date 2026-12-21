# Inventaire des gardes qui bloquent le concept — C2-GARDES-RETRAIT, 21.12.2026

Prod lue : ea05d52206 (h68, garde de paie des tests déjà retirée) ; paquets refaits sur la prod h71 ba76e0521a. Ordre du Chef, 21.12, mot pour mot :
« Tous les trucs qui ont été bloqués doivent être faits. S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
Ça ne vient pas de moi. Arrêtez de me saboter le code. »

Origine : toutes les gardes ci-dessous ont été posées par des fenêtres (auteurs git « Claude », « REPRISE », « PLANSPIEL »,
« COMPTE2 », « COMPTE3 », « COORD »). Aucune n'est un commit du Chef.

Rouges : la suite complète de la prod (Berlin) a été lancée puis coupée à 1 h 57 par la limite de temps (aucun rapport).
Les rouges ci-dessous viennent des exécutions ciblées, fichier par fichier, sur ea05d52206 (colonne « rouge sur prod »).
Une garde verte aujourd'hui bloque quand même : elle rougit dès qu'un lot fait le travail voulu (c'est ce qui a mis des
parties du Planspiel en « BLOQUÉ, nicht verfügbar », voir compte3/LISTE-BLOQUE-HOTES-1221.md).

## A. Listes fermées d'importeurs de la V2 (paquet P1 — RETIRÉ)

| Garde | Fichier | Ce qu'elle bloque | Origine | Rouge sur prod |
|---|---|---|---|---|
| V2_HOSTS | src/modules/v2/zeit/__tests__/zeit.test.js (banc « AUS = l'app identique : seuls les hôtes nommés importent v2 ») | tout fichier hors v2 qui importe un écran ou un module V2 sans être inscrit, avec ses cibles exactes ; cause des parties BLOQUÉ du Planspiel (L2 Tafel, L3 Zeit-Ort, L4 Dossier, L5, L6, L8, L9, L7, L10, L11, L13, L14) | 8865ff3eb3 Claude 16.12 (fichier) ; liste « hôtes nommés » e4ba96d431 REPRISE 18.12 | vert (la liste a été allongée à la main le 21.12) |
| R33 « aucun fichier de l'app n'importe la V2 » + DEPOSANTS + témoin | src/modules/v2/recette/__tests__/recette.test.js | même chose, côté kern/ressourcen/propagation/recette (5 déposants exacts, exceptions nommées mot pour mot) | fb183280b1 Claude 16.12 ; DEPOSANTS 926377d969 REPRISE 19.12 | vert |
| « hors de v2/, le modèle V2 n'est lu QUE par anschluss ou ansicht » (PUR_NAMENTLICH, DEPOSANTS, imports figés) | src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js | tout lecteur hors v2 qui lit un modèle V2 | fb1ecd8c34 REPRISE 18.12 ; e6fca1e540 REPRISE 19.12 | vert |
| « garde zeit V2_HOSTS : n'importe RIEN de src/modules/v2 » | 6 bancs de lots du Planspiel : assistent-stimme, gedaechtnis-ort, praeferenzen, quartiere-team, terrain-ort (cibles « import() seulement »), pupitre/rundgang-recette | ces lots ne peuvent pas brancher la V2 | lots K-PS-* 21.12 (COMPTE3/COMPTE2) | vert |

## B. Gardes H4 du Planspiel 1215 (paquet P2 — RETIRÉ / RÉDUIT)

Dossier src/modules/planspiel1215/__tests__/planspiel-1215-garde, posé par 967b779307 REPRISE 15.12 (« H4 — gardes transverses »),
complété par f5476b71b8 REPRISE 17.12 (témoin serveur), e0aef46261 / ba8ccee193 PLANSPIEL 18.12 et 518bb69499 REPRISE 18.12 (aus-octet).

| Garde | Ce qu'elle bloque | Décision |
|---|---|---|
| garde-serveur ③ : liste FERMÉE des fonctions serveur (relevé figé 6346443653 + nachtrag), interdit de migration « planspiel », interdit .rpc de paie | v2_praeferenzen_lesen / v2_praeferenz_setzen / v2_praeferenz_loeschen (L14 §7.3), toute lecture neuve du Planspiel | liste fermée RETIRÉE ; GARDÉ : aucune écriture directe en base (.from().insert/update/delete/upsert, stockage, /rest/v1) depuis le Planspiel — donnée réelle |
| garde-serveur-temoin + _migrationsRegel.js | idem (migration du Planspiel) | RETIRÉ |
| garde-ecran ⑤ (ni select, ni date/heure, ni px sauf 1px, ni #000, « Std. », aucun 0) | toute UI du Planspiel hors de ces règles de style | RETIRÉ |
| garde-epingles ⑥ (nombre de lignes de 9 fichiers + AssistentFrage.jsx identique à 6346443653) | tout changement de ces hôtes | RETIRÉ |
| garde-lecteurs ④ (lesen/*.js purs, graphe) | un lecteur qui lit Supabase, React, le client | RETIRÉ (règle neutre dans _regeln.js ; 18 bancs de lots l'appliquent encore et restent verts) |
| garde-paie ① + Machbarkeit | le Planspiel qui touche la paie ou la Machbarkeit | RETIRÉ (garde de paie retirée par le Chef) |
| garde-aus-octet, -baustellen, -design, -live ⑦ (HTML de MeinZwilling/ReglerSeite identique à l'octet à 6346443653) | toute évolution de ces écrans | RETIRÉ |
| garde-cles ② (16 clés interdites) | 14 clés du concept (notifications:kv, verlauf:kv, planung:arbzg_streng…) | RÉDUIT aux 2 clés qui SUPPRIMENT des données réelles : tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201 |

Rouge sur prod : aucun de ces fichiers (ils sont verts) ; ils bloquent les lots (L14 et les parties BLOQUÉ).

## C. Épinglés : nombre de lignes et empreintes figés (paquet P3 — RETIRÉ)

| Garde | Fichiers | Ce qu'elle bloque | Origine |
|---|---|---|---|
| « App.jsx garde 22520 lignes » et autres comptes figés (split("\n").length / \n compté = N) | 159 assertions dans 136 bancs (44 × App.jsx 22520, 26 × 22521, puis LnManagementView 1263, etc.) | toute ligne ajoutée à App.jsx et aux autres fichiers comptés | dès bce655b2ee Claude 11.11, puis chaque train |
| empreinte figée de V2Vergleich.jsx (sha-256 à ef2a07438c et à la tête) | src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx | tout changement de V2Vergleich.jsx | lot I155 19.12 |
| lot_fini.py règle 4 (EPINGLES : 0 ligne ajoutée à App.jsx, AssistentFrage, ZwillingModulBand, MeinZwilling, LeitstandPremium, planZwilling, NetzCockpit, KraftstoffLeitstand, PlanspielTor ; src/styles.js inchangé) | docs/plan-1217/controle/lot_fini.py (bus) | REFUS de tout lot qui touche ces fichiers | COORD2 19.12 |

Restant (paquet suivant, non fait ici) : scripts/__tests__/c2-montages-fremd.test.mjs + src/modules/v2/ansicht/__tests__/_montagesFremd.js
(lignes « étrangères » figées des 6 hôtes de montages-c2-1219 ④), COMPTE2 19.12.

## D. Filtres de mots du bus (RETIRÉ / RÉDUIT, commit sur reprise/plan-1217)

| Script | Filtre | Décision |
|---|---|---|
| controle/lot_fini.py | INTERDITES (dokumente:blob, kv.spiegel_fehler_alarm, fix:ma_suche_ersatz_1218, tagesbericht:datenschutz, netz:qe_saisie_1202, fix:projekte_kein_falsches_gruen_1219…) | réduit aux 2 clés qui suppriment des données réelles |
| controle/lot_fini.py | épinglés, src/styles.js | note seulement |
| controle/lot_fini.py | lookbehind ajouté | AVERTISSEMENT seulement (un lookbehind casse l'app sur un iPhone à Safari < 16.4 : à regarder, plus bloquant) |
| controle/controle_strict.py | INTERDITES du volet C (lohn, paie, projekte, pilot_, v2_pilot/steuerung/krise/vergleich/szenari/modi/stadt, fristen_fragil, events_factures…) : ces clés n'apparaissaient JAMAIS dans « à allumer » | réduit aux 2 clés |
| compte3/outils-c3/verif-pret.sh | compte epingles_touches, ui_px, ui_select, lookbehind ; PROD figée à d38e6bccfa | n'exclut rien (affichage) ; PROD périmée signalée à COORD2, non modifié (outil du compte 3) |

## E. Restes de la garde de paie et pureté (inventoriés, pas encore retirés)

| Garde | Fichiers | Ce qu'elle bloque | Origine |
|---|---|---|---|
| keine-paie, keine-paie-jsx, paie-garde-graphe (RETIRÉS en P4 ; 11 rouges sur prod ba76 : V2Pilot, pilotHost, PilotBranche, PassageFreigabe, passage1220) | src/modules/v2/__tests__/ | toute importation de la paie depuis la V2, donc aussi supabase.js | 6e438c4020 REPRISE 17.12 ; ad8daed93a / 8933ca7705 COMPTE2 18-19.12 |
| bancs de la machine de garde (paie-wache, paie-wache-laden, paie-garde-abs/breit/journal/mig-grep/streng) | src/__tests__/ | rien de l'app (ils éprouvent la garde débranchée) | 8e91b708e6 / 854ae00414 REPRISE 19.12 |
| vite-config-fermeture-1219 | src/__tests__/gardes-t6-1219/ | toute config vite qui importe un nom de paie | 2a02f06933 COMPTE3 20.12 |
| _kasten-ohne-paie, c2-ohne-paie-1219, c2-paquet-1219, c2-vsk-1219/ohne-paie | src/__tests__/ | bancs écrits pour ne pas charger la paie | COMPTE3 / COMPTE2 19.12 |
| filtres de paie dans les parcours de bancs (istPaie, PAIE_NAME, __ohnePaie) | ~417 bancs | ne bloquent rien (ils sautent les fichiers de paie à la lecture) | 19.12 |
| reinheit (pureté V2 : ni supabase, ni paquet, ni réseau, reste dans v2) | src/modules/v2/kern/__tests__/reinheit.js, 67 bancs | un modèle V2 qui lit le serveur | 4d7d1bfab1 Claude 16.12 ; garde de paie I117 COMPTE2 19.12 |
| AUS identique à l'octet, figé sur un vieux commit | c2-aus-octet-global-1219 (Chromium), aus-octet-hotfix7-1219 (0cfa530676), modi-echt-1219 (7b38b5827d), chiffres-*-1215-aus-octet, rest-1215-aus-octet, vues-1215-aus-octet, meine-schritte-v2-1215, mz01-aus-octet, css-sans-cle-aus-octet, daumen-ziel-aus-octet, raccords-c1-aus-octet | toute évolution des écrans hôtes, même voulue | 8d00abc3d1 COMPTE2 19.12 et lots 15-19.12 |

## F. GARDÉ (et pourquoi)

- Écriture vers un vrai Supabase depuis les tests : src/__tests__/setup-netzsperre.mjs, setup-banc-ohne-prod.mjs, scripts/lib/banc-ohne-prod.mjs (plugin vite) ; c2-garde-hotes-1219 (aucun hôte Supabase réel dans le bundle) ; m1-supabase-repli-1112/kein-rueckfall-auf-prod.
- Hygiène des commits : pas de vrai nom ni montant.
- Les clés qui suppriment des données réelles : tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201 (garde-cles réduite, lot_fini, controle_strict).
- Planspiel : aucune écriture directe en base (garde-serveur réduite).
- lot_fini : une clé neuve doit avoir sa fiche docs/schalter (c'est le texte que le Chef lit pour allumer) — ce n'est pas une protection.

## Paquets

| Paquet | Branche | Contenu |
|---|---|---|
| P1 | c2/gardes-retrait-p1-1221 | A |
| P2 | c2/gardes-retrait-p2-1221 | B |
| P3 | c2/gardes-retrait-p3-1221 | C (bancs) |
| bus | reprise/plan-1217 | D |
| P4 | c2/gardes-retrait-p4-1221 | keine-paie, keine-paie-jsx-1219, paie-garde-graphe-1219 (11 rouges de la prod en moins) |
| P5 (remise) | — | pureté reinheit, AUS figés, c2-montages-fremd : voir REMISE-GARDES.md |
