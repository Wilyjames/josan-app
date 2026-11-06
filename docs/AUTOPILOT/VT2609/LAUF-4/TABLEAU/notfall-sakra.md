# Lot notfall-sakra (LAUF 4)

Défaut : le Notfall partait sans Sakra (403/42501 sur mitarbeiter, colonnes non accordées).

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | cff714aef | RENDU — lecture dédiée `notfallMitarbeiterLesen` (colonnes accordées), banc pglite rouge→vert, mutant rouge ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 15/15 fichiers. |
| 06.11.2026 | b1aa891ef (+ ligne d'état) | RENDU tour 2 — l'alerte Einsatzleitung part sans attendre le Sakra (délai 8 s, Stammdaten 3 s seulement pour le recours par nom), « Sakra nicht eindeutig », Schicht en cours, « Sakra ohne App-Konto », préfixe ma: retiré ; bancs rouges sur eddd0be27, verts ; 16 mutants tués, 1 équivalent retiré ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 16/16 fichiers. |
| 06.11.2026 | da5573d84 (+ ligne d'état) | RENDU tour 3 — compte rendu à blanc sur le retour « rien ne repart » (ohne_empfaenger → « Sakra ohne App-Konto »), banc « aucun rôle EL », Nachtschicht commencée la veille = en cours (semaine d'avant le lundi) ; rouges sur 53fedfe7a, verts ; 6 mutants tués ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 17/17 fichiers. |
| 06.11.2026 | 3ab713a8a (+ ligne d'état) | RENDU tour 4 — m1 veille sans semaine en cours, m2 délai par lecture de semaine (3 s), m3 mémo des déviations, bornes 06:00 / égalité veille-jour / seuil de midi verrouillées ; rouges sur 77f783a4e, verts ; mutants tués (R1 équivalent → comparaison supprimée) ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 18/18 fichiers. |
| 06.11.2026 | 09eeba4c9 (+ ligne d'état) | RENDU tour 5 — budget partagé (SUCH_BUDGET_MS, annuaire compris), ZUSTELLUNG à durée de vie + vergiss, la porte à blanc n'efface jamais umgeleitet, banc umgeleitet dans la fenêtre du mémo ; rouges sur cd954da49, verts ; 7 mutants tués (dont X6) ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 19/19 fichiers. |
| 06.11.2026 | dec308de2 | FINI — tour 5 accepté par la coordinatrice (vérifié elle-même : tour5 7/7 sur la tête, 6 rouges sur cd954da49). Intégration au prochain train, cherry-pick sur la cible prod 3e2308444. Plus aucune modification sur ce lot. |
