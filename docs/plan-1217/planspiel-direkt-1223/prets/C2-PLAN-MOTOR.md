PRÊT · szenen, motorenlesen, motoren, motoren2, motoren3 (→ MOTOREN) · c2/direkt-motoren-1223 @ bc8e90fbc67 · égalité 6036/6040 (22.12.) et 5731/5747 (29.12., KW 53), chaque écart voulu et dit ci-dessous · 25 ms, plus szenen 2 à 3 s

**À poser avec : la migration 20261223020000** (fonction `planspiel_motoren_lesen_1223`, lecture seule, direction, des comptes seulement ; inverse fournie). Sans elle : « nicht gelesen » pour Vorschläge, réglages changés, cas résolus et règle par Bereich ; le reste marche.

Contient c2/direkt-lauf-1223 @ 543ad47001c et c2/direkt-rest-1223 @ 08abb09be6a (pour `gern`).
Tests : dossier `planspielFassung` vert en UTC et Berlin (68, avant le dernier correctif ; le fichier motoren rejoué après : 6 sur 6), 4 sur PGlite, eslint 0, `nichts-festes` de C2-PLAN-EINSTELLEN vert. Audits statiques du dépôt liés aux migrations : 3 rouges, aucun ne nomme un fichier de ce lot (Modi/Platz ; zimmer.js et baustellenJeKonto ; REFERENZEN-20). Pas joué : la suite entière, la page à l'écran.

Besoins obligatoires : WERTE et MOTORENZ seulement. Tout le reste est `gern` : s'il manque, la partie dit « nicht gelesen » et les neuf moteurs restent (vérifié en retirant chaque livraison une à une, jusqu'au Bauer `rest`).

Banc : monde inventé du 22.12., mémoire du Zwilling remplie à la main ; un Fall et les personnes par profil inventés ; m4 joué avec une personne de la semaine (véhicules non lus au banc : la crise n'a qu'un événement ; le titre à deux événements est prouvé par le test).

Écarts voulus :
- la semaine, la date, les horizons et le nombre de semaines mesurées suivent la lecture (les 12 autres écarts du 29.12.)
- semaines suivantes : le script disait toujours « noch keinen Wochenplan » ; ici le plan présent est dit
- titre de la crise tiré de ses événements, « ohne Person » au lieu de « abgelehnt » : la raison n'est pas dans KRISEECHT
- « erst n Mal nachgerechnet » : compté, et dit quand ce n'est pas vrai à chaque Bahnhof
- « noch keine Ausgangsrechnung » seulement si c'est vrai

SZERG est livré ici (`szenen`) ; K1 peut le lire au lieu de recalculer (2 à 3 s, la plus longue scène fige 0,8 s dans Node : à mettre au Worker plus tard).

## R1, chaîne réelle : quellen, graph, faden, folgen, wochenwelt, signale, ablaeufe, eingang, einst_*, einzel, sakra, verlauf, betr et les miens, à trois dates
22.12. (KW 52), 29.12. (KW 53) et 05.01.2027 (KW 1, sans Wochenplan) : tous finissent, sauf `stunde` (attend FILES) et `rest` (attend D1, KENN). Résultats seulement regardés pour les moteurs. Trouvé :
1. **Phrase fausse de l'app** : une semaine sans aucun plan rend `VORSCHLAG.ueberblick` = « Diese Woche ist jede Stunde besetzt. Nichts zu tun. ». Corrigé dans mes moteurs ; à corriger à la source (simkern / `vorschlagen`, C2-KONZEPT-OPTIMUM) pour les autres lecteurs.
2. `folgen` a échoué une fois sur sept passages (« Rechte des Profils: nicht gelesen ») : les droits n'étaient pas encore lus au départ. Je n'ai pas cherché pourquoi ; l'hôte devrait attendre les droits avant le premier passage.
3. Temps où l'écran est figé (Node) : quellen 1,3 s, einst_katalog 1,2 s, einst_wirkung 1,0 s, szenen 0,8 s, graph 0,4 s.

## Pour toutes les fenêtres : tables fermées à la session (42501, vu au banc en Geschäftsführung)
`K.alle` y échoue ; il faut une fonction serveur.
Refusées : zwilling_fakten, zwilling_auftraege, zwilling_prognose_woche, zwilling_kette_woche, zwilling_autonomie, zwilling_autonomie_messung, zwilling_autopilot_uhr, zwilling_selbststaendigkeit, zwilling_regler_verlauf, netz_motor_aktionen, netz_motor_einstellungen, netz_motor_stufen, netz_motor_uhr, netz_motor_vorgaenge, netz_steuerung_versionen. Lues : plan_wochen, event_log, unterkunft_entscheidungen.
Touchés : f0 (C2-LUECKEN-A), m3 (C2-KONZEPT-OPTIMUM), auf2 et pult-alle (C2-PLAN-REGLER). Attention : `zwilling_fakten_lesen` ÉCRIT (spiegeln, klingel) ; ne pas l'appeler depuis un Teil.

