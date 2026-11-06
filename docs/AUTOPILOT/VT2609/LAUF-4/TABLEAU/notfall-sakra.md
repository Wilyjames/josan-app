# Lot notfall-sakra (LAUF 4)

Défaut : le Notfall partait sans Sakra (403/42501 sur mitarbeiter, colonnes non accordées).

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | cff714aef | RENDU — lecture dédiée `notfallMitarbeiterLesen` (colonnes accordées), banc pglite rouge→vert, mutant rouge ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 15/15 fichiers. |
| 06.11.2026 | b1aa891ef (+ ligne d'état) | RENDU tour 2 — l'alerte Einsatzleitung part sans attendre le Sakra (délai 8 s, Stammdaten 3 s seulement pour le recours par nom), « Sakra nicht eindeutig », Schicht en cours, « Sakra ohne App-Konto », préfixe ma: retiré ; bancs rouges sur eddd0be27, verts ; 16 mutants tués, 1 équivalent retiré ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 16/16 fichiers. |
| 06.11.2026 | da5573d84 (+ ligne d'état) | RENDU tour 3 — compte rendu à blanc sur le retour « rien ne repart » (ohne_empfaenger → « Sakra ohne App-Konto »), banc « aucun rôle EL », Nachtschicht commencée la veille = en cours (semaine d'avant le lundi) ; rouges sur 53fedfe7a, verts ; 6 mutants tués ; chaîne au point fixe, portes 0/0, gate-sweep 40/40, voisins 17/17 fichiers. |
