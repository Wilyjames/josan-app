# ENTRÉE 38 — lots qui partent au train 38 (M1.synchro, 13.11 09:20Z)
CHEF DU TRAIN 38 = M1.ba-24 (M1 09:26Z). Orphelins donnés à ba-24 (M1 10:40Z) : t06, T02, a2-partiels 06, a2-modules, ba-03 + lot 1, T18, T4-02. Tous les RENDU du 38 vont à M1.ba-24, copie M1 ; M2.chef-38 n'existe pas.
Règle : rien n'est oublié au 38. Une ligne par lot : porteur | tête | état | raison / note. « ? » = tête non vue sur le bus.

| lot | porteur | tête | état | note |
|---|---|---|---|---|
| t06 | M1.ba-13 | m1/ba-02-train37-1113 @7f38fdf8fc / @26d9e14cb8 | → 38 | Gate Sweep |
| T02 | M1.ba-13 | m1/t02-1112 @03f8b15442 | → 38 | Gate Sweep |
| ba-03 + É1 + lot 1 | M2.s-lohn04 (archivée) | lot 1 @73b8e70f30 ; paie @60fd119355 ; C6 @a5c64b3738 | → 38 | passation : travail/M2.s-lohn04/PASSATION.md |
| C6 + preuve paie | M2.s-noms37 | @a5c64b3738 | → 38 | SELECT joués par M1 (c6/requetes.sql), sorties c6/c6-sorties.txt ; lauf4/liens paie = vrai rouge (2 portes d'écriture hors registre Gate Sweep), au 38 |
| a2-droits mineures 02/04/05/06 | M2.a2-droits | m2/a2-droits-1113 @fca815c8fa | → 38 | RENDU après la prod du 37 (4 bis 6221 bancs md5 518589d9, ≈2 h) ; bancs propres verts, rouges sur ee18 |
| A2-droits-03 | M2.s-droits37 / a2-droits | m2/s-droits03-37-1113 @18fa264373 | → 38 | partie 2 label par migration : OUI M1, numéro A.mig, sous AUS |
| 432360 | M2.a2-droits | m2/a2-droits-verlauf-1113 @7c8cb15515 | → 38, RENDU vert (…x9sr, 09:11Z) | retirée de FILE-37 ; 4 bis 1815 md5 7e3e428a ; 0 rouge neuf ; nav 36/37 (p086 = ee18) ; reçu par chef-38 / ba-24 |
| A3-lib-07/09 | M1.a3-lib | 09 ca0e6ef270 ; 07 c5c51f2af6 + 7ac132f568 ; tête m1/a3-lib-fix-1113 @d20c94e593 (propres sur ee18 : m1/a3-lib-wagon37-1113 713c2c236c et ec6b5d8eca) | → 38 | RENDU après la prod du 37 (lecteurs ~5420 non finis), à M1.ba-24 |
| A3-lib-13 machbarkeit | M1.a3-lib | @3165a92432 | → 38 | |
| A3-01 | M1.a3-sql (veille, NON archivée) | @8884569c49 | → 38 | attend ses 69 bancs nav |
| A2' (s-lib37) | M2.s-lib37 | @a83815d7d6 | → 38, RENDU …alhb reçu | 4636/4636 md5 eb0501a4, 0 rouge neuf |
| perf b1 ⑥ (431160) → A.mig : NON tel quel (12:34Z) PUIS OUI 432580 (f8aec8da, classes OK, 12:40Z) | M1.ba-22 | origine m2/b1-eigen-viele-1112 @3200589e9e (M2.t-serveur) | → 38, PAS COMMENCÉ | après RENDU T07 (~12:30Z), non daté ; ba-22 demande si M1 veut l'avancer |
| T07 Bußgeld | M1.ba-22 | @c1418bcfd5 | → 38 | migration 432370 |
| a2-plan 09 (nuit ArbZG) | M2.a2-plan (fenêtre rouverte) | ? | → 38 | décision du propriétaire : option A sous AUS planung:arbzg_nacht |
| a2-plan 14 | M2.a2-plan (non archivée, code la faute 14) | ? | → 38 | décision a2-plan ; FAUTE 09 : question au propriétaire |
| a2-partiels 06 | M2.a2-partiels | ? | → 38 | casse liens ⑧ ; règle PR-ma-f-06 n°116 |
| A2-partiels mineures | M2.a2-partiels | @12a982274a | → 38, RENDU …fjk1 reçu | 0 rouge neuf ; 124 nav en attente |
| G20 correctif t12 @9329e34740 | M1.ba-20 | @9329e34740 | → 38 | NON sur la tête du 37 (déjà corrigé par 5d19e0c919) |
| a2-durch-fix (wagon sorti du 37) | M2.a2-durch | min4 | → 38 | revert du seul commit 794193d760 ou du wagon entier ; 03 sous AUS, banc EIN + it AUS inchangé |
| a2-durch (13, w65b Gesehen, 14, 20, 35) | M2.a2-durch | min3 @6a976de877 | → 38 | OUI M1 08:21Z au 38 ; AUS ketten.ja_an_ersatz, anforderungen.antwort_vor_ort, ketten.vorbereitet_nicht_laeuft, abschluss.laufender_monat_zu ; 35 : texte + OUI d'épingle anfragen-premium.test.jsx:83 |
| a2-modules mineures | sans porteur (a2-modules archivée) | @ebd47be25b sur sa branche | → 38 | chef-38 les prend ; RENDU 4 bis 2421, 0 rouge neuf |
| a2-ma ajout | M1.a2-ma | @11ea25aa2a | → 38 | |
| A2-ma-19 + 3 fautes | M1.a2-ma | @084692c291 | → 38 | interrupteur zeiten:ist_offen_bis_antwort |
| T18 sauvegardes (401800/401810/401820) | orphelin → M1.ba-24 | m1/t18-sicherung-1113 @cb8000f4a5 | → 38 | heure de Berlin à corriger ; 4 bis 1923 ; Worker T18 installé par le propriétaire avec la fiche FR APRÈS le 38 |
| T36 W1 + T6-03 | M3.app37 | @0f3af77350 | → 38 | 6 rouges neufs sur l'union |
| T33 (perf/ma-weg-direkt ①) | M3.tuto37 | @e8248a5b8e | → 38 (revert fait dans a/train37 @c499ae7dcf) | barrel ajouté dans la coque d'App.jsx |
| A2-ma-07 | M1.a2-ma | @51da46b404 | → 38 (revert fait dans a/train37 @c499ae7dcf) | attend un OUI d'épingle (gesten-klick mtFoto) |
| T36 W2 MonatView | M3.app37 | tête LOCALE 26cc4ec7c2 (m3/t36-w2-37-1113), NON poussée | → 38 | à refaire sur la tête prod du 37 (conflits t28, noms-c4) ; RENDU ≈ 2 h après le sha de prod du 37 + jeton App.jsx W2 |
| T36 W3 MsgsView + T5-03 | M3.app37 | préparé seulement | → 38 | sous AUS ; après W2 |
| T36 W1-38 | M3.app37 | @b02f01967f | → 38 | au sha de prod du 37 |
| rouges paie (5) | M3.app37 | m3/paie-rouges-38-1113 @2f6b7096de | express lnp3, 4 bis en cours | n158 attend un OUI de M1 (…hdjy) |
| T28 / T31 / T32 | M3.css37b | T28 @c8d52e866e ; T31 @6853ede4cd ; T32 @a975f07025 | → 38 | T28 2 rouges neufs ; T31 jeton App.jsx |
| T45 e7ad8b75dc | M3.metier37 | e7ad8b75dc (le wagon reste @c87c1ca2e8) | → 38 | NE PAS LIVRER dans le 37 |
| T50 regex IDIOM.anhaengen | M2.chef-37 | RENDU L5 @ff5ea54c81 | → 38 | 18 portes RÜCKWEG reclassées ; première tâche après le GO du 37 |
| L07 Josan G3 | M3.josan37 | @d631e38201 (contient L06) | → 38, RENDU …r5nh | 2776 blancs, 0 rouge neuf ; 304 nav en attente |
| verw-c | M2.s-wagons37b | @95fff9325c | → 38 | 4 bis en cours, RENDU ≈ 13:00Z |
| smart-ki (s-ki37) | M1.a3-lib (porteur depuis M1 09:06Z) | m2/s-ki37 @3af1091e43 | → 38 | passation s-ki37 ; RENDU 2 ≈ 10:30Z non tenu |
| s-wagons37b : decor-colonnes, T40 ét.1-2, km-kopfzahl v2 | M2.s-wagons37b | @ca94bc5303 | → 38, RENDU …l934 reçu | node 0 rouge neuf ; 182 transitifs à nav37 |
| fileindex Dispo 432350 | M1.ba-24 | m1/ba-24-fileindex-dispo-37-1113 @032f92d0c0 (contient A2' @a83815d7d6) | → 38, RENDU vert (…hu9l, 08:46Z) | 4 bis 4638 md5 73093d81 ; 0 rouge neuf ; nav 71/73 = ee18 sur @016fb38407, repasse demandée (…4csr) ; OUI technique A.mig ; reçu par chef-38 / ba-24 |
| piste ma-l-04 −2 | — | — | RETIRÉE | n'existait qu'en idée (ba-24 10:38Z) ; le 37 tient 140 assets grâce à t34-a 469779fc57 |

## PAS au 38
- lnp3 (M3-L13 LN papier phase 3) = EXPRESS n° 2 (RENDU visé 09:30Z, par-dessus 5899d6dff3) ; Rechnungsausgang v5 (M3) = EXPRESS n° 3. OUI M1.

## Mise à jour M1.ba-24 (pour chef-38), 09:45Z
- Merges à blanc de 26 têtes sur a/train37-1113 @b003a4f881 : travail/chef-38/ORDRE-38.md (conflits listés, non résolus ; numéros < 432400 à trancher par A.mig).
- Inbox M2.chef-38 : 2 RENDUs NON accusés (…x9sr a2-droits, …hu9l fileindex) — M1.ba-24 ne peut pas accuser sous l'adresse M2.chef-38.

## Mise à jour 09:30Z
| lot | porteur | tête | état | note |
|---|---|---|---|---|
| A2-sql mineures 06-29 | M2.a2-sql | m2/a2-sql-mineurs-1113 @1ca9669763 | → 38, RENDU …x2f1 reçu | 10 migrations 432420-432520, OUI A.mig ; 63 nav en attente |
| T51 assets | M1.ba-23 | @1b1f2a83c7 | RENDU …0bmm reçu ; DOUBLON | le 37 a déjà 469779fc57 (t34-a) sur les mêmes fichiers : décision M1 |
| a2-outils fix + premier-tour-b | M1.a2-outils | @4a5d554c54, @9e10e2f557 | DÉJÀ au 37 | rien au 38 |
| T50 mesure | M3.tuto37 | @ff5ea54c81 | → 38 | merge propre |
| L10 glocke | M3 | @355cf9e1ba | → 38 si pas au 37 | merge propre |
| W1 (app37) | M3.app37 | @4e96bd5640 | à venir | parse App.jsx sur l'union |
Tous les RENDUs ci-dessus et …x9sr, …hu9l : « reçu par chef-38 / ba-24 ».

## Mise à jour 09:40Z
| lot | porteur | tête | état | note |
|---|---|---|---|---|
| T18 sauvegardes | M1.ba-24 (orphelin) | m1/ba-24-t18-38-1113 @cfe7a65093 | → 38, RENDU …5tgm reçu | 0 rouge neuf ; 68 nav ; numéros < 432400 |
| A2-droits-03 partie 2 | M2.s-droits03b | m2/s-droits03b-38-1113 @65cbbb9188 (OUI s-lib37) | → 38, OUI final A.mig 432540 | touche src/lib/rechteKatalog.js : jeton à vérifier ; RENDU attendu |
| T33 | M3.tuto37 | revert au 37 (f76f1b17ca) | → 38 | branche neuve nécessaire (revert du revert + chapitres sans barrel) |
| A2-ma-07 | M1.a2-ma | revert au 37 (4915668ef9) | → 38 | branche neuve + OUI d'épingle gesten-klick mtFoto |

## Décisions du propriétaire 13.11 (M1 10:45Z)
- logo JC Aurore : web fait ; exe 1.0.1 / APK versionCode 3 à recompiler au bureau (propriétaire, fiche desktop/LOGO-1112-AUF-DEM-PC.md). Maquette « JC » or et nuit annulée.
- Worker T18 : installé par le propriétaire avec la fiche FR, après le 38.
