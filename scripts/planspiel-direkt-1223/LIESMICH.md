# Banc à deux navigateurs, vivant (K11, ligne 40)
`WUR=<arbre de l'app> BANK_TMP=<dossier> AN=<clé,clé> node lebend.mjs <CLES.tsv> chefin:1440 einsatzleiter:390 <dossier neuf>` ; quand `<dossier>/bereit` existe,
chaque fichier `N.js` posé dans le dossier est joué, le résultat sort dans `N.out` ; `ENDE` arrête le banc. `<arbre>/scripts/planspiel-direkt-1223/zwei.mjs` doit exister.
- Wochenplan : `z-def`, `z-open`, `z-h`, puis un essai (`z10` 8 s, `z5b` même case, `z8` réponse perdue, `z13b` 5 min, `z15` rechargé, `z23` conflit puis 2e saisie, `z24` et `z26` mois clos, `z27` app_config tombée). Clé `fix:plan_funkloch_1223`.
- La ville en direct dans A, l'app dans B : `s-def`, `s-openb`, `s-fkt`, puis `s4` et `s5` (temps et coupures) ; `s14` ouvre une Schicht : d'abord un clic sur la maison « Beispielhausen Bf ». Clés `planspiel:fassung_1223`, `planspiel:fassung_direkt_1223`.
Base inventée seulement.
