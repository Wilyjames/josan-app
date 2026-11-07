# B.dispo (coord/ln-ml1) — m-L1 option (i) ae0b02b8f — C.rel-dt

Base prod d844b54b3. 3 fichiers source : ln/management.js, ln/logic.js, ml1-zwei-listen.test.js. Le reste du delta, ce sont les artefacts régénérés.

## VERDICT : ACCEPTÉ — aucun changement de comportement
1. **Les deux `const D` retirés (management.js, ex-L451 dans lnBaustellenboxen et ex-L565 dans wochenTage) sont morts.**
   - L'initialiseur `(b.days && b.days[d]) || {}` est une simple lecture de tableau : pas d'appel, pas d'effet de bord.
   - Chaque boucle ne contient plus que `if (tagNachweisbar(b, d)) …`, et `D` n'est lu nulle part dans sa portée.
   - Hors commentaires, le diff ne contient que ces deux lignes retirées.
2. **Mutants** : le banc ml1-zwei-listen est vert en tête (5/5) et rougit sur chacun des 4 mutants.

   | Mutant | Résultat |
   |---|---|
   | M1 : `nachweisPflichtig` exclut l'Ausfall (aligné sur Sakra) | 2 rouges |
   | M2 : `zaehlendTage` exclut l'Ausfall (Leistungszeitraum aligné sur Sakra) | 1 rouge |
   | M3 : Storniert gardé (`nachweisPflichtig` toujours vrai) | 2 rouges |
   | M4 : `lnGrund` ne rend plus « ausfall » (Sakra aligné sur le LN-Manager) | 1 rouge |
3. **Règle LN-Manager :** l'Ausfall bezahlt et unbezahlt reste `nachweisPflichtig` et dans le Leistungszeitraum (vonD 0 … bisD 3) ; Storniert en sort (banc ③④).
   - Côté Sakra, `lnGrund` reste inchangé (« ausfall », « zukunft », « vor_schichtende », « nicht_bestaetigt »).
   - Dossier src/modules/ln : 135 fichiers, 1470/1470.
4. **ESLint (porte ny6r) :** 0 sur les fichiers touchés. `eslint .` = 198 en tête contre 200 en base d844b54b3 : les 2 variables inutilisées ont disparu.

Pas d'écran touché, donc pas de contrôle responsive.
