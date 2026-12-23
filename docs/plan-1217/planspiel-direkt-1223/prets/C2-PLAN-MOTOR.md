PRÊT · szenen, motorenlesen, motoren, motoren2, motoren3 (→ MOTOREN) · c2/direkt-motoren-1223 @ 8c14c08a17c · égalité 6051/6068 valeurs (17 écarts voulus, dits ci-dessous) · 13 ms, plus szenen 2 s

**À poser avec : la migration 20261223020000** (fonction `planspiel_motoren_lesen_1223`, lecture seule, direction, des comptes seulement ; inverse fournie). Sans elle : « nicht gelesen » pour Vorschläge, réglages changés, cas résolus et règle par Bereich ; le reste marche.

Tests : 16 par le vrai socle (UTC et Berlin), 4 sur PGlite ; eslint 0. (Le message du commit dit 22 : c'est 16.) Audits statiques du dépôt liés aux migrations : 3 rouges, aucun ne nomme un fichier de ce lot (Modi/Platz, champs non écrits, REFERENZEN-20). Pas joué : la suite entière, la page à l'écran.

Banc : monde inventé du 22.12., mémoire du Zwilling remplie à la main, un Fall et les personnes par profil inventés, m4 joué avec une personne de la semaine (le banc n'a pas de véhicule lu : la crise n'a qu'un événement ; le titre à deux événements est prouvé par le test).

Écarts voulus :
- semaines suivantes : le script disait toujours « noch keinen Wochenplan » ; ici le plan présent est dit (1)
- titre de la crise tiré de ses événements, « ohne Person » au lieu de « abgelehnt » : la raison n'est pas dans KRISEECHT (1)
- « erst 1 Mal nachgerechnet » : compté, et dit quand ce n'est pas vrai à chaque Bahnhof (1)
- « noch keine Ausgangsrechnung » seulement si c'est vrai (1)
- `folgen.faelle` retiré : personne ne le lit, et FAELLE en échec aurait éteint cinq moteurs (1)
- `jeProfil.personen` = comptes du profil (AUTO) au lieu de PROFIL15, même raison (12)

Attendu des autres, sous ces noms : BAU, WO, ABL, ROH, VORG, VORSCHLAG, HEUTEROT, EIN ; de C2-KONZEPT-OPTIMUM : ZIEL, FRAG, KRISE, KRISEECHT (null permis), SCHWACH, ZIELERG, MACH, WIRT (null permis), AUTO (null permis), MOTM, WERTE, MOTORENZ. SZERG est livré ici (`szenen`) ; K1 peut le lire au lieu de recalculer (2 s).

**Pour toutes les fenêtres : une session de l'app ne lit PAS ces tables (42501, vu au banc en Geschäftsführung)** : voir la liste ci-dessous. `K.alle` y échoue ; il faut une fonction serveur.
Refusées : zwilling_fakten, zwilling_auftraege, zwilling_prognose_woche, zwilling_kette_woche, zwilling_autonomie, zwilling_autonomie_messung, zwilling_autopilot_uhr, zwilling_selbststaendigkeit, zwilling_regler_verlauf, netz_motor_aktionen, netz_motor_einstellungen, netz_motor_stufen, netz_motor_uhr, netz_motor_vorgaenge, netz_steuerung_versionen. Lues : plan_wochen, event_log, unterkunft_entscheidungen.
Touchés : f0 (C2-LUECKEN-A), m3 (C2-KONZEPT-OPTIMUM), auf2 et pult-alle (C2-PLAN-REGLER). Attention : `zwilling_fakten_lesen` ÉCRIT (spiegeln, klingel) ; ne pas l'appeler depuis un Teil.

Suite : contrôle R1 de la Réserve sur mes Teile et ceux déjà livrés.
