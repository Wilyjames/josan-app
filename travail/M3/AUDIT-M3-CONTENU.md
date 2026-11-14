# Audit des lots 38/39 : contenu en PROD ou au 39 ? (git seul, 14.11)
Références : PROD = 86cba9abef (coord/train-ecrans-5). T39 = a/train39b-1113 @e62014b12c (épinglé). « live » = a/train39b-1113 @536a7f2678 (la tête a avancé pendant l'audit : gf38 L1-L5 et ANCIENS A3 y sont montés).
Méthode : tête actuelle de chaque branche (ls-remote). La base est le merge-base le plus proche parmi PROD, a/train36/37/38/39/39b et v2-socle. On garde les fichiers src/, supabase/, scripts/ changés par le lot ; sont exclus docs, *.md, json, ANKER, manifest, RAPPORT, PATCHS et les registres c-eventlog/w4-reihenfolge/rechte-saat. Un fichier compte comme présent si son blob est identique, si 80 % ou plus de ses lignes ajoutées sont dans la cible, ou si la migration existe sous un autre numéro. Les suppressions sont ignorées.
Validation : gf38 (dd8a57159c, 5839139f7c) sort ABSENT des deux au T39 épinglé (GfAufgabenblick.jsx, GfKontrolle.jsx, gfKontrolle.js absents). Il est présent au live.
« app » = fichiers manquants qui ne sont pas des tests ou des scripts.

## A. Lots des fichiers de plan (m1/m2/m4 ; les m3 sont en B)
### ABSENT des deux (PROD et T39)
| lot | branche@tip | manque (app) | raison notée |
|---|---|---|---|
| T03 v2 | m1/ba-18-t03-v2-1113@f70bdbf473 | 21 (11) backup.js, kvEigen.js | 38 rang 1 ; attendait le jeton backup.js (après gf38) + 515 nav |
| A2-plan-14 | m2/a2-plan-14-1113@117606bb42 | 5 (4) duplikatNeuZuordnen.js, App.jsx | 38 wagon 28, jeton App.jsx à vérifier |
| A2-plan-09 nuit | m2/a2-plan-09-nacht-1113@a51c55cd1f | 10 (8) arbzg.js, arbzgSchreiben.js | 38 wagon 31 (RENDU) ; morceau App.jsx de FAUTE-14 à poser à la main |
| A2-droits mineures | m2/a2-droits-1113@fca815c8fa | 13 (8) kvLeseRecht.js, lohnsaetze.js | 38 n°17 [~], « 4 bis 6221 (≈2 h) » |
| A2-droits verlauf (austritt) | m2/a2-droits-verlauf-1113@7c8cb15515 | 2 (1) mig 432360 (→432780 absente) | 38 (D20, austritt → 432780) |
| gemeldet390 | m2/s-wagons37b-gemeldet390-38-1113@faf9dfb1ab | 3 (2) styles.js, dispo.js | 38 wagon 36, jeton S1 |
| D3 koord T1 | m2/s-koord-d3-39-1113@d1daac97e4 | 8 (2) rechteKatalog.js, mig 432920 | 39 V3, 4 bis fait, v2 poussée |
| D5 ma-erreichbarkeit | m1/ba-22-d5-39-1113@ae60ad8765 | 64 (26) App.jsx, backup.js | 39 V4, 4 bis + nav 334 en cours |
| D13 Lohn A–G | m2/lohn-entscheide-1111@f430fb0cae | 11 (8) lnAbgleich.js, backendFlag.js | 39 V2, « pas rendu » |
| D14 l-audit-lohn | m4/r-paie-d14-39-1113@969ce908ef | 119 (60) geld.js, dates.js | 39 V2 (RENDU 00:17Z), monte en squash après D1 et D13 |
| D15 paie ba-03 | m2/s-lohn04-paie-1113@60fd119355 ; m1/ba-03-paie-1111@b1283eea7a | 67/65 (38) woche.js, ausDurchfuehrung.js | 38 seulement si jetons echtzeitKarte/woche, sinon 39 |
| D21 a2-partiels-mineures | m2/a2-partiels-mineures-1113@12a982274a | 50 (28) MonatsAbschluss.jsx | 39 V1 (pas rendu au 38) |
| D22 T05 | m1/ba-21-T05-37-1113@2fc7d0d5d7 | 6 (3) Stunden.jsx, ZeitMeldung.jsx | 39 V1, jeton App.jsx |
| l-audit-mix | m2/l-audit-mix-39-1113@5a4ef097dc | 11 (5) adresseUmbenennen.js | 39 (D26), « 8 fichiers tout de suite, 4 après la paie » |
| rouges-p4 | m2/rouges-p4-39-1114@06885447c9 | 2 (1) sammler.js | 39, 2 vrais rouges des lecteurs |
| T51 | m1/ba-23-T51-37-1113@1b1f2a83c7 | 5 Tracker*.jsx | DOUBLON non monté (déjà fait par 469779fc57) |
### PARTIEL (PROD) / pas au 39
| m2/a2-durch-min3-1113@6a976de877 | 5/56 manquent (befehle.metier.js, ketteKompass.js) | aussi absent du T39 |
| m1/ba-13-t06-37-1113@94e6a0b13a | MaUrlaubAenderung.jsx + 3 tests | aussi absent du T39 |
| m1/a3-lib-ki, m2/s-ki37 (smart-ki) | 11-12 manquent en PROD, 2-3 manquent au T39 (rechteKatalog.js, auftragRepository.js) | classe G, 39 |
| m2/s-lohn04-1113@73b8e70f30 | 28 manquent en PROD, 5 au T39 (rechte.js…) | D15 fzteam, en grande partie au 39 |
| m2/verwaltung-ad4-prorata-1111@825dde3edb | 34 manquent en PROD, 9 au T39 | AD-4 en tri, 39 |
| m1/a3-lib-fix-1113@f32dc0cf2f | 27 manquent en PROD, 2 au T39 (App.jsx, management.js) | 39 |
| m1/ba-04-t01-ohne-netz-1112@db2c8225ea | 5 manquent en PROD, 1 au T39 (ArbeitsunfallMelden.jsx) | T01 → 39 (conflit de fond R1) |
### Au 39 seulement (absent de PROD)
T10 Kaution (m1/ba-22-T10-37@6d79a7e2e7, m1/t10-1112) ; verw-c (m2/verw-c-38@5963b21cbd, 27 fichiers) ; s-wagons37b (@ca94bc5303) ; D9 (m1/ba-18-d7-d9@fce614a889) ; D10 (m1/d10-stunden-v5, 1 test) ; lot j (m2/lot-j-39@cbc4410971) ; D11 (m2/d11-39@95dd62a6b1) ; a2-durch-ki (@2cbfd289d0).
### EN PROD : 35 lots (dont T18/t18w, T02, T06-38, T07, T11, fuehrerschein v4, a2-gestes, s-droits03b, torWache, a2-durch-min4, g6v3/g6-klasse, jv-v10, notiz, jvnamen (variante break-word), a2-sql). Docs seuls : 2. Supprimée : m2/s-droits37.

## B. Toutes les branches m3/* (149) : 75 EN PROD, 10 docs/bancs seuls (non comptés)
### ABSENT des deux
| fenêtre | branche@tip | manque (app) | ce que fait le lot / raison |
|---|---|---|---|
| gf38 | gf-profil-38-1113@dd8a57159c, gf-profil-38-l5-1113@5839139f7c (19/20) | GfKontrolle.jsx, GfAufgabenblick.jsx, roles.js, backup.js | profil GF L1-L5 ; « 38 si jeton src/lib a posteriori », sinon 39. **Monté au live 39 (6d65918217)** |
| gf38 | gf-profil-38-l6-1113-wip@980f30a712 | App.jsx (+4 au live) | L6, file du jeton App.jsx rang 3 ; WIP |
| css37b | t28-38-1113@13bacaf384 (remplace t28-37) | App.jsx, quelleGefallen.js, GfCockpit.jsx | T28 : états vides Statistik ; 38 accepté, attendait 259 nav |
| css37b | t31-39-1113@1a31f73280 (remplace t31-37) | Bestaetigen.jsx, GlobalSearch.jsx (15 app) | T31 : modales role=dialog ; 39, part App.jsx au jeton rang 13 |
| css37b | sicht-38-ui@b33a6a75e8 ; t31-t32-reste-38@133a11abf9 (partiel) | SonstigeAntraegeBereich.jsx, FuhrparkSuche.jsx | T31 reste : interrupteur ui:barrierefrei |
| css37b | design-stamm5-39-1113@568eb9e620 | StammdatenSchirm.jsx | design-stamm-5 ; 39, jeton App.jsx rang 6 |
| app37 | t36-w1-37-1113@709dfbf88f | SpeicherView.jsx, speicherAlle.js, App.jsx | T36 W1 Speicher ; 38 n°6 [~], « rejouer sur la tête 37, nav 265 » ; 39 pour 431200 |
| app37 | paie-rouges-38@9a72ad28b3 = paie-38-rouges@5617f5c754 | 68 (38) woche.js, ausDurchfuehrung.js | paie 3 ; 38 seulement si jetons echtzeitKarte/woche, sinon 39 |
| app37 | paie-39-d13-1113@4a470c5e4e (remplace d13-wip et d13-sim5) | 102 (55) geld.js, lnAbgleich.js | D13 (= 38 + D1 replié) ; 39, squash D1→D13→D14 |
| paieA39 | d1-lohn-mineurs-39-1113@734d02c181 | 95 (51) lohnMineurs.js, lohn.js | D1 lohn-mineurs, replié dans D13 |
| paieA39 | b5-entscheidung-39@b5c8ad03a7 ; wip-b5-kuerzung@3e4916fc11 | backup.js, AbwesenheitHinweise.jsx | B5 décision Urlaubkürzung ; jeton backup.js, mig 433060 |
| t40e5 | t40-e5-39-1113@7600c78db4 | 50 (38) akteurKarte.js, arbzgSchreiben.js | T40 étape 5 ; rouge déclaré jusqu'au jeton src/lib |
| app37 | paie-39-d15-1113@bff1f868d8 ; d15-rendu-39@b8085ba7d7 | RechteJeKonto.jsx, RechteMatrix.jsx | D15 rendu par compte (le fzteam de d15-wip, lui, est au 39) |
| rech | r2-purge-38-1113@941b681215 | mig 432790 | R2 purge S2 ; « 38 si rendu avant 21:00Z, sinon 39 » |
| — | t50-38-voie-i@6e517939a5 | chatZuruecknehmen.js | T50 voie (i), commit à part, non retenue (t50-38 est EN PROD) |
| — | t36-w2-37-wip, t36-w2-38-wip | SpeicherView.jsx, App.jsx | T36 W2 WIP, pas de successeur |
| lnp3 | fix-verw-2-reste-39-1113@f2213a7a23 | 16 (8), dont 14 aussi absents du 39 : VerwaltungBereich.jsx, ablaufPrioritaet.js | fix-verw-2 reste AV-08/16/19/20/22/23 + banc AD-4 ; 39 (D26b) |
| — | t45-37@e7ad8b75dc | App.jsx | ABANDON « NE PAS LIVRER » (le vrai wagon est en prod) |
| anciens 11–12.11 | css-navfaden, perf-w1-verlauf (431200), vitesse-w2, ln-papier-mehrfach, t32-ressort-39, sicht-38-gel, css-ma, audit-admin, audit-dispo, ln-ordre-preuve-empfang | surtout des bancs/sondes ; app : NavFaden.jsx, mig 431200 | jamais montés ; 431200 → 39 (D26) |
### PARTIEL (PROD) et absent du T39
ln-ordre-w3/w3-2/w6/w6-2 (LnPostfach.jsx), css-cibles et css-cibles-modules (cibles 44 px), t33-1112 (TutorialHost.jsx), css-var, css-balayage, css-glocke, vitesse-w1, ln-ordre-umlauf-natur : anciens lots du 11–12.11, le reste est surtout des bancs.
### Au 39 seulement
t36-w3-38@495ece9540 (gf38, MsgsView ; remplace -wip) ; t48-38@417d1ba4af (rech, Bautagebuch v2) ; ba05-w2-38@691d7122d9 et ba06-b3-38@59dc6c7b3d (rech) ; av02-38@3238ef5132 (lnp3) ; t01-warteschlange-38@3023b2b2ae ; tutorial-13-39 ; d2-temoin-39 ; lot-h-reste-39 ; josan-g3-38@df757e4e47 (remplace josan-g3-37) ; paie-39-d15-wip (fzteam) ; rech-2025-39 (retiré du 39 sur ordre du propriétaire, ce9f37334d).
