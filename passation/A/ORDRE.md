# ORDRE — la liste unique (M1, coordinateur en chef depuis le 13.11 04:25Z)
Règle du propriétaire : rien d'oublié ; tout entre dans le train ; tout est allumé ; ce qui doit être fait est fait.
Chaque ligne a un porteur. M1 relit cette liste à chaque battement. Prod = 36 @ee18deeb2c.

## 1. Train 37 (chef M2.chef-37) — wagons en cours
| sujet | porteur | état |
|---|---|---|
| uk-06/07 (b) @b7925f6002 | M1.ba-13 | vert ; 4 bis en cours, nav37 |
| T04 v2 Kraftstoff MA @1c7c0eeb18 (432230) | M1.ba-12 | 4 bis en cours ; porte neuve → voir §5 Gate Sweep |
| t03 Unterkunft-Problem (432200) | M1.ba-18 | (b) lecture restreinte ; banc 16 profils |
| arbeitsunfall v2 @e7e28274da (432240, 432250) | M1.ba-19 | vérifié M1 ; renommage + nav37 |
| T48 v2 (432260) + G20 (432270) | M1.ba-20 | T48 renommé @78b28cefdb ; G20 après 4 bis |
| T47 / W2 FZ férié | M1.ba-17 | preuve des montants |
| SICHT-02 v2, lohn-05 v2 | M2.s-droits37 | en cours |
| smart-ki ×3, bouton KI | M2.s-ki37 | en cours |
| MaPlan v2 | M2.s-maplan37 | en cours |
| lohn-04, fzteam2, Q6 | M2.s-lohn04 | en cours |
| ARBEITSUNFALL-01c, orphelins file:*, plan A2' | M2.s-lib37 | en cours |
| Plansperre, abschluss-ln-box, 431500 v4 | M2.s-wagons37a | en cours |
| T18 sauvegardes, T40 v2, verw-c, decor, km-kopfzahl | M2.s-wagons37b | en cours |
| noms de personnes v3b | M2.s-noms37 | en cours |
| anon hors public, ma-l-04, sombre | M2.s-secu37 | en cours |
| « Quelle fehlt » au réveil | M2.s-chat37 | en cours |
| W1, W9 + ①, W11 (M3) | M3 | 4 bis demandé |
| fautes MAJEUR de l'audit 2 (24) | M2.a2-droits, a2-plan, a2-modules, a2-sql, a2-partiels, a2-durch | en cours |

## 2. EXPRESS
| LN papier par défaut (ln:vorbereitet_nur_auf_wunsch) | M2.s-wagons37a + chef-37 | express a/express-ln-papier-1113, avant tout |

## 3. Oubliés par les trains → au 37
| T05 heures jour non planifié @bed76aabdd | M1.ba-21 |
| T09 coût Baustelle archivée @30ffa7dd36 | M1.ba-21 |
| T07 Bußgeld @9e3b839ff1 | M1.ba-22 |
| T10 Kaution, clés @9f2c7fae89 | M1.ba-22 |
| T42 Anreise am Vorabend @edc16dc1b3 | M1.ba-22 |
| T51 Projekte & Nachtrag @b65b8cf3cb | M1.ba-23 |
| T24 notifications groupées | M2.s-secu37 (432310) |
| T15 Anträge vérifiés serveur @490d171f08 | M1.ba-24 |
| T22 fin des doubles écritures @4a64486034 | M1.ba-24 |
| T28 (le reste), T33, T34, T35, T39, T45, T46 | M3 (SYNC M3) |
| T31 accessibilité, T32 écrans vides, H-CSS-POSTFACH | M3 (SYNC M3) |

## 4. Allumages (125 éteints en prod)
| inventaire, lots, staging | M1.allumage |
| prod, lot par lot (staging → sonde → prod → err24) | M1 |
| T13, T16 (reste staging), T41 (LN signé), verlauf:lohn_verdeckt | M1.allumage |
Ordre : SMART, notify, LN, Planung, Josan, puis les gardes serveur, puis les retraits de droits (classe C).

## 5. Points tranchés par M1 (le propriétaire, 05:05Z : « tranche selon ta proposition, ne me demande plus rien »)
| point | décision | porteur |
|---|---|---|
| Gate Sweep T02, t06, T04 | décision 04:31Z : seul le chef de train régénère. T04 est fait (17 contrôles) | ba-13 (t06, T02), chef-37 |
| T38 + R16 | option (a) : tables en classe system, maillon « reprise » | ba-19, relecture par chef-serveur-2 |
| table des noms v4 | en base seulement, aucun nom dans le dépôt | s-noms37 |
| vue uk (lnb dans unterkunft) | recommandation de la fiche, AUS si quelque chose est retiré | ba-13 |
| FAUTE-A2-partiels-04 | n°116 l'emporte, sous AUS | a2-partiels |
| a2-gestes 07, 08, 13, 14 et A2-outils-05 | choix (a) ; Urlaub ouvre le formulaire | a2-gestes, a2-outils |
| Allumage classe C | OUI, avec AUS et liste « qui perd quoi » ; C6 (paie) après preuve avant/après | M1 + allumage |

