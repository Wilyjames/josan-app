# Relectures src/lib (quatre yeux) — M2.a2-droits, 14.11. Base e0744362ca.
Méthode : diff de la branche contre la base, contexte lu dans la branche, imports et appelants vérifiés par git grep ; un cas rejoué en node quand il y a un doute.

## P18 (M3.plan-b) — m3/t40-plan-b-1114 @7659e5a499 (src/lib identique sur m3/t40-p18-cma-1114 @19cafde5dc)
| fichier | verdict | raison |
|---|---|---|
| src/lib/befehle.js | OK | ablehnungProtokollieren ne jette jamais (try/catch interne) et ne fait rien sous mae:client AUS ou sans d.ablehnung ; l'erreur d'origine est relancée telle quelle. Remarque, sans blocage : src/lib importe maintenant modules/verlauf → bestaetigung/maeClient → data/backendFlag.js (lourd). schalterKarte.schalterAn (lecteur pur) suffirait. |
| src/lib/bugs947/umbenennen.js | OK | waOhne absent → rien ne change (spread conditionnel, waOhneKarteUmhaengen(undefined) rend {zahl:0}). |
| src/lib/sitzung-tot.js | OK | Compteur seul, la fonction ne change pas ; son lecteur (urlaubFreigabenLesen.js) compare avant et après. Cosmétique : le JSDoc de sitzungTotMelden est maintenant collé sur la ligne de sitzungTotMeldungen. |
| (hors src/lib) src/modules/verwaltung/waOhneUmhaengen.js | **À REVOIR** | Quand la clé cible n'existe pas et qu'aucune entrée n'appartient à la personne (`mit` vide), la fonction crée quand même une clé VIDE et compte 1. Rejoué en node : {"2026-W46_anna":"mo@m2"}, renommage anna→berta, id m1 → ajoute "2026-W46_berta":"", zahl 1. Effet : une écriture parasite, et `nichts` passe à faux. Correction : `if (!mit.length) continue;` avant de poser aus[ziel]. |

## P27 (M3.lohnein) — m3/t41-LE-a-1114 @1ae4bbd404 (identique sur m3/t41-lm2-1114 @c5fb66783c)
| fichier | verdict | raison |
|---|---|---|
| src/lib/sperrLesung.js (neuf) | OK | Interrupteur lohn:sperre_failclosed éteint par défaut ; schalterAn est dans un try → false. frischGelesen, leseFehlerFuer (string accepté) et sGet existent. Le repli « frisch = true » ne vaut que pour une doublure de banc sans frischGelesen, c'est écrit. Les portes (abschluss/repository.js, lohn/buero.js) importent sperreFailClosedAn. |
| src/lib/lohnSchalter1114.js (neuf) | OK | Lecteurs purs via lohnEntscheidAn, éteints par défaut. |

## P49 (M3.paiea39 → le-b) — m3/t42-le-b-1114 @9f0641fedc
| fichier | verdict | raison |
|---|---|---|
| src/lib/lohnEinstellungenWirkung.js (neuf) | OK | Feuille (schalterKarte, einsatzWelt sans import, pas de cycle). AUS rend le standard, à l'octet. Choix de version correct (gueltigAb ≤ mois, puis ts). |
| src/lib/lnOptimierung.js | **À REVOIR** | ① F1 sans effet : le seul appelant de minijobGrenze (modules/lohn/nachweis.js:671) l'appelle sans `monat`, donc monatVonDatum(undefined)=null → le standard, même EIN. Il faut passer le mois à nachweis.js:671, ou déclarer F1 « non branché ». ② Bord : EIN avec une version illisible (ou 0) rend MINIJOB_GRENZE_EUR au lieu de sd.minijobGrenze, car `e ?? sd…` ne retombe pas sur sd quand e est non nul mais invalide. ③ La ligne FZ (fz.ganzeSchicht, standard booléen) est OK. |

## plan-a (M3.plan-a) — m3/t42-plan-a-1114 @7f06b7d6b0 : relecture en cours, verdict à suivre dans ce fichier.
