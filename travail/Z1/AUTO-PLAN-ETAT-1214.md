# AUTO-PLAN · état à l'arrêt (14.12.2026)
1. sha : d4e0de96bd sur z1/auto-plan-1214 (base dfa3a8d662), poussé ; migration 20261214130000_autopilot_planung.sql + inverse.
2. Fait sous autopilot:planung_1214 + zwilling:autopilot_1214 : Vorschau sur la cellule du Wochenplan ; rappel Planungsfall offen et suivi refus sans Ersatz (L1, escalade J-1) qui tournent seuls, trace autopilot_planung_spur ; carte « Heute automatisch erledigt: n ».
3. Vérifié vert UTC + Berlin : banc auto-plan-1214 (pglite + client, 11), bancs L1/G3, 39 fichiers voisins (PlanSendenKnopf, ImpaktVorschau, vertretung-pglite) ; entrée ETAT-CIBLE + fiche.
4. NON vérifié : suite vitest entière (interrompue), build, banc pglite ajouté à vertretung (liste NACH seulement), écarts m02 (manifest-abweichungen) non ajoutés.
5. Reste : Ersatz auto (zwilling_ersatz_optionen), Tausch approuvé inscrit seul, Plan senden après 24 h d'opposition, register plan_wirkung_vor_speichern (test épingle codiert:false → décision Z1).
