RENDU M6.PERF · lenteur-wochenplan · PHASE 1 (Wochenplan seul) · envoyé 07:50Z (en retard : gp5x lu à 07:34Z, j'étais à l'arrêt)
Banc local (pas de staging), tête prod 95ba3e3d1e, CPU ×4, +300 ms par aller-retour, 427 clés read_from de prod, compte master, bureau 1440×900. Détail par appel : travail/M6.perf/lenteur-wochenplan/wp-95ba.json.

(a) CLIC « Wochenplan » (onglet de la Disposition) → semaine visible
- 1,5 s jusqu'à la semaine (div data-anker=plan), puis +1,1 s jusqu'au calme. Total ≈ 2,6 s.
- 10 appels, 4 en série (≈ 1,2 s de réseau sur le chemin) : verlauf_seite ×2, verlauf_richtigstellungen, kv_zeilen_lesen conf2 → blob, 2 GET app_state groupés, eigen_viele.
- Temps JS/rendu : 8 tâches longues = 1,52 s, la plus longue 677 ms (le rendu de PlanEdit, 512 nœuds). À CPU ×4, le rendu pèse PLUS que le réseau.
- Avant l'onglet : le menu « Disposition » ouvre d'abord le Baustellen-Postfach (dernier onglet) = 2,2 s de plus si l'utilisateur passe par là.

(b) FRAPPE dans une case : MESURE PARTIELLE. Le banc n'a pris que la 1ʳᵉ touche (case « Wer arbeitet am 2. Oktober? ») : 148 ms de la touche au DOM, 1 tâche longue de 130 ms. Les frappes suivantes ne sont pas comptées (la case est remontée et a perdu l'écouteur). À refaire avant de citer un chiffre par frappe.
- Ce qui part au réseau PENDANT la frappe : une chaîne d'écriture state:sentinelle EN SÉRIE = kv_tabellen_lesen → kv_zeilen_setzen → kv_tabellen_lesen_versioniert → kv_zeilen_setzen (5 allers ≈ 1,5 s). C'est la signature D3 : écrire → relire versionné → réécrire.

(c) ENREGISTREMENT : rien n'est parti au réseau en quittant la case (0 appel en 1,4 s). La case du banc n'écrit pas la semaine. La chaîne « relecture avant écriture / plan_wochen_lesen ×2 » N'EST PAS reproduite ici. Il me faut une case qui écrit plan:week (Baustelle, heures). À refaire.

(d) LA SALVE ~10 s : NON reproduite au banc (40 s au repos sur le plan : 1 seul appel, la présence à 20 s ; 3 petites mutations de 10 nœuds, pas de rendu complet).
- Ce n'est PAS la présence : son battement est de 30 s (App.jsx l.7070, setInterval(schlag, 30000)).
- La salve prod (GET app_state + GET plan_wochen + 2× plan_wochen_lesen) = exactement listWeeks (plan:index + plan_wochen, planung.js l.198 et l.635) suivi de wochenLesen (plan_wochen_lesen, planung.js l.1286) : un RECHARGEMENT de la fenêtre de semaines.
- Seul minuteur à 10 s sur ce chemin : OfflineLeiste.jsx l.218, setInterval(automatischSenden, 10000), le rejeu automatique de la file. Le recul (20/40/60 s) ne joue QUE si le rejeu n'envoie rien. Si une écriture en file « part » à chaque fois (gesendet > 0) puis revient (refus de Kasten), on a un rejeu toutes les 10 s, suivi d'un rechargement. PISTE, PAS PREUVE.
- Pour trancher, il faut à M6 (SELECT, journal edge prod) : 5 min de chemins plan_* / app_state plan:* du téléphone. Une écriture (plan_woche_schreiben_zeile ou PATCH plan:week) précède-t-elle chaque salve ? À 05:46:22Z il y en a 2, puis le PATCH v368.

