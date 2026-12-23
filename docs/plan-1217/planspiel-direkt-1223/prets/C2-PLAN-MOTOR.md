PRÊT · règle des véhicules (fiche COORD2-fahrzeug-kette) · c2/fix-fahrzeug-kette-1223 @ c16417a881e, h96 @ 3ed3b0b17dc compris · clé `fix:v2_fahrzeug_kette_1223`, éteinte · `seite/kern/kern.js` rebâti, règle toujours active

## Véhicules : une semaine tenue jour et nuit
- `nachruecken` est dans `v2/ressourcen/kette1223.js`, appelé juste avant le bloc plaetze, qui ne cherche plus que pour qui n'est pas servi. Clé éteinte : le code n'est pas appelé.
- **Changé par rapport au patch** : sur 420 Schichten pour 21 véhicules, où beaucoup restent ouvertes, le patch mettait **47 s** par appel. Maintenant 0,5 s. Sur 3 000 petits mondes tirés au hasard : aucun véhicule donné deux fois ; 40 fois un autre choix ; 8 928 Schichten ouvertes au lieu de 8 927.
- Page : `KERN_IMMER` dans `direkt/kern/schalter.js`. Tant que la clé de l'app est éteinte, la page et l'app ne disent pas la même chose sur une semaine de nuit.
- **À faire par qui pose la page** : le `kern-….js` de `public/planspiel-fassung` dans h96 est encore l'ancien.

### Ce que l'app montre de différent (monde inventé, 40 Schichten avec véhicule, 6 utilisables, nuit et soir les sept jours)
| | éteinte | allumée |
|---|---|---|
| « Alle zulässigen Fahrzeuge sind schon vergeben » | 22 | 0 |
| Schichten nicht möglich, tous domaines | 27 (570,3 Std.) | 5 (120 Std.) |
| Schichten ouvertes dans l'état du Planspiel | 27 (542,25 Std.) | 7 (158,25 Std.) |
| Cockpit (Geschäftsführung) | 20 blockiert, 1 zu prüfen | 5 blockiert, 16 zu prüfen |
| Mein digitaler Zwilling (GF, Einsatzleitung) | « zulässiges Fahrzeug fehlt », « Posten besetzen » | « Plan zulässig, Bestätigung fehlt », « Bestätigung nachfassen » ; dringend chez l'Einsatzleitung : 3 puis 1 |
| Wochenplan (Disposition), Wochen-Übersicht | — | aucun changement dû à la règle |
| Fuhrpark | — | identique : cet écran n'appelle pas ce juge |

Les 5 qui restent n'ont vraiment aucun véhicule admis (TÜV, panne, ou voiture tenue par une autre équipe).
**À savoir pour le choix des clés** : `fix:v2_fahrzeug_plaetze_1222` seule donne déjà 0 « vergeben » et 5 blockiert ici, en passant par « plusieurs véhicules » avec un seul (elle ne sait pas échanger). Avec elle, allumer la nouvelle ne change aucun écran de ce monde.
Digitaler Zwilling (Geschäftsführung) : écran pas toujours fini de charger au moment du relevé, donc pas comparé.

### Vérifié
- Égalité, clé allumée, véhicules lus : moteurs 6226/6234 (éteinte 6091/6099), les 8 écarts déjà connus et voulus. `stunde` et `eingang` : égaux, éteinte et allumée ; dans ce banc-là je n'ai pas contrôlé que les véhicules sont lus.
- Tests : v2, planspielFassung, planspiel1215, fuhrpark en UTC : 15 601 verts, 9 rouges, les mêmes 9 sur h96 nu. Berlin (dossiers touchés et leurs lecteurs) : 4 809 verts, 1 rouge qui passe seul (`perf-lauf-worker-1218`, machine chargée). eslint 0 sur les fichiers changés.
- Mesures d'écran et égalité faites sur h96 @ 48fd4451927 ; après la reprise de 3ed3b0b17dc : ressourcen, szenario, optimum, simkern, planspielFassung 1 694 sur 1 694.
- Pas joué : la suite entière, la page montée avec le nouveau kern.js, la lecture de prod (chez COORD2).

---
PRÊT · szenen, motorenlesen, motoren, motoren2, motoren3 (→ MOTOREN) · c2/direkt-motoren-1223 @ 80ae77dab21 (remplace bc8e90fbc67) · égalité 6034/6040 (22.12.), 5804/5813 (vendredi 25.12.), 5730/5747 (29.12.), 5498/5516 (01.01.2027), chaque écart voulu · 0,2 à 0,3 s, plus szenen 2 à 3 s

