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

## plan-a (M3.plan-a) — m3/t42-plan-a-1114 @7f06b7d6b0 (contient t40 et t41-plan-a)
| fichier | verdict | raison |
|---|---|---|
| src/data/repositories/planung.js | **À REVOIR** | P122, interrupteur plan:schreiben_eine_lesung ALLUMÉ : readWeek(tag, {ohneKv:true}) saute la lecture KV. Si la semaine n'est pas encore dans les tables (w null), raus = archivKvSperre(tag, null), donc la fonction rend null au lieu de la copie KV, alors que le commentaire l.897-899 dit « se lit au KV ». La sauvegarde fusionne sur null et peut écraser la semaine KV. Correction : ne sauter le KV que si les tables ont rendu la semaine (w présent, et sans GERAETE_KOPIE). AUS : comportement inchangé. |
| src/lib/duplikationSchreiben.js | **À REVOIR (règle)** | P97 (f338973893) : si une seule lecture n'est pas fraîche ou porte un leseFehler, toutes les paires sont refusées. Une paire inchangée n'est plus réécrite. C'est un durcissement d'écriture SANS interrupteur AUS. Le but est sain (H3), mais la règle demande un interrupteur, ou une exception écrite par M4. |
| src/lib/dispo/wocheErsetzenPlan.js | À REVOIR (mineur) | l.331 : le commentaire cite un prénom réel (« ordre de W… »). La logique est OK (anlegen=true par défaut garde l'ancien comportement). |
| src/lib/arbzg.js | OK | La règle de nuit est derrière nacht===true (false par défaut) ; arbzgMessung et arbzgPruefung sont inchangés sans l'interrupteur. |
| src/lib/arbzgSchreiben.js | OK | nacht=false par défaut ; elle lit planung:arbzg_nacht ; sans historique, pas de refus (nicht_bewertet). |
| src/lib/duplikatNeuZuordnen.js | OK | Module neuf, non branché (aucun appelant). L'en-tête l.20 le dit déjà branché via dupB : commentaire en avance. |
| src/lib/duplikationFrisch.js | OK | kopieStelle correct ; la constante DUPLIKAT_NEU_ZUORDNEN n'est lue nulle part. |
| src/lib/planung/notizenWochenwechsel.js | OK | Pur. Mineur : une cible existante sans note est classée « ziel_traegt_andere_notiz », un libellé trompeur. |
| src/lib/planung/personenIdentitaet.js | OK | Pur ; il n'écrit jamais dans un champ déjà rempli. |
| src/lib/planungsAssistent.js | OK | nacht=false par défaut ; les appelants (machbarkeit, arbzgRegelung) sont inchangés. |
Aucun export retiré, aucun import d'echtzeitKarte, aucune paie par SQL.