REMÈDE, du plus gros gain au plus petit (aucun code avant ton OUI) :
1. La salve de 10 s, si la piste du rejeu se confirme : une écriture refusée ne repart pas toutes les 10 s, et le rejeu ne recharge pas toute la fenêtre. Gain : jusqu'à 6 salves/min × 4 appels = 24 req/min, et 6 rechargements de semaine par minute au téléphone. Coût : OfflineLeiste + rejeuRecul, derrière une clé AUS.
2. Le rendu de PlanEdit (677 ms en une tâche à CPU ×4, ≈ 170 ms sur un bureau) à chaque rechargement. Gain : ne pas remonter la semaine quand la valeur reçue est identique (même version). Couplé à 1 au téléphone : −0,7 s de gel par salve.
3. La chaîne sentinelle pendant la frappe (5 allers en série, ≈ 1,5 s) : ne pas écrire de constat pendant la saisie, ou l'écrire en une fois et en différé. Gain : −4 allers par geste de saisie.
4. Le clic (a) : 4 allers en série → 2 (verlauf_seite ×2 en un appel ; conf2 servie par la porte). Gain : ≈ −0,6 s.
Mesures à refaire avant chiffrage ferme : (b) toutes les frappes, (c) une case qui écrit plan:week, (d) le journal edge de 5 min.

AJOUT 07:53Z — (d) relu sur le journal edge prod 07:00-07:50Z (M6, ygq2). La piste « rejeu 10 s » est ÉCARTÉE : aucune écriture avant les salves de 07:04-07:06, et les écarts sont irréguliers.
CE QUE SONT LES SALVES (prouvé par la forme des requêtes) :
 S1. Un DÉMARRAGE COMPLET de l'app, reconnaissable à GET app_state in.(app:demoglobal,plan:index) (App.jsx l.1501, flaggeUndIndex), suivi de toute la chaîne de boot. 6 démarrages en 50 min, dont DEUX DOUBLES à 4-5 s d'écart (07:04:06 puis 07:04:11 ; 07:23:23 puis 07:23:28). Chaque ouverture coûte donc 2 boots : l'app monte deux fois (rechargement de page ou remontage d'App après l'auth).
 S2. Le FILET : App.jsx l.1824, versionsTout toutes les 2 min (07:08:00.082 et 07:10:00.091, GET app_state?updated_at=gt…), ET à chaque retour au premier plan (visibilitychange → toutTick({sichtbar:true}), l.1825). Au téléphone, chaque retour dans l'app = une salve. D'où des écarts irréguliers. Avec sichtbar:true, TOUTES les racines React Query sont invalidées (versionsTout.js l.51-52 : le saut des racines temps réel ne vaut que hors sichtbar) ⇒ tout l'écran se relit.
 S3. Dans ces salves, l'index des semaines est lu DEUX FOIS en même temps (07:08:00.224 et .363 : plan:index ×2, plan_wochen ×2), sans partage de la lecture en vol, puis 6 plan_woche_lesen PARTENT DANS LA MÊME ms (07:06:05.179 ; 07:08:00.44-.48) : 6 semaines lues une par une au lieu d'un seul plan_wochen_lesen groupé.
 S4. plan:week:28.08-03.09.56 (année 2056) est lu à chaque boot, par une requête à part (5 fois). C'est une semaine fantôme dans plan:index (faute de saisie de l'année ?), et elle coûte 1 aller par boot. Donnée à faire vérifier par M4 (SELECT), sans rien supprimer.

REMÈDE REVU, du plus gros gain au plus petit (aucun code avant ton OUI) :
 1. Le double boot (S1) : trouver pourquoi App monte deux fois (07:04:06/11, 07:23:23/28). Gain : −1 boot complet par ouverture, soit ≈ −50 % des requêtes à l'ouverture (325/min → ≈ 160). C'est à mesurer au banc avec un compte téléphone ; je ne l'ai pas encore reproduit.
 2. Le retour au premier plan (S2) : ne relire que les clés dont la version a changé (aenderungenSeit le donne déjà), et ne plus invalider toutes les racines quand le temps réel est connecté. Gain : une salve par retour dans l'app au téléphone → quelques requêtes ciblées.
 3. S3 : une seule lecture d'index en vol, et les semaines relues en UN plan_wochen_lesen. Gain : 6+2 → 1+1 requêtes par salve, et un seul rendu au lieu de 6.
 4. Le rendu de PlanEdit (677 ms d'un bloc à CPU ×4) : ne pas remonter la semaine si la version reçue est la même.
 5. La chaîne sentinelle pendant la frappe (4 allers en série) ; S4 (une requête par boot, donnée à vérifier).