## Corrigé avant h96 (relevés de K9, K7, COORD4)
| Relevé | Maintenant |
|---|---|
| `motoren3` tombe pour l'Einsatzleiter | finit, neuf moteurs, dit ce qui n'est pas lu. Joué au banc aussi en teamleiter, verwaltung, fuhrpark, lnb |
| semaine suivante : 4 Schichten au lieu de 23 | 23, comptées dans les semaines du Leitstand par la règle du Rechenkern |
| 7 jours : 9 au lieu de 26 (vendredi 25.12.) | 26 ; si la semaine suivante est annoncée mais pas lue : « nicht gelesen » |
| deux semaines comptées en une dès vendredi | seules les Schichten de la semaine en cours comptent, et la phrase dit « Gerechnet bis … ». **Prouvé par le test seulement** : le Rechenkern de ma base ne rend encore qu'une semaine |
| « (in 2 Schichten) » en double | une seule fois |
| montants sans le droit | null pour contrats, coûts, recettes, résultat, verdict, prévision et coûts des variantes ; un montant écrit dans la phrase d'une autre maison devient « Betrag nicht sichtbar ». 0 « € » pour cinq profils au banc |
| « noch keine Ausgangsrechnung » | le vrai nombre (3 au banc), sans les annulées ni les doubles ; non lu : dit |
| semaine en cours annoncée mais absente | « nicht gelesen », aucun 0. « Kein Wochenplan » seulement si l'index est lu et ne la nomme pas |
| K7 n° 5 à 8 | titre et phrase de la crise d'accord ; historique vide ≠ non lu ; scénario sans étape = non joué ; Baustelle avec Schichten bloquées : « geht noch nicht » |

Contient c2/direkt-lauf-1223 @ bd67202eb52 et c2/direkt-rest-1223 @ f4f8d118b5d. Tests du dossier : 99 sur 99, UTC et Berlin, eslint 0. PGlite (4 sur 4) joués dans ce lot. Pas joué : la suite entière, la page à l'écran, un vrai login d'Einsatzleiter (au banc : session de la Chefin, profil passé au calcul).
À savoir : `ohneBetraege` de K12 peut passer derrière sans dommage.

**À poser avec : la migration 20261223020000** (fonction `planspiel_motoren_lesen_1223`, lecture seule, direction, des comptes seulement ; inverse fournie). Sans elle : « nicht gelesen » pour Vorschläge, réglages changés, cas résolus et règle par Bereich ; le reste marche.


Besoins obligatoires : WERTE et MOTORENZ seulement. Tout le reste est `gern` : s'il manque, la partie dit « nicht gelesen » et les neuf moteurs restent (vérifié en retirant chaque livraison une à une, jusqu'au Bauer `rest`).

Banc : monde inventé du 22.12., mémoire du Zwilling remplie à la main ; un Fall et les personnes par profil inventés ; m4 joué avec une personne de la semaine (véhicules non lus au banc : la crise n'a qu'un événement ; le titre à deux événements est prouvé par le test).

Écarts voulus :
- les nombres du tableau ci-dessus
- la semaine, la date, les horizons et le nombre de semaines mesurées suivent la lecture
- semaines suivantes : le script disait toujours « noch keinen Wochenplan » ; ici le plan présent est dit
- titre de la crise tiré de ses événements, « ohne Person » au lieu de « abgelehnt » : la raison n'est pas dans KRISEECHT
- « erst n Mal nachgerechnet » : compté, et dit quand ce n'est pas vrai à chaque Bahnhof

SZERG est livré ici (`szenen`) ; K1 peut le lire au lieu de recalculer (2 à 3 s, la plus longue scène fige 0,8 s dans Node : à mettre au Worker plus tard).

## R1, chaîne réelle : quellen, graph, faden, folgen, wochenwelt, signale, ablaeufe, eingang, einst_*, einzel, sakra, verlauf, betr et les miens, à trois dates
22.12. (KW 52), 29.12. (KW 53) et 05.01.2027 (KW 1, sans Wochenplan) : tous finissent, sauf `stunde` (attend FILES) et `rest` (attend D1, KENN). Résultats seulement regardés pour les moteurs. Trouvé :
1. **Phrase fausse de l'app** : une semaine sans aucun plan rend `VORSCHLAG.ueberblick` = « Diese Woche ist jede Stunde besetzt. Nichts zu tun. ». Corrigé dans mes moteurs ; à corriger à la source (simkern / `vorschlagen`, C2-KONZEPT-OPTIMUM) pour les autres lecteurs.
2. `folgen` a échoué une fois sur onze passages (« Rechte des Profils: nicht gelesen ») : les droits n'étaient pas encore lus au départ. Je n'ai pas cherché pourquoi ; l'hôte devrait attendre les droits avant le premier passage.
3. Temps où l'écran est figé (Node) : quellen 1,3 s, einst_katalog 1,2 s, einst_wirkung 1,0 s, szenen 0,8 s, graph 0,4 s.

## Pour toutes les fenêtres : tables fermées à la session (42501, vu au banc en Geschäftsführung)
`K.alle` y échoue ; il faut une fonction serveur.
Refusées : zwilling_fakten, zwilling_auftraege, zwilling_prognose_woche, zwilling_kette_woche, zwilling_autonomie, zwilling_autonomie_messung, zwilling_autopilot_uhr, zwilling_selbststaendigkeit, zwilling_regler_verlauf, netz_motor_aktionen, netz_motor_einstellungen, netz_motor_stufen, netz_motor_uhr, netz_motor_vorgaenge, netz_steuerung_versionen. Lues : plan_wochen, event_log, unterkunft_entscheidungen.
Touchés : f0 (C2-LUECKEN-A), m3 (C2-KONZEPT-OPTIMUM), auf2 et pult-alle (C2-PLAN-REGLER). Attention : `zwilling_fakten_lesen` ÉCRIT (spiegeln, klingel) ; ne pas l'appeler depuis un Teil.