### 5 bis. Oubliés repris d'ERREURS-M2 et de M2-A-FAIRE (05:20Z)
| quoi | porteur |
|---|---|
| paie ba-03 et ba-03b (@b1283eea7a, wagon @c754e9fe9b) ; paie É1 (@f64f2b9738). lohn:bestaetigt_ein_richter n'est PAS allumé avant É1 | s-lohn04 |
| perf b1 ⑥ (431160) | ba-22 |
| rechte-rt-session (@f43b9a23ed) | s-droits37 |
| file:* et state:fileindex des 15 Dispo | ba-24, après 431440 |
| src/lib : porteur de relecture | s-lib37 |
| Josan G1–G8 (431320), Josan G3, ma-l-03, aup-uk-03, W10-glocke, W3 Team, koepfe-p1, W1/W9/W11 | M3 (M3-L05 à M3-L12) |
| verw-c : contradiction (sorti du 37 par s-wagons37b) | s-wagons37b, qui le met au 38 avec une date |
| garde wocheArchivieren (kraftstoff:wochen_archiv reste INTERDIT) | s-rouges37 |
| masque Verlauf stammdaten.mitarbeiter_entfernt (le taux horaire est visible pour TL et QM) | a2-droits |
| 6 clés absentes de LOTS.json (wirtschaft:marge_rechnung, suche:ma_privat_nur_stamm, kraftstoff:beleg_nur_eigene, material.ma_nicht_erhalten, lot_l.antraege_eigen_strikt, verlauf:antraege_wie_bildschirm) | allumage → LOTS v3 |
| migrations de l'arbre ee18 absentes de la prod : 030100, 109000, 420400, 421500 | A.mig |

## 6. Ce qui avait été remis à plus tard → commencé MAINTENANT (04:47Z)
| T19 RGPD (document) | M3 (lot 2) |
| T36 sortir les gros écrans d'App.jsx | M3 (lot 2) : plan d'abord, puis un écran par wagon, jeton App.jsx donné par M1 |
| T50 regex gate-sweep | M2.chef-37, en parallèle |
| mineures de l'audit 2 M2 (~70) | les a2-* M2, chacun ses mineures |
| fautes des 3 audits M1 (12 MAJEUR, 22 moyennes, 18 mineures) | M1.a2-ma, a2-gestes, a2-outils |
| 1er tour ba-07 (GF) et ba-08 (admin), absents de ee18 | M1.a2-outils |
| t06 et T02 (Gate Sweep débloqué par le propriétaire à 04:31Z) | M1.ba-13 |
| les 7 rouges préexistants : à CORRIGER | M2.s-rouges37 |
| porteur src/lib pour M1 (T51) | M2.s-lib37 |

## 7. Allumé en prod
| ln:ordre_reiter, kopf, zutun, profil, unterschrift, css | M1, 04:33Z (err24 avant : 0) |
| ln:ordre_entscheid_ln, dokumente:umlauf_natur | M1, après err24 de 04:49Z |
## 04:48Z RELÈVE 22/22 — fenêtres M2 recréées chez M1 (claude-opus-5-5, tags M1/releve-M2/train37)
chef-37 …LFSr3s7x · t34-a …LJMhpHq2 · nav37 …LGPtEwAQ · A.mig …LHozqyXk · chef-serveur-2 …LEthHCCn
s-droits37 …LGarJ6YM · s-ki37 …LEVLqVwA · s-maplan37 …LJXxiWwa · s-lohn04 …LJBpFjbw · s-lib37 …LEWfxS3p
s-wagons37a …LE5tTTK9 · s-wagons37b …LHBqTvso · s-rouges37 …LFVRaf6E · s-noms37 …LGmFs15h · s-secu37 …LHe2ZHom
s-chat37 …LFEf5oEh · a2-droits …LGwJrDCK · a2-plan …LJZaSgMA · a2-modules …LF9vKHXm · a2-sql …LFyAgmQt
a2-partiels …LHQmr5bj · a2-durch …LH67gBfB  (préfixe session_013Tyq)
Suivi : chacune attend « RELÈVE PRÊTE <adresse> » dans inbox/M1 (≤25 min), sinon « RELÈVE SANS SIGNAL ».
