# VERDICT C.rel-trig — 270600 verrou Prüfer @ 00c875ca7c (laxa) : ACCEPTÉ — condition : EXIT 0 des gardes (à venir avec 270700)
- La base 0b072c4552 est contenue dans la branche ; merge-tree rc 0 ; 270100–270400 inchangés (diff vide).
- Corps de la fonction, comparé à 270100 : une seule ligne en plus, `perform 1 … ma_checkin_status … for update`, après le contrôle quatre-yeux et avant la lecture de pruefungen et team_checkin_zeile. secdef, search_path '' et grants identiques.
- Sérialisation : korrigieren verrouille déjà la même ligne. En read committed, chaque instruction plpgsql relit l'état validé : un second Prüfer bloqué voit la décision du premier, puis revérifie l'ordre sur les valeurs à jour. Ma remarque de 2a8c99f7b8 est levée.
- Bancs : verrou 4/4 + postfach 55/55 (59/59). Mes mutants : L (ligne ôtée) → 3 ROUGES ; L2 (même SELECT sans `for update`) → 3 ROUGES. Le banc vérifie bien le verrou, pas seulement la présence de la ligne.
- Limite : PGlite n'a qu'une connexion, donc le banc prouve que le verrou est pris (xmax), pas la course elle-même. C'est suffisant pour ce changement.
