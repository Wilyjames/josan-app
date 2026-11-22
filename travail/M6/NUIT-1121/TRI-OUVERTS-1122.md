# Tri des lots ouverts et fermés — 22.11, lecture seule

Fait par un agent de M6, sans écriture en base, sans commit. Sources : FILE.md (état du 22.11 vers 15:50Z), classement de gen.mjs, dépôt git (`git fetch` fait), bus.
Références : **PROD = bc4cd2320d** (pile 15:00Z) ; **PILE 1700 = fd93c08627** (origin/m8/pile-1700-1122, prod vers 16:10Z). Une tête est « en prod » si `git merge-base --is-ancestor <sha> bc4cd2320d` répond oui.
État des clés : carte de prod la plus récente lue (avant l'étape s2-07, 15:56Z) ; « ABSENTE » = clé éteinte.

## Comptes par statut (232 numéros : 115 ouverts + 117 « Fermé · info »)

| statut | nombre | sens |
|---|---|---|
| EN-PROD | 66 | le code est dans la prod (dont 24 avec une clé encore éteinte à allumer) |
| PART-1700 | 2 | dans la pile 1700, pas encore en prod |
| PRÊT-HORS-PILE | 2 | tête prête, ni en prod ni dans la pile 1700 (statut ajouté) |
| ABSORBÉ | 6 | le besoin est déjà couvert par du code en prod |
| REMPLACÉ | 15 | une autre tête ou un lot neuf a pris sa place |
| À-CODER | 7 | décidé, aucune tête en prod ni en pile |
| DÉCISION-PROPRIÉTAIRE | 4 | le propriétaire doit trancher ou agir |
| INCONNU | 8 | preuve insuffisante (ce qui manque est dit) |
| FERMÉ-OK | 116 | bien fermé (ou rien à faire) |
| À-ROUVRIR | 6 | fermé à tort : le défaut ou le travail reste |

Par catégorie actuelle :
- **decide** : DÉCISION-PROPRIÉTAIRE 3, FERMÉ-OK 1, EN-PROD 12, ABSORBÉ 4, REMPLACÉ 12, À-CODER 3
- **constat** : EN-PROD 5, FERMÉ-OK 3, INCONNU 3, DÉCISION-PROPRIÉTAIRE 1, REMPLACÉ 1, À-CODER 1
- **seul** : À-CODER 1, EN-PROD 7, REMPLACÉ 2
- **cond** : EN-PROD 24, À-CODER 2, INCONNU 5, ABSORBÉ 2, FERMÉ-OK 1
- **rendu** : EN-PROD 18, PRÊT-HORS-PILE 2, PART-1700 2
- **note** : À-ROUVRIR 6, FERMÉ-OK 111

**À retenir** : sur les 115 ouverts, 89 sont déjà en prod ou couverts (66 EN-PROD, 6 ABSORBÉ, 15 REMPLACÉ) ou partent avec la pile 1700 (2). Le vrai travail neuf est petit : **7 À-CODER et 6 À-ROUVRIR**, regroupés ci-dessous en 8 paquets, dont 2 de paie. Le reste, c'est surtout des **clés à allumer**, une à une, selon CLES-PROD-ETEINTES-1122.md.

## 2. À-CODER (et À-ROUVRIR qui demandent du code), en paquets indépendants

Les paquets ne touchent pas les mêmes fichiers et peuvent partir en parallèle. Règle de chaque paquet : base = bc4cd2320d (ou fd93c08627 après 16:10Z), banc rouge → vert, clé AUS si le comportement change, revue CTRL.

**Hors paie**

| paquet | n° | fichier / module | ce qu'il faut coder (une ligne) |
|---|---|---|---|
| A · droits (aperçu + banc) | 998 (+826), 1001 (+780) | src/lib/rechteKatalog.js ; supabase/baseline/rollenrechte-produktion.json | ajouter `personal.gesundheit_lesen` au catalogue (aucun droit retiré) + banc ; rafraîchir la baseline (stand 03.11) depuis un export prod LU (données de banc seules) |
| B · textes Bestätigung | 256 (rouvert ; voir 98, 355) | src/modules/bestaetigung/kollisionGehalten.js l.59-62 (+ bancs kollision-gehalten*) | mettre les 4 phrases au « Sie » (texte seul, sans clé) ; ne pas reprendre la branche 787766da52 (exception M3), réécrire sur la prod |
| C · Mitteilungen | 20 (rouvert) | src/modules/mitteilungen/MsgsView.jsx et repository des messages | mesurer d'abord : la cloche reste-t-elle après la suppression d'un message ? si oui, lot neuf sous clé AUS |
| D · couche de lecture | 202 (+145, 251) | src/supabase.js (reprises postgrest-js) | **d'abord M3** lève ou confirme son NON (zd6l, « ne jamais poser ») ; si levé : une reprise au lieu de trois sur 503/520, clé `netz:lese_reprise_einmal_1121` AUS, banc « Lesefehler Lohn » (lecture Lohn touchée : avis M3) |
| E · vitesse | 453 | lots vitesse 2-7 (m6/hf-lenteur-2-7-b-1119, 5 clés perf) | recaler sur la prod ; priorité basse (exception « inerte » en place) |
| F · journal du retrait | 390 (rouvert) | module Mitarbeiter / Verlauf (à préciser par M3) | ouvrir une ligne au FILE pour le « LOT NEUF journal du retrait d'un MA (clé AUS, maId) », ou écrire pourquoi il tombe |

**Paie (à part, OUI M3, cmp-paie, R9)**

| paquet | n° | fichier / module | ce qu'il faut coder (une ligne) |
|---|---|---|---|
| P1 · garde mois clos | 451 | App.jsx (garde « abgerechnet », id de fiche `maByName…‖name` l.16451), lignes Material par article | recaler m6/hf-oublis-ob01-appjsx-2-1119 sur la prod sous clés AUS (`lohn:toggleab_garde_1119`, `ui:material_woche_verbrauch_1119`) — touche la paie |
| P2 · keying conf2 | 471 | storage/Bestätigung (écriture `state:conf2` sous le nom de fiche) | lot neuf avec banc des 3 lecteurs (gedeckt, ketten, rueck/zuruecknehmen) + cmp-paie IDENTIQUE ; **seulement après n°452**, jamais en même temps qu'A22 — touche la paie |

Prêts mais hors de toute pile (pas à coder, à poser) : **452** (paie : staging migration + inverse, cmp-paie AUS, GO CTRL), **526** (banc ckl seul, m8/nuit-ckl-banc-stabil-1122 @7d6b66e99a). Également hors pile : le banc seul R4 (n°309, m8/nuit-r04-r34-lohn-g1-1121) et le banc pause paie ee2e791ec8 (n°995).

## 3. À-ROUVRIR

| n° | pourquoi la fermeture est fausse | proposition |
|---|---|---|
| 20 | « RÉINTÉGRÉ, M8 mesure J2 » : aucune mesure trouvée ; la branche 482128f816 n'est pas en prod | paquet C |
| 108 | `netz:app_config_wache` est toujours éteinte (absente de la carte) ; « 4 passes de staging manquent » : ce n'est pas fermé | reclasser en « clé à allumer » |
| 145 | fermé « → lot n°202 », mais n°202 n'est pas en prod : l'écran Personal reste ~11 s en squelette quand la lecture tombe | paquet D |
| 256 | le tutoiement est encore servi en prod (kollisionGehalten.js l.59-62) ; le lot neuf « J2 » n'a jamais été fait | paquet B |
| 265 | « à relayer » : aucune trace du relais | relayer ou fermer avec la raison |
| 390 | le lot neuf « journal du retrait d'un MA » n'a ni ligne ni branche | paquet F |

À noter aussi : **226** (fermé « n°202 ne jamais poser ») contredit la ligne **202** (« OUI M3 POSE », classée « À poser seul ») : la contradiction est levée par le paquet D.

## Décisions du propriétaire (4)

109 (doublon de fiche à corriger lui-même), 110 et 174 (compte de test à fournir), 305 (2 comptes doubles à corriger par le bureau dans l'app). Restent aussi pour son bilan : 753 (essai de la clé ICS sur un iPhone et un Android), 490 (décision de métier de la clé josan:ort_teilname), 446 et 467 (ses refus ou ordres : réintégrer seulement s'il le dit).

## INCONNU (8) — ce qui manque

260 (résultat de mesure F3), 974 (mesure Sakra sur state:durchfuehrung), 986 (rejeu des 11 bancs navigateur), 177 (comparaison paie d'octobre, chiffres seuls), 993 et 994 (noms exacts des clés, dans RESULTAT-11.tsv), 563 (décision M3 après le reclassement PAIE), 607 (verdict CTRL sur l'outil gate-sweep).

## 1. Tableau complet

| n° | catégorie actuelle | statut | preuve courte | action proposée |
|---|---|---|---|---|
| 109 | decide | DÉCISION-PROPRIÉTAIRE | « DÉCIDÉ 5A : le propriétaire vérifie et corrige lui-même » (doublon de fiche) | au bilan du propriétaire |
| 110 | decide | DÉCISION-PROPRIÉTAIRE | DÉCIDÉ 12B : le propriétaire fournit un compte de test | attendre le compte de test |
| 111 | decide | FERMÉ-OK | décidé 1A (44 px) et 2A (on laisse) : rien à coder | passer en « Fermé » |
| 168 | decide | EN-PROD | clé bestaetigung:plan_tor_1121 = an (carte s2-07, 15:56Z) | passer en « En prod » |
| 174 | decide | DÉCISION-PROPRIÉTAIRE | 12B : compte de test à fournir par le propriétaire | au bilan du propriétaire |
| 231 | decide | EN-PROD | doublon du n°278 ; variante -v8f4 en prod (exception M3 5vlr) ; gehalteneGlocke.js en prod | clé bestaetigung:gehalten_woche_glocke_1121 reste AUS (R9 impossible) |
| 232 | decide | EN-PROD | m8/nuit-bett-glocke-jumeaux-1121 @7e5c235788 ancêtre de bc4cd2320d | clé AUS à allumer à sa carte |
| 299 | decide | EN-PROD | m8/nuit-druck-hell-1121 @d14f8873ff ancêtre ; src/components/sichtbarDruck.js en prod | passer en « En prod » |
| 300 | decide | EN-PROD | m8/nuit-css-d-206-nummer-1121 @918f81f4ea ancêtre | passer en « En prod » |
| 113 | decide | ABSORBÉ | « ABSORBÉ : migration 432560 par 0924781959 » ; 0924781959 ancêtre | passer en « Fermé » |
| 115 | decide | ABSORBÉ | « ABSORBÉ (fuhrpark 1j58, F3 9hqo) » | passer en « Fermé » |
| 181 | decide | EN-PROD | lot 338256d4cb ancêtre (n°322) ; zuruecknehmenRefus.js en prod | clé bestaetigung:zuruecknehmen_refus_bleibt_1121 AUS (R9 impossible, CLES-PROD-ETEINTES C) |
| 291 | decide | EN-PROD | R5, R8, R10, R11, R17, R70 (m8/nuit-r*) ancêtres ; R4 = banc seul hors prod (n°309) | R4 au train des bancs ; puis fermer |
| 161 | decide | EN-PROD | 7d690fc074 ancêtre | passer en « En prod » |
| 446 | decide | REMPLACÉ | VOTRE REFUS 20.11 ; remplacé par hf3c (en prod) ; têtes non ancêtres, à ne jamais poser | fermer ; réintégrer seulement sur ordre du propriétaire |
| 447 | decide | REMPLACÉ | exception M3 wcmu : remplacées par la prod 71d1 | fermer |
| 449 | decide | ABSORBÉ | tri fait (TRI-449-C-B.md) ; oublis → n°450-454 ; reste couvert par l'audit E2 (n°986, n°989) | fermer après relecture des 14 « à confirmer » du groupe A |
| 451 | decide | À-CODER | m6/hf-oublis-ob01-appjsx-2-1119 non ancêtre ; clés toggleab_garde/material_woche_verbrauch absentes du code servi | recaler sur la prod (garde « abgerechnet » mois clos + id de fiche) — PAIE |
| 453 | decide | À-CODER | m6/hf-lenteur-2-7-b-1119 non ancêtre ; exception « inerte », « aucun allumage sans recalage » | recaler les lots vitesse 2-7 sur la prod — basse priorité |
| 459 | decide | EN-PROD | les 65 clés sont lues par le code servi ; suivi dans CLES-PROD-ETEINTES-1122.md | clés restantes à allumer une à une (voir ce relevé) |
| 559 | decide | REMPLACÉ | lot neuf n°985 @821dc7dda5 ancêtre | fermer |
| 650 | decide | REMPLACÉ | lot neuf n°987 (k11) en prod et allumé 11:44Z | fermer |
| 998 | decide | À-CODER | personal.gesundheit_lesen absent de src/lib/rechteKatalog.js en prod et dans la pile 1700 | ajouter l'entrée au catalogue + banc — hors paie |
| 794 | decide | REMPLACÉ | lot neuf n°999 @36ec10cbb1 ancêtre | fermer ; clé verlauf:lohn_verdeckt_kv_1122 AUS (paie) |
| 837 | decide | ABSORBÉ | E2 : VW-06 refait en prod (schulungDatumPflicht.js), clé verwaltung:schulung_datum_pflicht = an | fermer |
| 766 | decide | REMPLACÉ | lot neuf n°1013 @0ecdb1c3a9 ancêtre | fermer |
| 826 | decide | REMPLACÉ | lot neuf n°998 (à coder) | suivre n°998 |
| 1002 | decide | EN-PROD | m3/nuit-plan-doppel-1122 @90fff82a58 ancêtre | clé planung:schreiben_eine_in_flug_1122 AUS à allumer |
| 678 | decide | REMPLACÉ | lot neuf n°1003 @6ffeb16dae ancêtre, clé allumée 15:17Z | fermer |
| 676 | decide | REMPLACÉ | lot neuf n°1004 en prod 15:04Z (pile 1500) | fermer ; clé n°1004 ÉTEINTE (paie/stat) |
| 674 | decide | REMPLACÉ | lot neuf n°1004 en prod 15:04Z (pile 1500) | fermer ; clé n°1004 ÉTEINTE (paie/stat) |
| 681 | decide | REMPLACÉ | lot neuf n°1005 → n°682 @433d550bbf ancêtre | fermer |
| 669 | decide | REMPLACÉ | lot neuf n°1006 @c47066e7f0 ancêtre | fermer |
| 1005 | decide | EN-PROD | via n°682 @433d550bbf ancêtre | clé lies_zeile:zeile_fehlt_1122 AUS à allumer (avant toute marque) |
| 1008 | decide | EN-PROD | (a) via n°606 @562ee00dde ancêtre ; (b) d3-19 ABSORBÉ (M3 mdc0) | clé unterkunft:melden_nur_mit_haus_1122 AUS à allumer |
| 301 | constat | EN-PROD | rejeu 36069b731b ancêtre | clé écran G2 AUS |
| 244 | constat | FERMÉ-OK | information : « dit dans chaque carte d'allumage » | passer en « Fermé » |
| 258 | constat | FERMÉ-OK | FAIT 11:27:18Z (mesure) | passer en « Fermé » |
| 260 | constat | INCONNU | « F3 » seulement : aucun résultat de mesure trouvé | demander le résultat à F3/M8 |
| 305 | constat | DÉCISION-PROPRIÉTAIRE | « à corriger PAR LE BUREAU dans l'app, jamais SQL » | au bilan du propriétaire |
| 585 | constat | EN-PROD | n°81 en prod 15:04Z (pile 1500 bc4cd2320d), +5 vert | clé sakra:conf2_team_projektion_1122 AUS : R9 staging impossible, à trancher |
| 974 | constat | INCONNU | m8/nuit-sakra-conf2-filtre-1122 ancêtre, mais aucune mesure écrite sur state:durchfuehrung | M8 écrit la mesure |
| 975 | constat | FERMÉ-OK | sakra3-recompte-0801Z.txt : 0 case orpheline courante ou future | passer en « Fermé » |
| 976 | constat | EN-PROD | m8/nuit-komm-lesen-horloge-1122 @c77238fd94 ancêtre | fermer |
| 984 | constat | EN-PROD | lots neufs sim5 (LN-Dossier, toasts Rückweg) en prod : ln-dossier-phase-await @438f2b156c, n°1016 | fermer |
| 986 | constat | INCONNU | réserve M3 : 11 bancs navigateur à rejouer avant 12:00Z ; preuve du rejeu non trouvée | M8 donne le résultat du rejeu |
| 990 | constat | EN-PROD | m8/nuit-h3-fg-ecrasement-1122 @8ce0a9c9b3 et m8/nuit-material-deutsch-1122 @b7a797f2dc ancêtres | fermer |
| 780 | constat | REMPLACÉ | devient le lot neuf n°1001 | suivre n°1001 |
| 1001 | constat | À-CODER | supabase/baseline/rollenrechte-produktion.json en prod : « stand 2026-11-03 » | rafraîchir la baseline depuis un export prod lu (bancs seuls) |
| 202 | seul | À-CODER | m8/nuit-lese-reprise-1121 non ancêtre ; exception M3 zd6l « NE JAMAIS POSER » ; clé absente du code servi ; défaut n°145 toujours là | M3 lève ou confirme le NON ; si levé : réécrire sur la prod (src/supabase.js, clé AUS) |
| 64 | seul | EN-PROD | m8/nuit-durch-1-1121 @e195a4b21d (n°64) ancêtre | fermer |
| 91 | seul | EN-PROD | fuhrpark:abzug_glocke_zurueck_1121 lue par le code servi | clé AUS à allumer (liste A, P3) |
| 197 | seul | REMPLACÉ | exception M3 heyl : remplacée par 71d1beb295 (en prod) | fermer |
| 198 | seul | REMPLACÉ | exception M3 heyl : remplacée par 71d1beb295 (en prod) | fermer |
| 19 | seul | EN-PROD | m8/nuit-anwesen-1-1121 @e8ba9b34de (ANWESEN-1) ancêtre | clé zeitbefund:anwesen_folgt_person_1121 AUS (paie, cmp-paie) |
| 213 | seul | EN-PROD | n°279 m8/nuit-sakra-anwesen-mesure-1121 @ba967cd769 ancêtre (migration 20261121070100) | fermer |
| 96 | seul | EN-PROD | n°193 kollision-glocke en prod ; n°278 en prod | fermer |
| 102 | seul | EN-PROD | n°221 en prod ; src/modules/lohn/abrechnungGlocke.js lit lohn:abrechnung_loeschen_glocke_1121 | clé AUS à allumer (paie, liste A P2) |
| 201 | seul | EN-PROD | n°222 CONF2-1(b) m8/nuit-conf2-1b-1121 @bc94fc0be0 ancêtre | fermer |
| 169 | cond | EN-PROD | n°72 et CONF2-1 (16cf0618bd) ancêtres : condition tombée | fermer |
| 236 | cond | EN-PROD | CONF2-1 posé (16cf0618bd ancêtre) : condition tombée | fermer (vérifier liens ⑧ vert au prochain banc) |
| 247 | cond | EN-PROD | CONF2-1 posé : condition tombée | fermer |
| 248 | cond | EN-PROD | G3 fait : statistik:monat_ist_1121 = an, n°114/184/237 en prod | fermer |
| 249 | cond | EN-PROD | tête vw17 1653a228ba ancêtre | fermer |
| 251 | cond | À-CODER | condition de l'allumage du n°202, qui n'est pas en prod | suit n°202 |
| 177 | cond | INCONNU | la comparaison paie d'octobre des 2 fiches n'est pas trouvée au bus | M6 fait la mesure (chiffres seuls) ou ferme |
| 463 | cond | EN-PROD | clé assistent:handbuch_deutsch_titel_1121 = an (carte s2-07) ; m3/hf-handbuch-deutsch-1122 ancêtre | fermer |
| 471 | cond | À-CODER | refus d'allumage voté 2/3 ; « lot neuf après n°452 » ; n°452 pas en prod | PAIE : lot neuf (banc des 3 lecteurs + cmp-paie) après n°452 |
| 487 | cond | EN-PROD | code servi ; clé josan:* ABSENTE de la carte | M3.smart : R9 puis allumage une à une après 17:00Z |
| 488 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 489 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 490 | cond | EN-PROD | code servi ; clé ABSENTE ; « décision de métier à confirmer par le propriétaire » | propriétaire confirme, puis R9 |
| 491 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 492 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 493 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 494 | cond | EN-PROD | code servi ; clé ABSENTE de la carte | idem n°487 |
| 498 | cond | EN-PROD | clé kraftstoff:chat_zuruecknehmen_knopf_1121 = an (s2-06) | fermer après le +5 |
| 515 | cond | EN-PROD | code servi ; refus d'allumage voté 2/3 (CLES-PROD-ETEINTES C) | laisser éteinte ; dire au bilan |
| 991 | cond | EN-PROD | clé mae:client = an | fermer |
| 992 | cond | EN-PROD | clé kraftstoff:rueckzahlung_nur_genehmigt = an | fermer |
| 993 | cond | INCONNU | nom exact de la clé e18_01 introuvable dans la carte | lire RESULTAT-11.tsv, puis juger |
| 994 | cond | INCONNU | noms des 4 clés material:* non écrits | lire RESULTAT-11.tsv, puis juger |
| 563 | cond | INCONNU | reclassé PAIE par CTRL ; aucune décision M3 trouvée | M3 décide : absorbé ou lot neuf |
| 997 | cond | EN-PROD | les 2 clés verwaltung:*_1119 = an | fermer |
| 821 | cond | ABSORBÉ | F6 (woche_archivieren) retiré exprès en prod sur ordre du propriétaire (n°978) | CTRL écrit le verdict, fermer |
| 734 | cond | EN-PROD | réécrit derrière perf:start_nach_laden, clé = an | fermer |
| 1000 | cond | EN-PROD | les 4 clés = an (plan:nicht_gesendet_hinweis, perf:start_nach_laden, ma:heute_karte_lesung, ma:startpunkt_meldung_lesung) | fermer |
| 621 | cond | EN-PROD | exception en prod derrière kraftstoff:rueckzahlung_ausnahme = ein | CTRL écrit le verdict, fermer |
| 623 | cond | EN-PROD | jumeau de n°621 ; clé = ein | CTRL écrit le verdict, fermer |
| 612 | cond | ABSORBÉ | traductions 5 langues : la maison ne parle plus qu'allemand (divergence voulue) | CTRL écrit le verdict, fermer |
| 607 | cond | INCONNU | outil gate-sweep (pas l'app) : verdict CTRL non trouvé | CTRL décide : lot outil ou fermer |
| 1009 | cond | EN-PROD | 3 clés = an ; lohn:teamleiter_lesen ABSENTE | clé paie lohn:teamleiter_lesen : OUI M3 + carte |
| 1011 | cond | FERMÉ-OK | CLOS 2 sur 3 (M3 + F3/M8) | passer en « Fermé » |
| 322 | rendu | EN-PROD | 2e37dda121 n'a aucun commit hors prod (seules des fusions) ; 338256d4cb ancêtre | clé bestaetigung:zuruecknehmen_refus_bleibt_1121 AUS (R9 impossible) |
| 526 | rendu | PRÊT-HORS-PILE | démo aad8977a90 ancêtre ; banc ckl m8/nuit-ckl-banc-stabil-1122 @7d6b66e99a non ancêtre | poser le banc seul au train des bancs |
| 452 | rendu | PRÊT-HORS-PILE | m8/nuit-homonym-v8k-1122 @ec87168167 non ancêtre, pas dans la pile 1700 ; COND 2 et 3 (staging) non faites | PAIE : staging migration + inverse, cmp-paie AUS, GO CTRL, puis une pile |
| 12 | rendu | EN-PROD | 5185425134 ancêtre ; clé projekte:nachtrag_glocken_1121 = an | fermer |
| 995 | rendu | PART-1700 | d87e642730 et 68b26019b2 (n°723) dans la pile 1700 | allumage avec la clé paie n°1012, ensemble |
| 999 | rendu | EN-PROD | 36ec10cbb1 ancêtre | clé verlauf:lohn_verdeckt_kv_1122 AUS (paie, OUI M3) |
| 1013 | rendu | EN-PROD | 0ecdb1c3a9 ancêtre ; clé stammdaten:start_suche = an | fermer |
| 1003 | rendu | EN-PROD | 6ffeb16dae ancêtre ; clé lohn:freigabe_sperre_401_1122 = an, +5 vert | fermer (CLOSE 2/3) |
| 1006 | rendu | EN-PROD | c47066e7f0 ancêtre ; 0 Nachtrag en prod | clé projekte:nachtrag_g24_1122 AUS |
| 753 | rendu | EN-PROD | ca274fe1a1 ancêtre | clé ics:alt_uid_bereinigung_1122 AUS : essai iPhone + Android par le propriétaire |
| 1016 | rendu | EN-PROD | 7b4bf01745 ancêtre (sans clé) | fermer |
| 985 | rendu | EN-PROD | 821dc7dda5 ancêtre ; clé schicht:nach_versand_streng = an | fermer |
| 972 | rendu | EN-PROD | banc 95ffcf4149 ancêtre ; pas de défaut vivant (CTRL 325p) | fermer |
| 722 | rendu | EN-PROD | outil de banc 9848c3530a ancêtre | fermer |
| 862 | rendu | EN-PROD | m3/nuit-plan-doppel-1122 @90fff82a58 ancêtre | clé planung:schreiben_eine_in_flug_1122 AUS |
| 863 | rendu | EN-PROD | même tête que n°862 (@90fff82a58) | clé planung:schreiben_eine_in_flug_1122 AUS |
| 743 | rendu | EN-PROD | 885abd10f7 ancêtre | clé rechte:matrix_sicher_1122 AUS |
| 609 | rendu | EN-PROD | 55516a083e ancêtre | clé ln:anmahnen_bestaetigen_1122 AUS |
| 606 | rendu | EN-PROD | 562ee00dde ancêtre | clé unterkunft:melden_nur_mit_haus_1122 AUS |
| 682 | rendu | EN-PROD | 433d550bbf ancêtre | clé lies_zeile:zeile_fehlt_1122 AUS |
| 1019 | rendu | EN-PROD | 1019 (a) d9e14eee70 ancêtre ; 1019b cb8174d641 dans la pile 1700 | 1019b part à 16:10Z ; clés antraege:* AUS (R9 dépôt MA réel) |
| 1020 | rendu | PART-1700 | 7a351f8284/e966c1f080 + fd93c08627 dans la pile 1700 | clé ueberwachung:kosten_abteilung_1122 AUS à allumer après la pose |
| 20 | note | À-ROUVRIR | « RÉINTÉGRÉ : M8 mesure J2 » ; mesure non trouvée ; m8/nuit-mitteilung-loeschen-glocke-1121 non ancêtre | mesurer sur l'écran de messages actuel ; lot neuf si défaut |
| 100 | note | FERMÉ-OK | couvert par n°32 (en prod) | — |
| 145 | note | À-ROUVRIR | fermé « → lot n°202 », mais n°202 n'est pas en prod (exception « ne jamais poser ») : le défaut (Personal ~11 s en squelette) reste | rattacher à n°202 |
| 108 | note | À-ROUVRIR | netz:app_config_wache ABSENTE de la carte (éteinte) ; « 4 passes de staging manquent » | reclasser en « clé à allumer » avec ses conditions |
| 141 | note | FERMÉ-OK | = n°16 ; clé planung:ersetzt_hinweis_1121 = an | — |
| 162 | note | FERMÉ-OK | FERMÉ sans lot (F3 n6o5 : contrastes mesurés … | — |
| 165 | note | FERMÉ-OK | CLOS : CTRL a retiré le remède (sa condition « OU »), N1 clos sans … | — |
| 166 | note | FERMÉ-OK | CLOS : CTRL a levé sa réserve (garde-fou), NOTE … | — |
| 175 | note | FERMÉ-OK | dit au propriétaire (cette … | — |
| 176 | note | FERMÉ-OK | CLOS : M3 revenu 04:44Z … | — |
| 195 | note | FERMÉ-OK | actif … | — |
| 215 | note | FERMÉ-OK | les trois rendus (ocn5, xbvm, duqc) ; rejeu F3 dans HN6 … | — |
| 219 | note | FERMÉ-OK | actif … | — |
| 158 | note | FERMÉ-OK | FAIT : n°194, 209, … | — |
| 185 | note | FERMÉ-OK | MESURÉ : lisible en entier, pas de lot … | — |
| 263 | note | FERMÉ-OK | dans HN3/HN5 : m8/nuit-css-m-glocke-knopf-1121 @9228c91d55, m8/nuit-css-m-chatname-1121, … | — |
| 265 | note | À-ROUVRIR | « à relayer » : aucune trace du relais | relayer ou fermer avec la raison |
| 268 | note | FERMÉ-OK | inscrit DECISIONS ; ACK ; lien de la page au … | — |
| 259 | note | FERMÉ-OK | FAIT (F3 0hhf) : e18 et e18_01 scharf=true en prod et … | — |
| 280 | note | FERMÉ-OK | intégré au n°239 / … | — |
| 281 | note | FERMÉ-OK | traité 08:1xZ : n°274-276, n°183, n°204 … | — |
| 283 | note | FERMÉ-OK | suivi par n°299, en prod | — |
| 285 | note | FERMÉ-OK | FILE corrigé 08:15Z (n°274-284) ; M3 utqj : M8 ne bâtit pas de 2e HN5, seulement les têtes de pose sur … | — |
| 286 | note | FERMÉ-OK | RÉINTÉGRÉ : couvert par le remède (b) 0d7d3389d3, EN PROD dans HN5 (doublon, EXCEPTION M3 33as) ; état … | — |
| 290 | note | FERMÉ-OK | TRANCHÉ M3 (fg0y) + CTRL (wvkt) 09:03Z : PAS de 2e déployeur cette nuit (F3 = staging, DECISIONS l.1555) ; M6 … | — |
| 292 | note | FERMÉ-OK | transmis 09:0xZ à M3, F3, CTRL, ASM, Projektierung, suites … | — |
| 296 | note | FERMÉ-OK | lu ; M6 y répond par … | — |
| 297 | note | FERMÉ-OK | 8z98 (M3 06:50Z) ANNULÉ par M3 d3ib 07:13Z pour 61, 64, 68, 70, 78/79, 85, 82, 86, 17 : la décision n°390 … | — |
| 298 | note | FERMÉ-OK | lu … | — |
| 302 | note | FERMÉ-OK | voir … | — |
| 252 | note | FERMÉ-OK | TRANCHÉ M3 (2uck) : les 5 exceptées ; … | — |
| 253 | note | FERMÉ-OK | SIGNÉ M3 (DECISIONS-36 C) + M6 : exceptions signées, clés AUS par règle ; FERMÉ, à revoir ce soir avec le … | — |
| 254 | note | FERMÉ-OK | FERMÉ : pas de réécriture (règle : pas de force-push) ; les commits suivants sont signés … | — |
| 257 | note | FERMÉ-OK | FERMÉ (règle 3→A : écriture staging sur comptes de test) ; F3 n'a pas de compte de test → M6 fait les R9 qui … | — |
| 173 | note | FERMÉ-OK | NON M3 (C) : les 7 cloches « Lohn vorläufig » restent hors balai jusqu'à la clôture de novembre ; … | — |
| 182 | note | FERMÉ-OK | NON M3 (C) : .wchip nue partagée on n'y touche pas ; correction par classe propre à l'écran seulement ; … | — |
| 230 | note | FERMÉ-OK | REMPLACÉE par la tête unique HN6+7 n67 … | — |
| 273 | note | FERMÉ-OK | REMPLACÉE par la tête unique HN6+7 n67 … | — |
| 170 | note | FERMÉ-OK | LEVÉE (CTRL uxm1) : clé en prod G2a, preuves 25/25 + C4/C9 ; … | — |
| 245 | note | FERMÉ-OK | RÈGLE PERMANENTE (levée pour HN5) : sautés nommés à chaque … | — |
| 246 | note | FERMÉ-OK | RÈGLE PERMANENTE : preuve par clé, 1 UPDATE = 1 carte, retour par value − clés ; CTRL relit les [condition] … | — |
| 250 | note | FERMÉ-OK | ÉCART CTRL (G1c avant relecture) ; vérifié après coup dans statistik/alarmGlocken.js (ALARM_RAEUM_TYPEN) ; … | — |
| 171 | note | FERMÉ-OK | LEVÉE CTRL nhvk 10:06Z : en-tête de repli = ancien compte, limite connue (à noter dans la fiche), pas une … | — |
| 172 | note | FERMÉ-OK | LEVÉE CTRL nhvk … | — |
| 311 | note | FERMÉ-OK | voir … | — |
| 187 | note | FERMÉ-OK | MESURE M6 10:2xZ (prod lecture, chiffres seuls) : écart moyen réponse conf2 − début de semaine = +53,4 j … | — |
| 313 | note | FERMÉ-OK | voir … | — |
| 317 | note | FERMÉ-OK | en … | — |
| 321 | note | FERMÉ-OK | ne pas poser ; exception … | — |
| 255 | note | FERMÉ-OK | RÉSOLU (s2ki) : c'est 20, le 21 était une erreur de compte CTRL ; aucune clé ne … | — |
| 264 | note | FERMÉ-OK | controle-prod après clé 1 FAIT (6h38) ; C10 ne visait PAS la clé 1 (s2ki : fiche nachtrag_glocken n°12, dans … | — |
| 329 | note | FERMÉ-OK | voir … | — |
| 344 | note | FERMÉ-OK | voir … | — |
| 345 | note | FERMÉ-OK | voir … | — |
| 346 | note | FERMÉ-OK | voir … | — |
| 349 | note | FERMÉ-OK | voir … | — |
| 350 | note | FERMÉ-OK | voir … | — |
| 354 | note | FERMÉ-OK | voir … | — |
| 355 | note | FERMÉ-OK | réponse F3 par n° … | — |
| 356 | note | FERMÉ-OK | voir … | — |
| 357 | note | FERMÉ-OK | voir … | — |
| 360 | note | FERMÉ-OK | voir … | — |
| 361 | note | FERMÉ-OK | voir … | — |
| 363 | note | FERMÉ-OK | voir … | — |
| 364 | note | FERMÉ-OK | voir … | — |
| 369 | note | FERMÉ-OK | voir … | — |
| 378 | note | FERMÉ-OK | voir … | — |
| 380 | note | FERMÉ-OK | voir … | — |
| 382 | note | FERMÉ-OK | voir … | — |
| 385 | note | FERMÉ-OK | voir … | — |
| 388 | note | FERMÉ-OK | voir … | — |
| 389 | note | FERMÉ-OK | voir … | — |
| 390 | note | À-ROUVRIR | n°17 et n°70 sont en prod (m8/nuit-r17-*, m8/nuit-r70-*), mais le « LOT NEUF journal du retrait d'un MA (clé AUS, maId) » n'a ni ligne ni branche trouvée | ouvrir une ligne pour ce lot neuf ou écrire pourquoi il tombe |
| 395 | note | FERMÉ-OK | voir … | — |
| 397 | note | FERMÉ-OK | voir … | — |
| 398 | note | FERMÉ-OK | voir … | — |
| 404 | note | FERMÉ-OK | voir … | — |
| 407 | note | FERMÉ-OK | voir … | — |
| 413 | note | FERMÉ-OK | remplacée par m6/pile-v8f4-1121, ne jamais … | — |
| 414 | note | FERMÉ-OK | remplacée par m6/pile-v8f4-1121, ne jamais … | — |
| 415 | note | FERMÉ-OK | remplacée par m6/pile-v8f4-1121, ne jamais … | — |
| 417 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 418 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 419 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 420 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 424 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 426 | note | FERMÉ-OK | ne jamais poser — exception écrite, decide_par M3 … | — |
| 256 | note | À-ROUVRIR | le tutoiement est encore servi : src/modules/bestaetigung/kollisionGehalten.js l.59-62 ; lot neuf « J2 » jamais fait | coder le lot neuf (4 phrases en « Sie », texte seul) |
| 442 | note | FERMÉ-OK | voir … | — |
| 455 | note | FERMÉ-OK | voir … | — |
| 456 | note | FERMÉ-OK | voir n°450 ; dans l'audit 432 (M3 yml2) parce que pas encore en prod : DÉCISION = POSÉ avec v8j, pas un … | — |
| 467 | note | FERMÉ-OK | VOTRE ORDRE du 15.11 (verlauf:ganz = aus) : clé gardée éteinte (INERTE). Dites-le si vous voulez la … | — |
| 226 | note | FERMÉ-OK | question tombée (n°202 « ne jamais poser ») ; voir n°202 | — |
| 582 | note | FERMÉ-OK | voir n°452 ; dans l'audit 432 (M3 yml2) parce que pas encore en prod : DÉCISION = POSÉ avec v8k (n°452), pas … | — |
| 583 | note | FERMÉ-OK | APPLIQUÉ dans le PLAN DE TRAVAIL en tête de page : v8j (GO CTRL 3idu), sakra ×3, clé 1, n°452 ; 18 clés M8 … | — |
| 584 | note | FERMÉ-OK | (lot bus statut-m6) M6 BLOQUÉ par CTRL 07:11Z : AUCUN geste (pose v8j de 07:21Z suspendue, rappel annulé) … | — |
| 586 | note | FERMÉ-OK | ADOPTÉ par M6 (CTRL informé) ; un geste prod à la … | — |
| 970 | note | FERMÉ-OK | voir … | — |
| 971 | note | FERMÉ-OK | audit E2 terminé 10:23Z (voir n°989) | — |
| 973 | note | FERMÉ-OK | (lot bus strategie) VALIDÉE par CTRL (07:49Z), M3 (paie, 07:49Z, d5xg) et F3/M8 (07:52Z, pv4j) = 3 sur 3, sur … | — |
| 977 | note | FERMÉ-OK | APPLIQUÉ : les validations reviennent à CTRL, M3 et F3/M8 ; 2 sur 3 sans objection paie de M3 = débloqué. … | — |
| 978 | note | FERMÉ-OK | EXCEPTION M3 : « fonction retirée exprès en prod, rien à reprendre » — CLOS, aucun … | — |
| 167 | note | FERMÉ-OK | MESURE M6 11:20Z (lecture seule, sans nom) : 6 écarts — 2 le 28.10, 3 le 29.10, 1 le 31.10 ; 5 sur le titre … | — |
| 983 | note | FERMÉ-OK | (lot bus n983) CLOS M3 (pmlv 08:26Z) : P36 N1 m5/t41-fakten-uk-1114 DÉJÀ RECALÉ par n°450 (b5-glocke-ma sur … | — |
| 979 | note | FERMÉ-OK | (lot bus n979) FAIT 08:36Z : les 67 lots passent EN PROD (git) dans FILE (liste M8 976s ; vérifiée M6 : 54 … | — |
| 988 | note | FERMÉ-OK | (lot bus corrige-tout) APPLIQUÉ (+ ordre du propriétaire à M3.smart, relais qvrl 09:34Z : « Fais-moi un … | — |
| 989 | note | FERMÉ-OK | E2 TERMINÉE 10:23Z (M8 + M3 a8xw) : toutes les parts mesurées (M8 00/01/02/10/11/12/20/30/3a, M3 2/3b) ; 0 … | — |
| 996 | note | FERMÉ-OK | (lot bus n996) COMPTAGE M6 FAIT 08:49Z (prod, lecture seule) : la clé planung:vertrag_kontingent_sperre_1119 … | — |
| 687 | note | FERMÉ-OK | E2 M8 part 1 09:15Z : DIVERGENCE VOULUE acceptée M3 (aucune suppression de données sans décision, 3b0432bf1e) … | — |
| 675 | note | FERMÉ-OK | E2 M8 part 1 09:15Z : DIVERGENCE VOULUE acceptée M3 (garde 20261108250600 : l'auteur de la pièce est le … | — |
| 671 | note | FERMÉ-OK | E2 M8 part 1 09:15Z : DIVERGENCE VOULUE acceptée M3 (garde 20261108250600) — avant : DÉCISION M6 22.11 … | — |
| 673 | note | FERMÉ-OK | E2 M8 part 1 09:15Z : DIVERGENCE VOULUE acceptée M3 (Pünktlichkeit écartée, décision n°20 de l'Inhaber) — … | — |
| 662 | note | FERMÉ-OK | E2 M8 part 1 09:15Z : DIVERGENCE VOULUE acceptée M3 (retrait des cloches libre, … | — |
| 1007 | note | FERMÉ-OK | APPLIQUÉ : FILE.md + bus toujours AVANT chaque geste (règle CTRL/M3 tenue par FILE) ; page republiée à chaque … | — |
| 622 | note | FERMÉ-OK | E2 M3 part 3b 09:30Z : DIVERGENCE VOULUE acceptée M3 (0qk5) — PAIE ? — lot de droits Teamleiter×Lohn : la … | — |
| 590 | note | FERMÉ-OK | E2 M3 part 3b 09:30Z : DIVERGENCE VOULUE acceptée M3 (0qk5) — Lage MA présente en prod ; les 2 rouges … | — |
| 605 | note | FERMÉ-OK | E2 M3 part 3b 09:30Z : DIVERGENCE VOULUE acceptée M3 (0qk5) — PAIE ? (Lohnmonat clos) — le mois lu dans la … | — |
