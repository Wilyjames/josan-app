# ÉTAT serene-cray — 2026-11-05 10:00 UTC
- branche : claude/serene-cray-0ys45e @ d19ba5723
- fait : D19-G1 (47326f7dd) remis, part dans le train 14. G6-013 lot E9 (d19ba5723) : inventaire fini des 6 colonnes « probables » d'E7 (docs/BUSINESS-AUDIT-20261104-E9/README.md). Fermables après mesure : fahrgemeinschaft_probleme.typ (écrivain borné ici, FG_PROBLEM_TYPEN), kaskaden.art, lohn_exporte.art, dokumentationen.art. Défaut trouvé : bestaetigung_kv_rueckmeldungen.status lit daten->>'status' alors que les retours portent 'st', donc la colonne est NULL partout. dokumentregister.typ est ouverte par construction. Aucune migration. Tests fahrgemeinschaft 85/85 verts, chaîne LAUF 4 verte.
- en cours : rien.
- prochain : tutoriel dès qu'ETAT-refonte liste un écran livré. Sinon, sur ton go : préparer la migration E9 (CHECK NOT VALID ; redéfinir la colonne warueck) une fois la mesure faite.
- besoin : (1) mesure en lecture seule (SQL dans le README E9, § Mesure) en staging puis en prod, par toi ; (2) décision de Wilfrid sur la redéfinition de bestaetigung_kv_rueckmeldungen.status ; (3) go pour fusionner d19ba5723 (code : fahrgemeinschaft/repository.js, longueur inchangée).
