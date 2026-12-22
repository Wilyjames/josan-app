# État C2-PS-KONZEPT-ENTSCHEIDUNG-2 — 22.12.2026 03:55Z

## Mission reçue
Remise compte2/REMISE-PS-KONZEPT-ENTSCHEIDUNG.md : P3 = ch. 15 (apprentissage), puis P4 = ch. 13 (temps et qualité), paquets
séparés, clé AUS + fiche (Empfehlung: an) chacun. Ordre du Chef en cours de route : « Tous les rouges doivent être corrigés ».
Base donnée h80 ; la prod a bougé (h82 puis h85) : les deux branches sont reposées sur h82 et la prod h85 y est FUSIONNÉE (pas de rebase).

## FAIT (poussé, pas encore de ligne PRÊT : bancs finaux en cours)
| branche | tête | contenu |
|---|---|---|
| c2/ps-konzept-lernen-p3-h82-1221 | c61b11bcab | P3, clé planspiel:konzept_lernen_1221 : 6 niveaux de preuve, semaines alignées par Bahnhof (Gedächtnis V2 wochen.js), fiche de leçon 15.2, « Warum? » 15.3 sur Einsatzzusage et Bahnhof, boutons vers Gedächtnis / Stimme. + rouges : referenzen20, nachweis-1219, team-unterkunft-1219, pilot-1218, selbst-lesen-ecran-1219, sperre-1218 et registre-1217 (délai 60 s). + fusion h85. |
| c2/ps-konzept-zeit-p4-1221 | 6586330d53 (local, poussé à 99c4c55d07) | P4, clé planspiel:konzept_zeit_1221, EMPILÉ sur P3 : date de référence + 6 horizons, Einsatzzusagen qui suivent le Zeitregler, 4 dates, fiabilité des sources (quelleBewerten), prévision contre 3 Ist + référence Vorwoche (fehlerMasse), semaine suivante. |
Bancs unitaires UTC + Berlin verts. App montée (sur h82) : P3 et P4 verts en AN (5 sessions), AUS = prod OUI (0 écart / 1 280).
Branches h80 abandonnées : c2/ps-konzept-lernen-p3-1221 (non poussée).

## EN COURS
Suites voisines planspiel1215 + v2 sur la tête P3 (UTC fait : 11 165 verts ; Berlin en cours). Rouges restants à corriger :
wochenplan-v2-unten-1220-browser (« hinweise » encore « nicht berechnet » à la lecture) et heute-zuerst-host-1219-chromium
(le harnais rolldown ne charge pas pdf.worker.min.mjs?worker&url).

## RESTE (dans l'ordre)
1. Corriger ces 2 rouges ; push P3 ; banc app montée contre la prod h86 ; lot_fini → CONTROLE-OK ; ligne PRÊT ; message COORD2.
2. Fusionner P3 dans P4 ; même rendu pour P4.
