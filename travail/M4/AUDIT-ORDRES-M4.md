# AUDIT AXE 2 — ORDRES REÇUS PAR M4 (v1, 05:04Z, 14.11) — lecture seule, HALTE en vigueur
Source n°1 : la liste que le propriétaire a collée à M4 le 13.11 à 19:16Z (Übersicht de l'ancien M4), avec sa phrase finale : « même ce qui a été abandonné doit être réintégré ». Source n°2 : ses ordres du 13.11 19:12Z (« tout doit être réintégré et tout doit se retrouver en production »), 19:31Z (« rien ne doit être abandonné, non allumé, oublié, sans train ou pas à la prod »), 19:50Z, 20:11Z, 20:15Z, et du 14.11.
État : EN PROD (preuve) · PAS EN PROD (où est le travail) · À PROUVER (pas encore vérifié par le contenu : ne vaut pas « fait »).

## 2 de la liste — « Fait, mais sans train » (5)
| ligne | état | preuve / où |
|---|---|---|
| rech Rechnungsausgang v5 | EN PROD, allumé | n°5 @4220f6b695, n°6, n°8 @41551759f5 ; rechnung.register_v5 = an (02:05Z). Onglet 2025 : retiré sur ordre du propriétaire (14.11) |
| Hotfix CSS Planungsassistent (M3) | EN PROD | n°4 @718cd806cf (lot @140c716938) |
| lnp3 LN papier phase 3 | EN PROD, sous AUS ln:vorbereitet_nur_auf_wunsch | n°9 @86cba9abef (lot @51675a6977) — clé NON allumée |
| lohn ohne Pause | EN PROD, allumé | n°4, n°6 ; lohn:ohne_pause_schicht = an (01:33Z). RESTE : marquage « P0 » des 2 Main KORIDOR de la KW47 (ordre « fais-le », pas fait : compte signataire inconnu) |
| CSS Leistungsnachweise (bloqué) | PAS EN PROD | m4/hotfix-zentrale-390-1114 @8d266b1e65, BON + visuel « défauts vus : 0 », non posé (halte) — À PROUVER que c'est bien tout le lot « CSS LN » |

## 3 de la liste — Train 38, « 17 lots encore à monter »
| lot | état | preuve / où |
|---|---|---|
| T03 v2 | PAS EN PROD | m1/ba-18-t03-v2-1113 @71c384c88f (432590) ; raté au gel du 38 |
| verw-c | PAS EN PROD | rendu pour le 39 ; À PROUVER monté |
| T40 v2 | À PROUVER | — |
| W1 (T36 W1 Speicher) | PAS EN PROD | m3/t36-w1-37 @709dfbf88f (audit M3) |
| torWache | EN PROD | migration 432530 posée (registre prod lu 14.11) ; client À PROUVER |
| A2-droits | PAS EN PROD | m2/a2-droits-1113 @fca815c8fa ; verlauf/austritt @7c8cb15515 (432360/432780 absentes du registre prod) |
| A3-01 | À PROUVER | — |
| a3-lib | PAS EN PROD | rendu pour le 39 |
| smart-ki | PAS EN PROD | m2/a2-durch-ki-1113 @2cbfd289d0 (39) |
| « Gemeldet als » | PAS EN PROD | gemeldet390 @faf9dfb1ab (audit M3) |
| nuit ArbZG | PAS EN PROD | A2-plan-09 nuit @a51c55cd1f (audit M3) |
| gf38 (profil GF) | PAS EN PROD | L1-L5 + W3 montés au 39 @536a7f2678 ; L6 sur branche wip |
| T36 W2 | PAS EN PROD | wip (audit M3 : « abandonné volontairement ») → à reprendre, règle du propriétaire |
| les 4 autres des 17 | À PROUVER | la liste d'origine dit « dont » : noms à retrouver dans travail/chef-38/ |

## 4 de la liste — « Oubliés (32) »
| ligne | état | preuve / où |
|---|---|---|
| Paquet paie s-lohn04 : É1, C6, ba-03, Q6, fzteam2, lohn-04 | C6 : À PROUVER en prod (38) ; reste PAS EN PROD | D15 m3/paie-39-d15-1113 @bff1f868d8 (branche), paie 3 @5617f5c754 |
| Décisions Lohn A–G | PAS EN PROD | D13, pas rendu |
| l-audit-lohn 1/2/3 | PAS EN PROD | D14 m4/r-paie-d14-39-1113 @be467f2db6 (39) |
| T48 Bautagebuch v2 | PAS EN PROD | 432760 absente du registre prod ; monté au 39 |
| T18 sauvegardes | EN PROD | 432690/700/710 posées (registre prod) |
| A2', fileindex Dispo | EN PROD | 432750, 432770 posées |
| masque Verlauf des sortis | PAS EN PROD | 432360/432780 absentes du registre prod |
| Purge R2 | PAS EN PROD | 432790 absente ; m3/r2-purge-38-1113 |
| ba-05 wagon 2 | PAS EN PROD | monté au 39 |
| Verwaltung AV-02 / AD-2 / AD-3 | PAS EN PROD | wagon 16 @3238ef5132, raté au 38 |
| Cloche Team côté client | À PROUVER | C7 du 38 |
| plansperre | PAS ALLUMÉE | plan.sperre_serveur, plansperre.je_funktion = aus |
| mineures A2 | EN PARTIE | 432800–830 posées ; A2-ma-19 pas en prod |
| G3 (Josan L07) | PAS EN PROD | 39 |
| T33 | À PROUVER | C8 du 38 |
| T28 | PAS EN PROD | m3/t28-38 @13bacaf384 (je l'avais dit posé à tort) |
| T10 Kaution | PAS EN PROD | 39 |
| uk-06/07 | À PROUVER | C7 du 38 |
| T01 hors ligne | PAS EN PROD | 39 |
| « et d'autres encore » | À PROUVER | la liste complète des 32 est chez l'ancien M4 : à retrouver (travail/chef-38/REPARTITION-AUDIT-38-39.md) |

## 5 de la liste — « Pas commencé ou arrêté en route »
| ligne | état | où |
|---|---|---|
| a3-lib n°4 à 8 | PAS EN PROD | rendu 39 |
| smart-ki parts 1 à 6 | PAS EN PROD | 39 |
| T40 étape 5 | PAS EN PROD | m3/t40-e5-39-1113 @7600c78db4 (branche) |
| T36 W3 | PAS EN PROD | @495ece9540, monté au 39 |
| mesure de performance finale | À PROUVER | — |
| tutoriel (13 chapitres) | PAS EN PROD | a/mod-tutorial-1111 + M3.tuto37 |
| lot H | PAS EN PROD | rendu 39 |
| 2 tests rouges ouverts | À PROUVER | — |
| 8 hotfix du soir | 6 EN PROD (quelle-dokumente, tank, lohn-pause, Planungsassistent, lueur/Datencenter, ausgabe-art, rech, ArbZG-Schalter) ; Zentrale 390 PAS EN PROD ; sakra-team et plan-update À PROUVER | n°3 à n°9 |

## 6 de la liste — « À allumer (environ 40) »
| clés | état prod (lu 14.11) |
|---|---|
| storno 307, komm 326, postfach 334 | ALLUMÉES (13.11 20:12Z / 21:21Z) |
| Nachtrag-Tracker | ÉTEINT |
| 3 réglages Smart (band_sieben, verbunden_alle, erfahrung_verbunden) | ÉTEINTS |
| chantier:spiegel_lesen_wie_kv | ÉTEINT (« allumable maintenant » depuis le 13.11) |
| après le 38 : 312, josan.arbzg_tor, arbzg_nacht, permis TL/EL, 3 livrés éteints | ÉTEINTS |
| planung:arbzg_streng, lohn.abzug_folgemonat, kvs | ÉTEINTS (kvs : OUI du propriétaire 14.11 04:39Z) |
| paie C6 (5 réglages), Auftragsbuch serveur, kraftstoff:wochen_archiv, vorwarnen | ÉTEINTS (bloqués) |
| allumées par M4 depuis : e42_40, lohn:ohne_pause_schicht, material:ausgabe_ablage_foto, rechnung.register_v5 | ALLUMÉES |

## 7 de la liste — « Abandonnés par décision (17) » — le propriétaire : « même ce qui a été abandonné doit être réintégré »
| ligne | état | note |
|---|---|---|
| koepfe P2 | PAS EN PROD | repris au 39 (M2.s-noms37) |
| l-perf | PAS EN PROD | repris au 39 |
| kein_modell | ÉTEINT | avec smart-ki |
| 030100 | hors prod | règle permanente du propriétaire |
| AD-4 prorata | refusé | propriétaire 13.11 20:30Z « c'est à enlever » |
| la vidéo | abandonnée | propriétaire 13.11 19:56Z « on abandonne » |
| « d'autres numéros remplacés » (11 lignes sans nom) | À PROUVER | les 17 ne sont pas nommés dans la liste : à retrouver et à repasser un par un (DÉJÀ avec preuve ou À REPRENDRE) |

## Ordres du 14.11 (propriétaire, en direct)
| ordre | état |
|---|---|
| P0 KW47 « fais-le » | PAS FAIT |
| D6 par l'app | lot arrêté sur branche @ede743d3c6 (halte) |
| Geschäftsführung dans le droit Urlaub | PAS FAIT (paiea39, arrêté) |
| D8 colonne gemeldet_mitarbeiter_id, ArbZG reste éteint | 433070, 433080 posées ; 433090/100/110 prêtes, non posées |
| factures 2025 laissées | FAIT (lot retiré du 39) |
| écrans Lohn-Einstellungen | inventaire + concept rendus ; code arrêté (halte) ; 7 points du concept à lui soumettre |
| kvs:dokumente oui | PAS ALLUMÉ |
| E1–E4 | E2 clos (preuve 401) ; E1, E3, E4 prêts, non joués |
| tout allumer, seule condition le CSS | suspendu par la halte |
| tout doit retourner ; audit de A, M1…M5 ; programme strict d'abord | audit en cours |

## À faire par M4 pour finir cette fiche
Lever chaque « À PROUVER » par le contenu (git + registre prod en lecture) ; retrouver les 32 oubliés et les 17 abandonnés nom par nom ; relire inbox/M4 (RENDU/BON jamais montés, DEMANDE sans réponse).
